import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GeneralService } from '../general/general.service';

@Injectable()
export class SendFailureEventsDataService {
  private readonly baseUrl: string;
  private readonly integrationHealthUrl: string;

  constructor(
    private httpClient: HttpClient,
    generalService: GeneralService
  ) {
    this.baseUrl = generalService.BaseURL + 'sendFailureEventsData/';
    this.integrationHealthUrl = generalService.BaseURL + 'integrationHealth/';
  }

  search(payload: any): Observable<any> {
    return this.httpClient.post(this.baseUrl + 'search', payload);
  }

  send(integrationRequestId: number, sentBy: number): Observable<any> {
    return this.httpClient.post(this.baseUrl + 'send', {
      integrationRequestId,
      sentBy
    });
  }

  getAcceptanceLogs(
    reservationId: number,
    options: {
      failureReason: string;
      apiIntegrationLogId?: number;
      travelRequestNo?: string;
      aggregatorName?: string;
    }
  ): Observable<any> {
    const params: Record<string, string | number> = {};
    if (options.failureReason) {
      params.failureReason = options.failureReason;
    }
    if (options.apiIntegrationLogId && options.apiIntegrationLogId > 0) {
      params.apiIntegrationLogId = options.apiIntegrationLogId;
    }
    if (options.travelRequestNo) {
      params.travelRequestNo = options.travelRequestNo;
    }
    if (options.aggregatorName) {
      params.aggregatorName = options.aggregatorName;
    }
    return this.httpClient.get(this.baseUrl + 'acceptanceLogs/' + reservationId, { params });
  }

  getCustomersForAutocomplete(prefix: string): Observable<any[]> {
    return this.httpClient.get<any[]>(
      this.integrationHealthUrl + 'customers',
      { params: { prefix } }
    );
  }
}