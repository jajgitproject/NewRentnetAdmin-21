import { AuthService } from '../service/auth.service';

import { Injectable, Injector } from '@angular/core';

import {

  HttpRequest,

  HttpHandler,

  HttpEvent,

  HttpInterceptor,

  HttpErrorResponse,

} from '@angular/common/http';

import { Observable, from, throwError } from 'rxjs';

import { catchError, switchMap } from 'rxjs/operators';

import { TabSessionCoordinatorService } from '../service/tab-session-coordinator.service';

import { SessionTokenService } from '../service/session-token.service';

import { SessionHeartbeatService } from '../service/session-heartbeat.service';



@Injectable()

export class ErrorInterceptor implements HttpInterceptor {

  constructor(

    private authenticationService: AuthService,

    private injector: Injector

  ) {}



  intercept(

    request: HttpRequest<unknown>,

    next: HttpHandler

  ): Observable<HttpEvent<unknown>> {

    return next.handle(request).pipe(

      catchError((err: unknown) => {

        const httpErr = err as HttpErrorResponse;

        if (httpErr?.status === 401 && !this.shouldSkipUnauthorizedHandling(request)) {

          return from(this.tryRefreshAndRetry(request, next, httpErr)).pipe(

            switchMap((result) => {

              if (result) {

                return result;

              }

              this.handleUnauthorizedLogout();

              return throwError(() => this.extractErrorText(httpErr));

            })

          );

        }



        return throwError(() => this.extractErrorText(httpErr));

      })

    );

  }



  private shouldSkipUnauthorizedHandling(request: HttpRequest<unknown>): boolean {

    const url = request.url.toLowerCase();

    return (

      url.includes('/auth/authenticate') ||

      url.includes('/auth/session-refresh') ||

      url.includes('/auth/session-end')

    );

  }



  private async tryRefreshAndRetry(

    request: HttpRequest<unknown>,

    next: HttpHandler,

    httpErr: HttpErrorResponse

  ): Promise<Observable<HttpEvent<unknown>> | null> {

    if (request.headers.has('X-Session-Refresh-Retried')) {

      return null;

    }



    let sessionActive = false;

    try {

      sessionActive = this.injector.get(TabSessionCoordinatorService).isSessionActive();

    } catch {

      sessionActive = false;

    }



    if (!sessionActive) {

      return null;

    }



    const newToken = await this.injector.get(SessionTokenService).refreshToken();

    if (!newToken) {

      return null;

    }



    const retried = request.clone({

      setHeaders: {

        Authorization: `Bearer ${newToken}`,

        'X-Session-Refresh-Retried': '1',

      },

    });



    return next.handle(retried).pipe(

      catchError((retryErr: unknown) => throwError(() => this.extractErrorText(retryErr as HttpErrorResponse)))

    );

  }



  private handleUnauthorizedLogout(): void {

    try {

      this.injector.get(SessionHeartbeatService).handleSessionExpired();

    } catch {

      this.authenticationService.clearLocalSession();

      location.reload();

    }

  }



  private extractBodyMessage(errorBody: unknown): string {
    if (typeof errorBody === 'string' && errorBody.trim()) {
      return errorBody.trim();
    }
    if (errorBody && typeof errorBody === 'object' && !(errorBody instanceof Blob)) {
      const body = errorBody as { message?: unknown; Message?: unknown };
      const raw = body.message ?? body.Message;
      if (typeof raw === 'string' && raw.trim()) {
        return raw.trim();
      }
    }
    return '';
  }

  private extractErrorText(httpErr: HttpErrorResponse): string {
    const msgFromBody = this.extractBodyMessage(httpErr?.error);

    const timeoutMessage =
      'Database timeout — the server took too long to respond. Please try again or contact your administrator.';

    if (this.isDatabaseTimeout(msgFromBody)) {
      return timeoutMessage;
    }

    const validationErrors = this.flattenValidationErrors(httpErr?.error);
    if (validationErrors) {
      return validationErrors;
    }

    if (msgFromBody) {
      return msgFromBody;
    }

    const problemTitle =
      httpErr?.error &&
      typeof httpErr.error === 'object' &&
      httpErr.error !== null &&
      'title' in httpErr.error
        ? String((httpErr.error as { title?: unknown }).title ?? '').trim()
        : '';
    if (problemTitle && problemTitle.toLowerCase() !== 'one or more validation errors occurred.') {
      return problemTitle;
    }
    if (problemTitle && httpErr?.status) {
      return `Allotment request failed (HTTP ${httpErr.status}). Invalid data was sent to the API.`;
    }

    if (httpErr?.status === 0 || httpErr?.statusText === 'Unknown Error') {
      return 'Cannot reach the API. Ensure the API is running and environment BaseURL is correct.';
    }

    if (httpErr?.status === 404) {
      return 'API endpoint not found. Restart or redeploy RentnetAPI with the latest Driver Payout MIS export endpoints.';
    }

    if (this.isDatabaseTimeout(httpErr?.message)) {
      return timeoutMessage;
    }

    const parseFailureText = this.extractJsonParseFailureMessage(httpErr);
    if (parseFailureText) {
      return parseFailureText;
    }

    const statusText = (httpErr?.statusText || '').trim();
    if (!statusText || statusText.toLowerCase() === 'ok' || statusText.toLowerCase() === 'error') {
      return httpErr?.status
        ? `Request failed (HTTP ${httpErr.status}). Restart IIS Express if the API DLL is locked.`
        : 'Request failed.';
    }

    return statusText;
  }

  private extractJsonParseFailureMessage(httpErr: HttpErrorResponse): string {
    if (httpErr?.status !== 200) {
      return '';
    }
    const raw = httpErr?.message || '';
    const normalized = raw.toLowerCase();
    if (
      normalized.includes('syntaxerror') ||
      normalized.includes('unexpected token') ||
      normalized.includes('json') ||
      normalized.includes('parsing')
    ) {
      return (
        'The API returned plain text instead of JSON. If this endpoint returns Success/Failure strings, ' +
        'use responseType: "text" on the HTTP client call.'
      );
    }
    return '';
  }

  private isDatabaseTimeout(message?: string): boolean {
    if (!message) {
      return false;
    }

    const normalized = message.toLowerCase();
    return (
      normalized.includes('timeout expired') ||
      normalized.includes('database timeout') ||
      normalized.includes('cannot connect to the database') ||
      normalized.includes('connection timeout')
    );
  }

  private flattenValidationErrors(errorBody: unknown): string {
    if (!errorBody || typeof errorBody !== 'object' || !('errors' in errorBody)) {
      return '';
    }
    const errors = (errorBody as { errors?: unknown }).errors;
    if (!errors) {
      return '';
    }

    if (Array.isArray(errors)) {
      return errors
        .map((item) => this.formatStructuredImportError(item))
        .filter((part) => !!part.trim())
        .join('\n');
    }

    if (typeof errors !== 'object') {
      return '';
    }

    return Object.entries(errors as Record<string, unknown>)
      .map(([key, value]) => {
        const field = String(key || '').replace(/^\$\./, '');
        const text = Array.isArray(value) ? value.join(' ') : String(value ?? '');
        return field ? `${field}: ${text}` : text;
      })
      .filter((part) => !!part.trim())
      .join(' | ');
  }

  private formatStructuredImportError(item: unknown): string {
    if (typeof item === 'string') {
      return item.trim();
    }
    if (!item || typeof item !== 'object') {
      return String(item ?? '');
    }
    const row = (item as { rowNumber?: unknown; RowNumber?: unknown }).rowNumber
      ?? (item as { RowNumber?: unknown }).RowNumber;
    const field = (item as { field?: unknown; Field?: unknown }).field
      ?? (item as { Field?: unknown }).Field;
    const message = (item as { message?: unknown; Message?: unknown }).message
      ?? (item as { Message?: unknown }).Message;
    const text = message != null ? String(message).trim() : '';
    if (!text) {
      return '';
    }
    const rowLabel = row != null && String(row).trim() !== '' && String(row) !== '0'
      ? `Row ${row}`
      : 'File';
    const fieldLabel = field != null && String(field).trim() !== '' ? String(field).trim() : '';
    return fieldLabel ? `${rowLabel} (${fieldLabel}): ${text}` : `${rowLabel}: ${text}`;
  }

}

