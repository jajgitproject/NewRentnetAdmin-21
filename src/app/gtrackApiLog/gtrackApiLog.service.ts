// @ts-nocheck
import { Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GeneralService } from '../general/general.service';

@Injectable()
export class GtrackApiLogService {
  private apiUrl = '';

  constructor(private httpClient: HttpClient, private generalService: GeneralService) {
    this.apiUrl = this.generalService.BaseURL + 'gtrackApiLog';
  }

  search(query: {
    apiName?: string;
    reservationId?: number;
    pickupFrom?: string;
    pickupTo?: string;
  }): Observable<any[]> {
    let params = new HttpParams();
    if (query.apiName) params = params.set('apiName', query.apiName);
    if (query.reservationId) params = params.set('reservationId', String(query.reservationId));
    if (query.pickupFrom) params = params.set('pickupFrom', query.pickupFrom);
    if (query.pickupTo) params = params.set('pickupTo', query.pickupTo);
    return this.httpClient.get<any[]>(this.apiUrl + '/search', { params });
  }
}
