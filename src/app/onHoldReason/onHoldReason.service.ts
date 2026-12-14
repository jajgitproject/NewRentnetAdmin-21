// @ts-nocheck
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { GeneralService } from '../general/general.service';
import { OnHoldReason } from './onHoldReason.model';

@Injectable()
export class OnHoldReasonService {
  private API_URL: string = '';
  isTblLoading = true;
  Result: string = 'Failure';

  constructor(
    private httpClient: HttpClient,
    public generalService: GeneralService
  ) {
    this.API_URL = generalService.BaseURL + 'onHoldReason';
  }

  getTableData(
    SearchOnHoldReason: string,
    SearchActivationStatus: boolean,
    PageNumber: number
  ): Observable<any> {
    if (SearchOnHoldReason === '') {
      SearchOnHoldReason = 'null';
    }
    if (SearchActivationStatus === null) {
      SearchActivationStatus = null;
    }
    return this.httpClient.get(
      this.API_URL +
        '/' +
        SearchOnHoldReason +
        '/' +
        SearchActivationStatus +
        '/' +
        PageNumber +
        '/OnHoldReason/Ascending'
    );
  }

  getTableDataSort(
    SearchOnHoldReason: string,
    SearchActivationStatus: boolean,
    PageNumber: number,
    coloumName: string,
    sortType: string
  ): Observable<any> {
    if (SearchOnHoldReason === '') {
      SearchOnHoldReason = 'null';
    }
    if (SearchActivationStatus === null) {
      SearchActivationStatus = null;
    }
    return this.httpClient.get(
      this.API_URL +
        '/' +
        SearchOnHoldReason +
        '/' +
        SearchActivationStatus +
        '/' +
        PageNumber +
        '/' +
        coloumName +
        '/' +
        sortType
    );
  }

  add(advanceTable: OnHoldReason) {
    advanceTable.onHoldReasonID = -1;
    advanceTable.userID = this.generalService.getUserID();
    return this.httpClient.post<any>(this.API_URL, advanceTable);
  }

  update(advanceTable: OnHoldReason) {
    advanceTable.userID = this.generalService.getUserID();
    return this.httpClient.put<any>(this.API_URL, advanceTable);
  }

  delete(onHoldReasonID: number): Observable<any> {
    const userID = this.generalService.getUserID();
    return this.httpClient.delete(
      this.API_URL + '/' + onHoldReasonID + '/' + userID
    );
  }
}