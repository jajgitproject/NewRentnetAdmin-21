import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GeneralService } from '../general/general.service';
import { AcceptMyfKmsResult, AcceptMyfKmsRow } from './accept-myf-kms.model';

@Injectable()
export class AcceptMyfKmsService {
  private apiUrl = '';

  constructor(private httpClient: HttpClient, generalService: GeneralService) {
    this.apiUrl = generalService.BaseURL + 'acceptMyfKms';
  }

  search(dutySlipIds: number[], reservationIds: number[]): Observable<AcceptMyfKmsRow[]> {
    return this.httpClient.post<AcceptMyfKmsRow[]>(this.apiUrl + '/search', {
      dutySlipIds,
      reservationIds,
    });
  }

  accept(dutySlipIds: number[], userId: number): Observable<{ success: boolean; results: AcceptMyfKmsResult[] }> {
    return this.httpClient.post<{ success: boolean; results: AcceptMyfKmsResult[] }>(this.apiUrl + '/accept', {
      dutySlipIds,
      userId,
    });
  }
}
