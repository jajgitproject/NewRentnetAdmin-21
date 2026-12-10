// @ts-nocheck
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { HttpClient } from '@angular/common/http';
import { GeneralService } from '../general/general.service';
import { CustomerGroupInvoiceTemplate } from './customerGroupInvoiceTemplate.model';

@Injectable()
export class CustomerGroupInvoiceTemplateService {
  private API_URL: string = '';

  constructor(private httpClient: HttpClient, public generalService: GeneralService) {
    this.API_URL = generalService.BaseURL + 'customerGroupInvoiceTemplate';
  }

  getTableData(
    CustomerGroupID: number,
    SearchInvoiceTemplateName: string,
    SearchActivationStatus: boolean,
    PageNumber: number
  ): Observable<any> {
    if (CustomerGroupID === 0) {
      CustomerGroupID = 0;
    }
    if (SearchInvoiceTemplateName === '') {
      SearchInvoiceTemplateName = 'null';
    }
    if (SearchActivationStatus === null) {
      SearchActivationStatus = null;
    }
    return this.httpClient.get(
      this.API_URL +
        '/' +
        CustomerGroupID +
        '/' +
        SearchInvoiceTemplateName +
        '/' +
        SearchActivationStatus +
        '/' +
        PageNumber +
        '/InvoiceTemplateName/Ascending'
    );
  }

  getTableDataSort(
    CustomerGroupID: number,
    SearchInvoiceTemplateName: string,
    SearchActivationStatus: boolean,
    PageNumber: number,
    coloumName: string,
    sortType: string
  ): Observable<any> {
    if (CustomerGroupID === 0) {
      CustomerGroupID = 0;
    }
    if (SearchInvoiceTemplateName === '') {
      SearchInvoiceTemplateName = 'null';
    }
    if (SearchActivationStatus === null) {
      SearchActivationStatus = null;
    }
    return this.httpClient.get(
      this.API_URL +
        '/' +
        CustomerGroupID +
        '/' +
        SearchInvoiceTemplateName +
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

  add(advanceTable: CustomerGroupInvoiceTemplate) {
    advanceTable.customerGroupInvoiceTemplateID = -1;
    advanceTable.userID = this.generalService.getUserID();
    advanceTable.startDateString = this.generalService.getTimeApplicable(advanceTable.startDate);
    advanceTable.endDateString = this.generalService.getTimeApplicable(advanceTable.endDate);
    return this.httpClient.post<any>(this.API_URL, advanceTable);
  }

  update(advanceTable: CustomerGroupInvoiceTemplate) {
    advanceTable.userID = this.generalService.getUserID();
    advanceTable.startDateString = this.generalService.getTimeApplicable(advanceTable.startDate);
    advanceTable.endDateString = this.generalService.getTimeApplicable(advanceTable.endDate);
    return this.httpClient.put<any>(this.API_URL, advanceTable);
  }

  delete(customerGroupInvoiceTemplateID: number): Observable<any> {
    const userID = this.generalService.getUserID();
    return this.httpClient.delete(this.API_URL + '/' + customerGroupInvoiceTemplateID + '/' + userID);
  }
}