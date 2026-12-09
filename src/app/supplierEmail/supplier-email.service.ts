import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { GeneralService } from '../general/general.service';

@Injectable({ providedIn: 'root' })
export class SupplierEmailService {
  private readonly apiUrl: string;

  constructor(
    private httpClient: HttpClient,
    public generalService: GeneralService
  ) {
    this.apiUrl = `${generalService.BaseURL}supplierEmail`;
  }

  getCcPreview(reservationIds: number[]): Observable<any> {
    const ids = (reservationIds || []).filter((id) => id > 0).join(',');
    return this.httpClient.get(`${this.apiUrl}/cc-preview`, {
      params: { reservationIds: ids },
    });
  }

  getMailPreview(reservationIds: number[], supplierId: number): Observable<any> {
    const ids = (reservationIds || []).filter((id) => id > 0).join(',');
    return this.httpClient.get(`${this.apiUrl}/mail-preview`, {
      params: { reservationIds: ids, supplierId: String(supplierId || 0) },
    });
  }

  send(payload: any): Observable<any> {
    const url = `${this.apiUrl}/send`;
    // #region agent log
    fetch('http://127.0.0.1:7852/ingest/dbf34840-2f93-4634-b45f-48fc8bc9dc3a', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '1eca85' },
      body: JSON.stringify({
        sessionId: '1eca85',
        hypothesisId: 'H1',
        location: 'supplier-email.service.ts:send',
        message: 'POST supplierEmail/send',
        data: { url, reservationIds: payload?.reservationIds, supplierId: payload?.supplierId, userId: payload?.userId },
        timestamp: Date.now(),
      }),
    }).catch(() => {});
    // #endregion
    return this.httpClient.post(url, payload);
  }

  getHistoryByReservation(reservationId: number): Observable<any[]> {
    return this.httpClient
      .get(`${this.apiUrl}/history/by-reservation/${reservationId}`, {
        responseType: 'text',
      })
      .pipe(map((body) => this.parseHistoryList(body)));
  }

  downloadTripSheet(reservationId: number): Observable<Blob> {
    return this.httpClient.get(`${this.apiUrl}/trip-sheet/${reservationId}`, {
      responseType: 'blob',
    });
  }

  getHistoryPage(pageNumber: number): Observable<any> {
    return this.httpClient
      .get(`${this.apiUrl}/history`, {
        params: { pageNumber: String(pageNumber || 0) },
        responseType: 'text',
      })
      .pipe(map((body) => this.parseHistoryPage(body)));
  }

  private parseHistoryList(body: unknown): any[] {
    const payload = this.parseJsonBody(body);
    if (Array.isArray(payload)) {
      return payload;
    }
    if (payload && typeof payload === 'object') {
      const obj = payload as Record<string, unknown>;
      const nested = obj['items'] ?? obj['Items'] ?? obj['data'] ?? obj['Data'];
      return Array.isArray(nested) ? nested : [];
    }
    return [];
  }

  private parseHistoryPage(body: unknown): { items: any[]; totalRecords: number } {
    const payload = this.parseJsonBody(body);
    if (payload && typeof payload === 'object' && !Array.isArray(payload)) {
      const obj = payload as Record<string, unknown>;
      const items = obj['items'] ?? obj['Items'];
      const total = obj['totalRecords'] ?? obj['TotalRecords'];
      return {
        items: Array.isArray(items) ? items : [],
        totalRecords: typeof total === 'number' ? total : Number(total) || 0,
      };
    }
    if (Array.isArray(payload)) {
      return { items: payload, totalRecords: payload.length };
    }
    return { items: [], totalRecords: 0 };
  }

  private parseJsonBody(body: unknown): unknown {
    if (body == null) {
      return null;
    }
    if (typeof body !== 'string') {
      return body;
    }
    const trimmed = body.trim();
    if (!trimmed) {
      return null;
    }
    try {
      return JSON.parse(trimmed);
    } catch {
      return null;
    }
  }
}