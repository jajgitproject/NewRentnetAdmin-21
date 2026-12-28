// @ts-nocheck
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { BulkBillsDownloadService } from '../bulkBillsDownload/bulkBillsDownload.service';
import {
  DutySlipPackageDownloadCriteria,
  StartBulkDownloadJobRequest,
  StartBulkDownloadJobResult,
  StartCreditNoteDownloadJobRequest,
  StartDutySlipPackageDownloadJobResult,
} from '../bulkBillsDownload/bulkBillsDownload.model';

@Injectable()
export class BulkBillsDownload2Service extends BulkBillsDownloadService {
  startDownloadJob(request: StartBulkDownloadJobRequest, performedBy: number): Observable<StartBulkDownloadJobResult> {
    return this.httpClient.post<StartBulkDownloadJobResult>(
      `${this.apiUrl()}/download/v2/start/${performedBy}`,
      request
    );
  }

  startCreditNoteDownloadJob(request: StartCreditNoteDownloadJobRequest, performedBy: number): Observable<StartBulkDownloadJobResult> {
    return this.httpClient.post<StartBulkDownloadJobResult>(
      `${this.apiUrl()}/download/v2/credit-note/start/${performedBy}`,
      request
    );
  }

  startDutySlipPackageDownloadJob(
    criteria: DutySlipPackageDownloadCriteria,
    performedBy: number
  ): Observable<StartDutySlipPackageDownloadJobResult> {
    return this.httpClient.post<StartDutySlipPackageDownloadJobResult>(
      `${this.apiUrl()}/download/v2/duty-slip-package/start/${performedBy}`,
      criteria || {}
    );
  }

  cancelDownloadJob(jobId: number): Observable<any> {
    return this.httpClient.post(`${this.apiUrl()}/download/v2/cancel/${jobId}`, {});
  }

  private apiUrl(): string {
    return this.generalService.BaseURL + 'documentManagement';
  }
}
