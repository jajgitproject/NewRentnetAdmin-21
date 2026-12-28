// @ts-nocheck
import { Component } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { forkJoin, Subscription, timer } from 'rxjs';
import { switchMap } from 'rxjs/operators';
import { GeneralService } from '../general/general.service';
import { BulkBillsDownloadComponent } from '../bulkBillsDownload/bulkBillsDownload.component';
import { StartBulkDownloadJobRequest, StartCreditNoteDownloadJobRequest } from '../bulkBillsDownload/bulkBillsDownload.model';
import { BulkBillsDownload2Service } from './bulkBillsDownload2.service';

@Component({
  standalone: false,
  selector: 'app-bulk-bills-download-2',
  templateUrl: './bulkBillsDownload2.component.html',
  styleUrls: ['./bulkBillsDownload2.component.sass'],
  providers: [BulkBillsDownload2Service],
})
export class BulkBillsDownload2Component extends BulkBillsDownloadComponent {
  batchJobs: Array<{ jobId: number; batchNumber: number; rowCount: number; jobStatus: string }> = [];

  constructor(
    service: BulkBillsDownload2Service,
    generalService: GeneralService,
    snackBar: MatSnackBar
  ) {
    super(service, generalService, snackBar);
  }

  private invoiceRequestPending = false;
  private creditNoteRequestPending = false;
  private batchPollSub?: Subscription;

  isInvoiceDownloadBusy(): boolean {
    return this.invoiceRequestPending || this.isActiveDownloadRunning();
  }

  isCreditNoteDownloadBusy(): boolean {
    return this.creditNoteRequestPending || this.isActiveDownloadRunning();
  }

  downloadJobActionLabel(): string {
    return this.isActiveDownloadRunning() ? 'Cancel' : 'Dismiss';
  }

  isDownloadJob(): boolean {
    const jobType = this.activeJob?.jobType || this.activeJob?.JobType || '';
    return jobType === 'BulkDownload' || jobType === 'BulkDownloadV2';
  }

  isDutySlipPackageDownloadJob(): boolean {
    const jobType = this.activeJob?.jobType || this.activeJob?.JobType || '';
    return jobType === 'DutySlipPackageDownload' || jobType === 'DutySlipPackageDownloadV2';
  }

  canDownloadBatch(batch: { jobStatus: string }): boolean {
    return batch?.jobStatus === 'Completed' || batch?.jobStatus === 'Partial';
  }

  downloadBatchZip(jobId: number): void {
    if (!jobId) return;
    this.service.downloadZip(jobId).subscribe(
      (blob) => this.triggerBlobDownload(blob, `bulk-bills-download-${jobId}.zip`),
      () => this.snackBar.open('ZIP download failed.', 'Close', { duration: 5000 })
    );
  }

  cancelOrDismiss(): void {
    if (this.isActiveDownloadRunning() && !this.isLegacyBackfillJob()) {
      this.batchJobs
        .filter((batch) => batch.jobStatus === 'Pending' || batch.jobStatus === 'Processing')
        .forEach((batch) => {
          (this.service as BulkBillsDownload2Service).cancelDownloadJob(batch.jobId).subscribe({ error: () => {} });
        });
    }
    this.invoiceRequestPending = false;
    this.creditNoteRequestPending = false;
    this.clearJob();
  }

  clearJob(): void {
    this.stopBatchPolling();
    this.batchJobs = [];
    super.clearJob();
  }

  startDownload(): void {
    const performedBy = this.generalService.getUserID();
    if (!performedBy) {
      this.snackBar.open('User session not found.', 'Close', { duration: 4000 });
      return;
    }

    if (!this.invoiceRows.length) {
      this.snackBar.open('Search for invoices before downloading.', 'Close', { duration: 4000 });
      return;
    }

    const downloadMode = this.getSelectedDownloadMode();
    if (!downloadMode) {
      this.snackBar.open('Select a download option.', 'Close', { duration: 4000 });
      return;
    }

    const request: StartBulkDownloadJobRequest = {
      ...this.buildSearchCriteria(),
      downloadMode,
    };
    const selectedIds = this.selection.selected.map((row) => row.invoiceID);
    if (selectedIds.length > 0) {
      request.invoiceIDs = selectedIds;
    }

    this.invoiceRequestPending = true;
    this.service.startDownloadJob(request, performedBy).subscribe(
      (result) => {
        this.invoiceRequestPending = false;
        this.showStartedBatches(result, 'Download');
      },
      (err) => {
        this.invoiceRequestPending = false;
        this.snackBar.open(this.extractError(err, 'Failed to start download job.'), 'Close', { duration: 5000 });
      }
    );
  }

  startCreditNoteDownload(): void {
    const performedBy = this.generalService.getUserID();
    if (!performedBy) {
      this.snackBar.open('User session not found.', 'Close', { duration: 4000 });
      return;
    }

    if (!this.creditNoteRows.length) {
      this.snackBar.open('Search for credit notes before downloading.', 'Close', { duration: 4000 });
      return;
    }

    const request: StartCreditNoteDownloadJobRequest = {
      ...this.buildCreditNoteSearchCriteria(),
    };
    const selectedIds = this.creditNoteSelection.selected.map((row) => row.invoiceCreditNoteID);
    if (selectedIds.length > 0) {
      request.creditNoteIDs = selectedIds;
    }

    this.creditNoteRequestPending = true;
    this.service.startCreditNoteDownloadJob(request, performedBy).subscribe(
      (result) => {
        this.creditNoteRequestPending = false;
        this.showStartedBatches(result, 'Credit note download');
      },
      (err) => {
        this.creditNoteRequestPending = false;
        this.snackBar.open(this.extractError(err, 'Failed to start credit note download job.'), 'Close', { duration: 5000 });
      }
    );
  }

  startDutySlipPackageDownload(runAllBatches = true): void {
    if (!this.canStartDutySlipPackageDownload()) return;

    const performedBy = this.generalService.getUserID();
    if (!performedBy) {
      this.snackBar.open('User session not found.', 'Close', { duration: 4000 });
      return;
    }

    const criteria = this.buildDutySlipPackageCriteria(0);
    delete criteria.maxCandidates;
    delete criteria.skipCount;
    delete criteria.accumulatorZipRelativePath;

    this.dutySlipPackageDownloading = true;
    this.dutySlipPackageLoadError = '';
    this.service.startDutySlipPackageDownloadJob(criteria, performedBy).subscribe({
      next: (result) => {
        this.showStartedBatches(result, 'Duty slip download', 'DutySlipPackageDownloadV2');
      },
      error: (err) => {
        this.dutySlipPackageDownloading = false;
        const message = this.extractError(err, 'Failed to start duty slip download.');
        this.dutySlipPackageLoadError = message;
        this.snackBar.open(message, 'Close', { duration: 8000 });
      },
    });
  }

  private showStartedBatches(result: any, label: string, jobType = 'BulkDownloadV2'): void {
    const rawJobs = result?.jobs ?? result?.Jobs ?? [];
    const jobs = rawJobs.length
      ? rawJobs
      : [{
          jobId: result?.jobId ?? result?.JobId,
          jobStatus: result?.jobStatus ?? result?.JobStatus ?? 'Pending',
          batchNumber: 1,
          rowCount: result?.totalInvoices ?? result?.TotalInvoices ?? result?.totalDutySlips ?? result?.TotalDutySlips ?? 0,
        }];

    this.batchJobs = jobs.map((job, index) => ({
      jobId: job.jobId ?? job.JobId,
      batchNumber: job.batchNumber ?? job.BatchNumber ?? index + 1,
      rowCount: job.rowCount ?? job.RowCount ?? 0,
      jobStatus: job.jobStatus ?? job.JobStatus ?? 'Pending',
    }));

    const first = this.batchJobs[0];
    this.activeJob = {
      ...(this.activeJob || {}),
      bulkUploadJobID: first?.jobId,
      jobType,
      jobStatus: first?.jobStatus || 'Pending',
      totalFiles: first?.rowCount || 0,
    };
    this.snackBar.open(
      `${label}: ${this.batchJobs.length} batch(es) queued.`,
      'Close',
      { duration: 4000 }
    );
    this.pollBatches();
  }

  private pollBatches(): void {
    this.stopBatchPolling();
    if (!this.batchJobs.length) return;

    this.batchPollSub = timer(0, 2000)
      .pipe(switchMap(() => forkJoin(this.batchJobs.map((batch) => this.service.getJob(batch.jobId)))))
      .subscribe(
        (jobs) => {
          this.batchJobs = this.batchJobs.map((batch, index) => {
            const job = jobs[index] || {};
            return {
              ...batch,
              jobStatus: job.jobStatus ?? job.JobStatus ?? batch.jobStatus,
              rowCount: job.totalFiles ?? job.TotalFiles ?? batch.rowCount,
            };
          });

          const current = this.batchJobs.find((batch) => batch.jobStatus === 'Processing')
            || this.batchJobs.find((batch) => batch.jobStatus === 'Pending')
            || this.batchJobs[this.batchJobs.length - 1];
          if (current) {
            const latest = jobs.find((job) => (job.bulkUploadJobID ?? job.BulkUploadJobID) === current.jobId) || {};
            this.activeJob = this.normalizeJob({
              ...latest,
              bulkUploadJobID: current.jobId,
              jobStatus: current.jobStatus,
            });
          }

          if (!this.isActiveDownloadRunning()) {
            this.stopBatchPolling();
            this.dutySlipPackageDownloading = false;
          }
        },
        () => this.stopBatchPolling()
      );
  }

  private stopBatchPolling(): void {
    this.batchPollSub?.unsubscribe();
    this.batchPollSub = undefined;
  }

  private isActiveDownloadRunning(): boolean {
    if (this.batchJobs.some((batch) => batch.jobStatus === 'Pending' || batch.jobStatus === 'Processing')) {
      return true;
    }
    const status = this.getJobStatus();
    return !!this.getActiveJobId() && (status === 'Pending' || status === 'Processing');
  }

  private isLegacyBackfillJob(): boolean {
    return this.isIrnBackfillJob()
      || this.isClosingDutySlipJob()
      || this.isVerifiedDutySlipJob()
      || this.isTollInterstateJob();
  }
}
