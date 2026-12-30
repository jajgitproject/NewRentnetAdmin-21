// @ts-nocheck
import { Component, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatPaginator } from '@angular/material/paginator';
import moment from 'moment';
import { Observable, Subscription } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { GeneralService } from '../general/general.service';
import { SkfIndiaIndustrialMisRow, SkfIndiaIndustrialMisSearchCriteria } from './skfIndiaIndustrialMis.model';
import { SkfIndiaIndustrialMisService } from './skfIndiaIndustrialMis.service';
import { CustomerDropDown } from '../customer/customerDropDown.model';
import { CustomerGroupDropDown } from '../customerGroup/customerGroupDropDown.model';
import {
  extractExportErrorMessage,
  exportJobAcceptedSnackbarMessage,
  exportSearchButtonLabel,
  formatExportElapsedTime,
  formatMisSearchDateForApi,
  isExportJobCancelled,
  isExportJobNotFoundError,
  loadPersistedExportJobId,
  markExportDumpStarted,
  persistExportJobId
} from '../general/export-job.helper';
import { StoredMisExportsComponent } from '../general/stored-mis-exports.component';

@Component({
  standalone: false,
  selector: 'app-skf-india-industrial-mis',
  templateUrl: './skfIndiaIndustrialMis.component.html',
  styleUrls: ['./skfIndiaIndustrialMis.component.sass'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})
export class SkfIndiaIndustrialMisComponent implements OnInit, OnDestroy {
  readonly displayedColumns = [
    'invoiceNumberWithPrefix',
    'invoiceDate',
    'travelDate',
    'legalEntity',
    'placeOfSupply',
    'typeOfCar',
    'nameOfUser',
    'itineraryNumber',
    'basicAmount',
    'grandTotal'
  ];

  dataSource: SkfIndiaIndustrialMisRow[] = [];
  PageNumber = 0;
  hasManualSearch = false;
  IsKAMRole = false;

  SearchCustomerGroup = new FormControl('');
  SearchCustomer = new FormControl('');
  SearchFromDate: Date | string | null = null;
  SearchToDate: Date | string | null = null;
  SearchBillFromDate = new FormControl(null);
  SearchBillToDate = new FormControl(null);
  SearchRes = '';
  SearchDuty = '';
  SearchInvoiceNumberWithPrefix = new FormControl('');

  CustomerGroupList: CustomerGroupDropDown[] = [];
  CustomerList: CustomerDropDown[] = [];
  filteredCustomerGroupOptions: Observable<CustomerGroupDropDown[]>;
  filteredCustomerOptions: Observable<CustomerDropDown[]>;

  exportJobId: string | null = null;
  exportJobStatus: any = null;
  exportJobRunning = false;
  exportJobDownloading = false;
  exportJobError = '';
  exportJobStartedAt: number | null = null;
  private exportPollSub?: Subscription;
  private readonly exportJobPageKey = 'skfIndiaIndustrialMis';

  @ViewChild(MatPaginator) paginator: MatPaginator;
  @ViewChild(StoredMisExportsComponent) storedExports?: StoredMisExportsComponent;

  constructor(
    private snackBar: MatSnackBar,
    public generalService: GeneralService,
    public skfMisService: SkfIndiaIndustrialMisService
  ) {
    this.IsKAMRole = localStorage.getItem('isThisAKeyAccountManagerRole') === 'true';
  }

  ngOnInit() {
    this.initCustomerGroup();
    this.initCustomer();
    this.resumeExportJobIfNeeded();
    // Default hint for SKF industrial customer group
    if (!this.SearchCustomerGroup.value) {
      this.SearchCustomerGroup.setValue('SKF', { emitEvent: false });
    }
  }

  ngOnDestroy() {
    this.stopExportPolling();
  }

  SearchData() {
    const validationError = this.validateSearchCriteria();
    if (validationError) {
      this.showNotification('snackbar-danger', validationError, 'bottom', 'center');
      return;
    }
    this.PageNumber = 0;
    this.hasManualSearch = true;
    this.loadData();
  }

  refresh() {
    this.clearExportJob();
    this.SearchCustomerGroup.setValue('SKF');
    this.SearchCustomer.setValue('');
    this.SearchFromDate = null;
    this.SearchToDate = null;
    this.SearchBillFromDate.setValue(null);
    this.SearchBillToDate.setValue(null);
    this.SearchRes = '';
    this.SearchDuty = '';
    this.SearchInvoiceNumberWithPrefix.setValue('');
    this.dataSource = [];
    this.hasManualSearch = false;
  }

  onPageChange(event: { pageIndex: number }) {
    this.PageNumber = event.pageIndex;
    this.loadData();
  }

  loadData() {
    const criteria = this.buildSearchCriteria();
    this.skfMisService.getTableData(criteria).subscribe(
      (rows: any[]) => {
        this.dataSource = (rows ?? []).map((row) => this.normalizeRow(row));
      },
      () => {
        this.dataSource = [];
        this.showNotification('snackbar-danger', 'Could not load SKF MIS data.', 'bottom', 'center');
      }
    );
  }

  startExportJob() {
    const validationError = this.validateSearchCriteria();
    if (validationError) {
      this.showNotification('snackbar-danger', validationError, 'bottom', 'center');
      return;
    }
    if (!this.hasManualSearch) {
      this.showNotification('snackbar-danger', 'Please run Search before export.', 'bottom', 'center');
      return;
    }

    this.exportJobError = '';
    this.exportJobRunning = true;
    this.skfMisService.startExportJob(this.buildSearchCriteria()).subscribe(
      (startResult: any) => {
        const jobId = startResult?.jobId ?? startResult?.JobId;
        if (!jobId) {
          this.exportJobRunning = false;
          this.exportJobError = 'Could not start export job.';
          return;
        }
        this.exportJobId = jobId;
        persistExportJobId(this.exportJobPageKey, jobId);
        this.exportJobStatus = startResult;
        this.exportJobStartedAt = markExportDumpStarted(this.exportJobStartedAt, this.exportJobStatus);
        this.startExportPolling(jobId);
        this.showNotification('snackbar-info', exportJobAcceptedSnackbarMessage(startResult), 'bottom', 'center');
      },
      async (error) => {
        this.exportJobRunning = false;
        this.exportJobError = await extractExportErrorMessage(error, 'Could not start export');
        this.showNotification('snackbar-danger', this.exportJobError, 'bottom', 'center');
      }
    );
  }

  downloadExportCsv() {
    if (!this.exportJobId || !this.skfMisService.isExportJobReady(this.exportJobStatus) || this.exportJobDownloading) {
      return;
    }
    this.exportJobDownloading = true;
    this.skfMisService.downloadExportJob(this.exportJobId).subscribe(
      (blob: Blob) => {
        this.exportJobDownloading = false;
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = this.exportJobStatus?.fileName ?? `SKF_India_Industrial_MIS_${moment().format('YYYYMMDD_HHmmss')}.csv`;
        link.click();
        window.URL.revokeObjectURL(url);
      },
      async (error) => {
        this.exportJobDownloading = false;
        const message = await extractExportErrorMessage(error, 'Export download failed.');
        this.showNotification('snackbar-danger', message, 'bottom', 'center');
      }
    );
  }

  cancelExportJob() {
    if (!this.exportJobId || !this.isExportJobInProgress()) {
      return;
    }
    this.skfMisService.cancelExportJob(this.exportJobId).subscribe(
      (status: any) => {
        this.exportJobStatus = status;
        this.exportJobRunning = false;
        this.stopExportPolling();
      },
      () => {}
    );
  }

  isExportJobInProgress(): boolean {
    return this.exportJobRunning || this.skfMisService.isExportJobRunning(this.exportJobStatus);
  }

  canDownloadExport(): boolean {
    return !!this.exportJobId && this.skfMisService.isExportJobReady(this.exportJobStatus) && !this.exportJobDownloading;
  }

  getExportButtonLabel(): string {
    return exportSearchButtonLabel(this.exportJobStatus, this.isExportJobInProgress()).replace('Search', 'Export CSV');
  }

  getExportJobStatusLabel(): string {
    return this.exportJobStatus?.status ?? this.exportJobStatus?.Status ?? '';
  }

  getExportElapsedTime(): string {
    return formatExportElapsedTime(this.exportJobStartedAt, this.exportJobStatus);
  }

  getExportRowsExported(): number {
    return this.exportJobStatus?.rowsExported ?? this.exportJobStatus?.RowsExported ?? 0;
  }

  private buildSearchCriteria(): SkfIndiaIndustrialMisSearchCriteria {
    return {
      SearchCustomerGroup: this.SearchCustomerGroup.value,
      SearchCustomer: this.SearchCustomer.value,
      SearchFromDate: this.formatDate(this.SearchFromDate),
      SearchToDate: this.formatDate(this.SearchToDate),
      SearchBillFromDate: this.formatDate(this.SearchBillFromDate.value),
      SearchBillToDate: this.formatDate(this.SearchBillToDate.value),
      SearchRes: this.SearchRes,
      SearchDuty: this.SearchDuty,
      SearchBillNo: (this.SearchInvoiceNumberWithPrefix.value || '').trim(),
      PageNumber: this.PageNumber
    };
  }

  private normalizeRow(row: any): SkfIndiaIndustrialMisRow {
    const lineTotal =
      Number(row?.basicAmount ?? row?.BasicAmount ?? 0)
      + Number(row?.fgrKmAmount ?? row?.FgrKmAmount ?? 0)
      + Number(row?.extraKmAmount ?? row?.ExtraKmAmount ?? 0)
      + Number(row?.extraHrAmount ?? row?.ExtraHrAmount ?? 0)
      + Number(row?.driverAllowance ?? row?.DriverAllowance ?? 0)
      + Number(row?.tollReceiptAmount ?? row?.TollReceiptAmount ?? 0);

    return {
      dutySlipID: row?.dutySlipID ?? row?.DutySlipID ?? 0,
      reservationID: row?.reservationID ?? row?.ReservationID ?? 0,
      invoiceID: row?.invoiceID ?? row?.InvoiceID ?? 0,
      skfGstin: row?.skfGstin ?? row?.SkfGstin ?? '',
      submittedTo: row?.submittedTo ?? row?.SubmittedTo ?? '',
      location: row?.location ?? row?.Location ?? '',
      supplierName: row?.supplierName ?? row?.SupplierName ?? '',
      supplierGstin: row?.supplierGstin ?? row?.SupplierGstin ?? '',
      natureOfService: row?.natureOfService ?? row?.NatureOfService ?? '',
      sacHsn: row?.sacHsn ?? row?.SacHsn ?? '',
      placeOfSupply: row?.placeOfSupply ?? row?.PlaceOfSupply ?? '',
      legalEntity: row?.legalEntity ?? row?.LegalEntity ?? '',
      typeOfCar: row?.typeOfCar ?? row?.TypeOfCar ?? '',
      invoiceNumberWithPrefix: row?.invoiceNumberWithPrefix ?? row?.InvoiceNumberWithPrefix ?? '',
      invoiceDate: row?.invoiceDate ?? row?.InvoiceDate ?? '',
      travelDate: row?.travelDate ?? row?.TravelDate ?? '',
      empCode: row?.empCode ?? row?.EmpCode ?? '',
      costCode: row?.costCode ?? row?.CostCode ?? '',
      nameOfUser: row?.nameOfUser ?? row?.NameOfUser ?? '',
      itineraryNumber: row?.itineraryNumber ?? row?.ItineraryNumber ?? '',
      basicAmount: Number(row?.basicAmount ?? row?.BasicAmount ?? 0),
      fgrKmAmount: Number(row?.fgrKmAmount ?? row?.FgrKmAmount ?? 0),
      extraKmAmount: Number(row?.extraKmAmount ?? row?.ExtraKmAmount ?? 0),
      extraHrAmount: Number(row?.extraHrAmount ?? row?.ExtraHrAmount ?? 0),
      driverAllowance: Number(row?.driverAllowance ?? row?.DriverAllowance ?? 0),
      tollReceiptAmount: Number(row?.tollReceiptAmount ?? row?.TollReceiptAmount ?? 0),
      lineTotal,
      sgstAmount: Number(row?.sgstAmount ?? row?.SgstAmount ?? 0),
      cgstAmount: Number(row?.cgstAmount ?? row?.CgstAmount ?? 0),
      igstAmount: Number(row?.igstAmount ?? row?.IgstAmount ?? 0),
      grandTotal: Number(row?.grandTotal ?? row?.GrandTotal ?? 0),
      invoiceAmount: Number(row?.invoiceAmount ?? row?.InvoiceAmount ?? 0)
    };
  }

  private formatDate(value: any): string | null {
    const formatted = formatMisSearchDateForApi(value);
    return formatted || null;
  }

  private initCustomerGroup() {
    this.skfMisService.GetCustomerGroupByKAMForDutyRegister(this.IsKAMRole).subscribe((data) => {
      this.CustomerGroupList = data || [];
      this.filteredCustomerGroupOptions = this.SearchCustomerGroup.valueChanges.pipe(
        startWith(this.SearchCustomerGroup.value || ''),
        map((value) => this.filterList(this.CustomerGroupList, value, 'customerGroup'))
      );
    });
  }

  private initCustomer() {
    this.skfMisService.GetCustomerByKAMForDutyRegister(this.IsKAMRole).subscribe((data) => {
      this.CustomerList = data || [];
      this.filteredCustomerOptions = this.SearchCustomer.valueChanges.pipe(
        startWith(this.SearchCustomer.value || ''),
        map((value) => this.filterList(this.CustomerList, value, 'customerName'))
      );
    });
  }

  private filterList<T extends Record<string, any>>(list: T[], value: any, field: string): T[] {
    const filter = (typeof value === 'string' ? value : '').toLowerCase();
    return (list || []).filter((item) => String(item?.[field] ?? '').toLowerCase().includes(filter));
  }

  private validateSearchCriteria(): string | null {
    const hasBillRange = !!this.formatDate(this.SearchBillFromDate.value) && !!this.formatDate(this.SearchBillToDate.value);
    const hasPickupRange = !!this.formatDate(this.SearchFromDate) && !!this.formatDate(this.SearchToDate);
    const hasDutyOrRes = !!(this.SearchDuty || '').trim() || !!(this.SearchRes || '').trim();
    const hasInvoiceNo = !!(this.SearchInvoiceNumberWithPrefix.value || '').trim();
    if (hasBillRange || hasPickupRange || hasDutyOrRes || hasInvoiceNo) {
      return null;
    }
    return 'Select Invoice Date range, Pickup Date range, Invoice Number, or Reservation/Duty number before search.';
  }

  private startExportPolling(jobId: string) {
    this.stopExportPolling();
    this.exportPollSub = this.skfMisService.pollExportJob(jobId).subscribe(
      (status: any) => {
        this.exportJobStatus = status;
        if (isExportJobCancelled(status)) {
          this.exportJobRunning = false;
          this.stopExportPolling();
          return;
        }
        if (this.skfMisService.isExportJobReady(status)) {
          this.exportJobRunning = false;
          this.stopExportPolling();
          this.storedExports?.refresh?.();
        }
        if ((status?.status ?? status?.Status) === 'Failed') {
          this.exportJobRunning = false;
          this.exportJobError = status?.message ?? status?.Message ?? 'Export failed';
          this.stopExportPolling();
        }
      },
      () => this.stopExportPolling()
    );
  }

  private stopExportPolling() {
    this.exportPollSub?.unsubscribe();
    this.exportPollSub = undefined;
  }

  private resumeExportJobIfNeeded() {
    const jobId = loadPersistedExportJobId(this.exportJobPageKey);
    if (!jobId) {
      return;
    }

    this.exportJobId = jobId;
    if (!this.exportJobStatus) {
      this.exportJobStatus = { status: 'Pending', message: 'Checking export status...' };
    }

    this.skfMisService.getExportJobStatus(jobId).subscribe(
      (status: any) => {
        if (!status) {
          this.exportJobRunning = true;
          this.startExportPolling(jobId);
          return;
        }

        this.exportJobStatus = status;
        this.exportJobError = '';
        if (this.skfMisService.isExportJobRunning(status)) {
          this.exportJobRunning = true;
          this.exportJobStartedAt = markExportDumpStarted(this.exportJobStartedAt, this.exportJobStatus);
          this.startExportPolling(jobId);
          return;
        }

        this.exportJobRunning = false;
      },
      (error) => {
        if (isExportJobNotFoundError(error)) {
          persistExportJobId(this.exportJobPageKey, null);
          this.exportJobId = null;
          this.exportJobStatus = null;
          this.exportJobRunning = false;
          return;
        }

        this.exportJobRunning = true;
        this.startExportPolling(jobId);
      }
    );
  }

  private clearExportJob() {
    this.stopExportPolling();
    this.exportJobId = null;
    this.exportJobStatus = null;
    this.exportJobRunning = false;
    this.exportJobError = '';
  }

  displayCustomerGroup(value: string): string {
    return value || '';
  }

  displayCustomer(value: string): string {
    return value || '';
  }

  private showNotification(colorName: string, text: string, verticalPosition: string, horizontalPosition: string) {
    this.snackBar.open(text, '', {
      duration: 4000,
      panelClass: colorName,
      verticalPosition: verticalPosition as any,
      horizontalPosition: horizontalPosition as any
    });
  }
}