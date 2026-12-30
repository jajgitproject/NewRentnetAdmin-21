// @ts-nocheck
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { SearchCriteria } from './eventDeligationBookingMIS.model';
import { HttpClient, HttpResponse } from '@angular/common/http';
import { GeneralService } from '../general/general.service';

@Injectable()
export class EventDeligationBookingMISService {
  private API_URL = '';

  constructor(private httpClient: HttpClient, public generalService: GeneralService) {
    this.API_URL = generalService.BaseURL + 'eventDeligationBookingMIS';
  }

  private buildCriteria(criteria: SearchCriteria, pageNumber: number) {
    return {
      UserID: this.generalService.getUserID(),
      ShowAllLocation: null,
      SearchFromDate: criteria.SearchFromDate || 'null',
      SearchToDate: criteria.SearchToDate || 'null',
      SearchCustomer: this.toApiFilterValue(criteria.SearchCustomer),
      SearchCity: this.toApiFilterValue(criteria.SearchCity),
      SearchDispatchLocationName: this.toApiFilterValue(criteria.SearchDispatchLocation),
      SearchBookingType: (criteria.SearchBookingType || '').trim() || 'null',
      searchBookingType: (criteria.SearchBookingType || '').trim() || 'null',
      PageNumber: pageNumber,
      Order: 'Descending',
      OrderByColumn: 'ReservationID'
    };
  }

  getTableData(criteria: SearchCriteria, pageNumber: number): Observable<any> {
    return this.httpClient.post(this.API_URL, this.buildCriteria(criteria, pageNumber));
  }

  exportCsv(criteria: SearchCriteria): Observable<HttpResponse<Blob>> {
    return this.httpClient.post(`${this.API_URL}/export`, this.buildCriteria(criteria, 0), {
      responseType: 'blob',
      observe: 'response'
    });
  }

  GetLocationDropDownForDutyRegister(isKamRole: boolean): Observable<any> {
    const userId = this.generalService.getUserID();
    return this.httpClient.get(
      `${this.API_URL}/GetLocationDropDownForDutyRegister/${userId}/${isKamRole}`
    );
  }

  private toApiFilterValue(value: string | null | undefined): string {
    const trimmed = (value || '').trim();
    return trimmed ? trimmed : 'null';
  }

  GetCustomerByKAMForDutyRegister(isKamRole: boolean): Observable<any> {
    const userId = this.generalService.getUserID();
    return this.httpClient.get(
      `${this.API_URL}/GetCustomerByKAMForDutyRegister/${userId}/${isKamRole}`
    );
  }
}