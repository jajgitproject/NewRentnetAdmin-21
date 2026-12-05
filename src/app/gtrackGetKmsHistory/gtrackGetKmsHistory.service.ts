// @ts-nocheck
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GeneralService } from '../general/general.service';

@Injectable()
export class GtrackGetKmsHistoryService {
  private apiUrl = '';

  constructor(private httpClient: HttpClient, private generalService: GeneralService) {
    this.apiUrl = this.generalService.BaseURL + 'GTrackGetKmsHistory';
  }

  search(query: {
    fromDate?: string;
    toDate?: string;
    reservationId?: number;
    dutySlipId?: number;
    pageNumber?: number;
    pageSize?: number;
  }): Observable<any[]> {
    let params = new HttpParams();
    if (query.fromDate) params = params.set('fromDate', query.fromDate);
    if (query.toDate) params = params.set('toDate', query.toDate);
    if (query.reservationId) params = params.set('reservationId', String(query.reservationId));
    if (query.dutySlipId) params = params.set('dutySlipId', String(query.dutySlipId));
    params = params.set('pageNumber', String(query.pageNumber || 1));
    params = params.set('pageSize', String(query.pageSize || 50));
    return this.httpClient.get<any[]>(this.apiUrl + '/search', { params });
  }
}
