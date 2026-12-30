// @ts-nocheck
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GeneralService } from '../general/general.service';
import { SkfIndiaIndustrialMisSearchCriteria } from './skfIndiaIndustrialMis.model';
import { isExportJobReady, isExportJobRunning, pollExportJob } from '../general/export-job.helper';

@Injectable()
export class SkfIndiaIndustrialMisService {
  private API_URL = '';

  constructor(private httpClient: HttpClient, public generalService: GeneralService) {
    this.API_URL = generalService.BaseURL + 'skfIndiaIndustrialMIS';
  }

  private toNull(value: any) {
    if (value === undefined || value === null) {
      return null;
    }
    const text = String(value).trim();
    if (text === '' || text.toLowerCase() === 'null') {
      return null;
    }
    return value;
  }

  private buildCriteria(criteria: SkfIndiaIndustrialMisSearchCriteria) {
    return {
      UserID: this.generalService.getUserID(),
      ShowAllLocation: this.generalService.getShowAllLocation(),
      SearchCustomerGroup: this.toNull(criteria.SearchCustomerGroup),
      SearchCustomer: this.toNull(criteria.SearchCustomer),
      SearchFromDate: this.toNull(criteria.SearchFromDate),
      SearchToDate: this.toNull(criteria.SearchToDate),
      SearchBillFromDate: this.toNull(criteria.SearchBillFromDate),
      SearchBillToDate: this.toNull(criteria.SearchBillToDate),
      SearchRes: this.toNull(criteria.SearchRes),
      SearchDuty: this.toNull(criteria.SearchDuty),
      SearchBillNo: this.toNull(criteria.SearchBillNo),
      SearchInvoiceNumberWithPrefix: this.toNull(criteria.SearchBillNo),
      PageNumber: criteria.PageNumber ?? 0,
      Order: 'Descending',
      OrderByColumn: 'ReservationID'
    };
  }

  getTableData(criteria: SkfIndiaIndustrialMisSearchCriteria): Observable<any> {
    return this.httpClient.post(this.API_URL, this.buildCriteria(criteria));
  }

  startExportJob(criteria: SkfIndiaIndustrialMisSearchCriteria): Observable<any> {
    return this.httpClient.post(`${this.API_URL}/ExportCsv/StartJob`, this.buildCriteria(criteria));
  }

  getExportJobStatus(jobId: string): Observable<any> {
    return this.httpClient.get(`${this.API_URL}/ExportCsv/JobStatus/${jobId}`);
  }

  downloadExportJob(jobId: string): Observable<Blob> {
    return this.httpClient.get(`${this.API_URL}/ExportCsv/Download/${jobId}`, { responseType: 'blob' });
  }

  cancelExportJob(jobId: string): Observable<any> {
    return this.httpClient.post(`${this.API_URL}/ExportCsv/Cancel/${jobId}`, {}, {
      params: { userId: String(this.generalService.getUserID() || 0) }
    });
  }

  pollExportJob(jobId: string): Observable<any> {
    return pollExportJob(this.httpClient, `${this.API_URL}/ExportCsv/JobStatus/${jobId}`);
  }

  isExportJobRunning(status: any): boolean {
    return isExportJobRunning(status);
  }

  isExportJobReady(status: any): boolean {
    return isExportJobReady(status);
  }

  GetCustomerGroupByKAMForDutyRegister(isKamRole: boolean): Observable<any[]> {
    const userId = this.generalService.getUserID();
    return this.httpClient.get<any[]>(
      this.generalService.BaseURL + 'dutyRegisterForContractCenter/GetCustomerGroupByKAMForDutyRegister/' + userId + '/' + isKamRole
    );
  }

  GetCustomerByKAMForDutyRegister(isKamRole: boolean): Observable<any[]> {
    const userId = this.generalService.getUserID();
    return this.httpClient.get<any[]>(
      this.generalService.BaseURL + 'dutyRegisterForContractCenter/GetCustomerByKAMForDutyRegister/' + userId + '/' + isKamRole
    );
  }
}