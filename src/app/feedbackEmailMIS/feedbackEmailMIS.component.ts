// @ts-nocheck
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subscription, of } from 'rxjs';
import { debounceTime, distinctUntilChanged, finalize, switchMap } from 'rxjs/operators';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { MatMenuTrigger } from '@angular/material/menu';
import { SelectionModel } from '@angular/cdk/collections';
import { GeneralService } from '../general/general.service';
import { FormControl } from '@angular/forms';
import moment from 'moment';
import { FeedbackEmailMIS } from './feedbackEmailMIS.model';
import { FeedbackEmailMISService } from './feedbackEmailMIS.service';
import Swal from 'sweetalert2';

@Component({
  standalone: false,
  selector: 'app-feedbackEmailMIS',
  templateUrl: './feedbackEmailMIS.component.html',
  styleUrls: ['./feedbackEmailMIS.component.sass'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})
export class FeedbackEmailMISComponent implements OnInit, OnDestroy {
  displayedColumns = [
    'select',
    'IsFeedbackEmailSent',
    'ReservationID',
    'DutySlipID',
    'IsAllotted',
    'PickupDate',
    'Vehicle',
    'RegistrationNumber',
    'DriverName',
    'PickupCity',
    'PassengerName',
    'PassengerEmail',
    'PassengerID',
    'PassengerMobile',
    'PassengerFeedbackEmailAllowed',
    'CustomerName',
    'CustomerType',
    'CustomerFeedbackEmailAllowed',
    'KAM'
  ];


  dataSource: FeedbackEmailMIS[] | null;
  hasSearched = false;
  searchLoading = false;
  totalRecords = 0;
  pageSize = 100;
  private loadDataSub: Subscription;
  employeeID: number;
  row: FeedbackEmailMIS | null;
  SearchName: string = '';
  IsLockedOut: boolean = true;
  SearchActivationStatus: boolean = true;
  PageNumber: number = 0;
  search: FormControl = new FormControl();
  isChecked: boolean = false;
  sortingData: number;
  sortType: string;
  userType: string = 'Employee';
  dialogRef: MatDialogRef<any>;
  ActiveStatus: any;
  last: any;

  searchTerm: any = '';
  selectedFilter: string = 'search';
  searchReservationID: any = '';
  searchDutySlipID: any = '';
  searchCustomerControl: FormControl = new FormControl('');
  customerOptions: any[] = [];
  searchIsAllotted: string = '';
  searchEmailSent: string = 'No';
  searchFromDate: string = '';
  searchToDate: string = '';
  selection = new SelectionModel<any>(true, []);

  sendJobId: string | null = null;
  sendJobStatus: any = null;
  sendJobRunning = false;
  sendJobError = '';
  sendJobStartedAt: number | null = null;
  private lastPollSentCount = 0;
  private sendPollSub: Subscription;
  private customerAutocompleteSub: Subscription;

  constructor(
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public feedbackEmailMISService: FeedbackEmailMISService,
    private snackBar: MatSnackBar,
    public _generalService: GeneralService
  ) { }
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  @ViewChild('filter', { static: true }) filter: ElementRef;
  @ViewChild(MatMenuTrigger)
  contextMenu: MatMenuTrigger;
  contextMenuPosition = { x: '0px', y: '0px' };
  ngOnInit() {
    this.initDefaultDates();
    this.setupCustomerAutocomplete();
    this.SubscribeUpdateService();
    this.loadData();
  }

  /** Latest selectable To Date (yesterday; today is not allowed). */
  get maxSearchToDate(): Date {
    return moment().subtract(1, 'days').startOf('day').toDate();
  }

  private initDefaultDates() {
    const today = moment().startOf('day');
    this.searchFromDate = today.clone().subtract(7, 'days').toDate();
    this.searchToDate = this.maxSearchToDate;
    // #region agent log
    fetch('http://127.0.0.1:7261/ingest/9371b8d9-0748-460e-9812-feee7462ba73',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'3ec9b2'},body:JSON.stringify({sessionId:'3ec9b2',location:'feedbackEmailMIS.component.ts:initDefaultDates',message:'default dates set',data:{from:moment(this.searchFromDate).format('YYYY-MM-DD'),to:moment(this.searchToDate).format('YYYY-MM-DD'),maxTo:moment(this.maxSearchToDate).format('YYYY-MM-DD'),today:moment().format('YYYY-MM-DD')},timestamp:Date.now(),hypothesisId:'A',runId:'verify'})}).catch(()=>{});
    // #endregion
  }

  private isToDateOnOrAfterToday(): boolean {
    if (!this.searchToDate) {
      return false;
    }
    return moment(this.searchToDate).startOf('day').isSameOrAfter(moment().startOf('day'));
  }

  private setupCustomerAutocomplete() {
    this.customerAutocompleteSub = this.searchCustomerControl.valueChanges.pipe(
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((value) => {
        if (value && typeof value === 'object') {
          return of(this.customerOptions);
        }
        const term = (value || '').toString().trim();
        if (term.length < this._generalService.lengthToCheck) {
          this.customerOptions = [];
          return of([]);
        }
        return this._generalService.GetCustomerDropDownForControlPanel(term);
      })
    ).subscribe((list) => {
      this.customerOptions = list || [];
    });
  }

  displayCustomer(option: any): string {
    return option && typeof option === 'object' ? (option.customerName || '') : (option || '');
  }

  private getSelectedCustomerId(): string {
    const value = this.searchCustomerControl.value;
    const customerId = Number(value?.customerID ?? value?.CustomerID);
    return customerId > 0 ? String(customerId) : '';
  }

  private hasIncompleteCustomerSelection(): boolean {
    const value = this.searchCustomerControl.value;
    if (!value) {
      return false;
    }
    if (typeof value === 'object') {
      return !(Number(value.customerID ?? value.CustomerID) > 0);
    }
    return String(value).trim().length > 0;
  }

  ngOnDestroy() {
    this.stopSendPolling();
    if (this.loadDataSub) {
      this.loadDataSub.unsubscribe();
    }
    if (this.customerAutocompleteSub) {
      this.customerAutocompleteSub.unsubscribe();
    }
    if (this.subscriptionName) {
      this.subscriptionName.unsubscribe();
    }
  }


  refresh() {
    this.SearchActivationStatus = true;
    this.PageNumber = 0;
    this.totalRecords = 0;
    this.searchTerm = '';
    this.searchReservationID = '';
    this.searchDutySlipID = '';
    this.searchCustomerControl.setValue('');
    this.customerOptions = [];
    this.searchIsAllotted = '';
    this.searchEmailSent = 'No';
    this.selectedFilter = 'search';
    this.selection.clear();
    this.initDefaultDates();
    this.loadData();
  }

  isDutySlipIdSearchActive(): boolean {
    const value = String(this.searchDutySlipID ?? '').trim();
    if (!value) {
      return false;
    }
    return value.split(',').some((part) => {
      const id = parseInt(part.trim(), 10);
      return !isNaN(id) && id > 0;
    });
  }

  public SearchData() {
    // #region agent log
    fetch('http://127.0.0.1:7261/ingest/9371b8d9-0748-460e-9812-feee7462ba73',{method:'POST',headers:{'Content-Type':'application/json','X-Debug-Session-Id':'3ec9b2'},body:JSON.stringify({sessionId:'3ec9b2',location:'feedbackEmailMIS.component.ts:SearchData',message:'search clicked',data:{hasFrom:!!this.searchFromDate,hasTo:!!this.searchToDate,toOnOrAfterToday:this.isToDateOnOrAfterToday(),dutySlipActive:this.isDutySlipIdSearchActive()},timestamp:Date.now(),hypothesisId:'B-C',runId:'verify'})}).catch(()=>{});
    // #endregion
    if (!this.isDutySlipIdSearchActive()) {
      if (!this.searchFromDate) {
        this.showNotification('snackbar-danger', 'From Date is required.', 'bottom', 'center');
        return;
      }
      if (!this.searchToDate) {
        this.showNotification('snackbar-danger', 'To Date is required.', 'bottom', 'center');
        return;
      }
      if (this.isToDateOnOrAfterToday()) {
        this.showNotification(
          'snackbar-danger',
          'To Date must be before today.',
          'bottom',
          'center'
        );
        return;
      }
    }
    if (this.hasIncompleteCustomerSelection()) {
      this.showNotification('snackbar-danger', 'Please select a customer from the list.', 'bottom', 'center');
      return;
    }
    this.PageNumber = 0;
    this.loadData();
  }

  public Filter() {
    this.PageNumber = 0;
    this.loadData();
  }
  toggleRowSelection(row: any) {
    this.selection.toggle(row);
  }

  isRowSelected(row: any): boolean {
    return this.selection.isSelected(row);
  }

  toggleSelectAll(event: any) {
    if (event.checked) {
      this.selection.select(...this.dataSource);
    } else {
      this.selection.clear();
    }
  }

  isAllSelected(): boolean {
    return this.selection.selected.length === this.dataSource.length && this.dataSource.length > 0;
  }

  isIndeterminate(): boolean {
    return this.selection.selected.length > 0 && !this.isAllSelected();
  }


  onBackPress(event) {
    if (event.keyCode === 8) {
      this.loadData();
    }
  }

  onPageChange(event: { pageIndex: number; pageSize: number }) {
    if (event?.pageSize && event.pageSize !== this.pageSize) {
      this.pageSize = event.pageSize;
    }
    this.PageNumber = event?.pageIndex ?? 0;
    this.loadData();
  }

  private parsePageResponse(data: any): { rows: FeedbackEmailMIS[]; totalCount: number } {
    if (Array.isArray(data)) {
      return {
        rows: data.map((r) => new FeedbackEmailMIS(r)),
        totalCount: data.length
      };
    }

    const rows = data?.rows || data?.Rows || [];
    const totalCount = Number(data?.totalCount ?? data?.TotalCount ?? rows.length ?? 0);
    return {
      rows: Array.isArray(rows) ? rows.map((r) => new FeedbackEmailMIS(r)) : [],
      totalCount: Number.isFinite(totalCount) ? totalCount : 0
    };
  }

  public loadData() {
    const fromDate = this.isDutySlipIdSearchActive() ? '' : this.formatSearchDate(this.searchFromDate);
    const toDate = this.isDutySlipIdSearchActive() ? '' : this.formatSearchDate(this.searchToDate);

    if (!this.isDutySlipIdSearchActive() && (!fromDate || !toDate)) {
      return;
    }
    if (!this.isDutySlipIdSearchActive() && this.isToDateOnOrAfterToday()) {
      return;
    }

    if (this.loadDataSub) {
      this.loadDataSub.unsubscribe();
    }

    this.searchLoading = true;
    this.hasSearched = true;

    this.loadDataSub = this.feedbackEmailMISService.getTableData(
      this.searchReservationID,
      this.searchDutySlipID,
      this.getSelectedCustomerId(),
      this.searchIsAllotted,
      this.searchEmailSent,
      fromDate,
      toDate,
      this.PageNumber
    ).pipe(
      finalize(() => {
        this.searchLoading = false;
      })
    ).subscribe(
      (data) => {
        const page = this.parsePageResponse(data);
        this.dataSource = page.rows;
        if (page.totalCount > 0 || this.PageNumber === 0) {
          this.totalRecords = page.totalCount;
        }
        const debug = data?.debug ?? data?.Debug;
        if (debug && (!page.rows?.length || debug.dataLastError || debug.countLastError)) {
          // eslint-disable-next-line no-console
          console.group('Feedback Email MIS SQL');
          // eslint-disable-next-line no-console
          console.log('Parameters:', debug.parameterSummary ?? debug.ParameterSummary);
          // eslint-disable-next-line no-console
          console.log('Count SQL:', debug.countSql ?? debug.CountSql);
          // eslint-disable-next-line no-console
          console.log('Data SQL:', debug.dataSql ?? debug.DataSql);
          if (debug.countLastError || debug.CountLastError) {
            console.error('Count error:', debug.countLastError ?? debug.CountLastError);
          }
          if (debug.dataLastError || debug.DataLastError) {
            console.error('Data error:', debug.dataLastError ?? debug.DataLastError);
          }
          // eslint-disable-next-line no-console
          console.groupEnd();
        }
        if (!this.sendJobRunning) {
          this.selection.clear();
        }
      },
      (error: HttpErrorResponse) => {
        this.dataSource = null;
        this.totalRecords = 0;
        const message = error?.error?.message
          || (typeof error?.error === 'string' ? error.error : '')
          || error?.message
          || 'Unable to load Feedback Email MIS records.';
        this.showNotification('snackbar-danger', message, 'bottom', 'center');
      }
    );
  }

  private formatSearchDate(value: any): string {
    if (!value) {
      return '';
    }
    return moment(value).format('MMM DD yyyy');
  }
  showNotification(colorName, text, placementFrom, placementAlign) {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName
    });
  }
  onContextMenu(event: MouseEvent, item: FeedbackEmailMIS) {
    event.preventDefault();
    this.contextMenuPosition.x = event.clientX + 'px';
    this.contextMenuPosition.y = event.clientY + 'px';
    this.contextMenu.menuData = { item: item };
    this.contextMenu.menu.focusFirstItem('mouse');
    this.contextMenu.openMenu();
  }

  formatYesNo(value: any): string {
    if (value === true || value === 1 || value === '1' || value === 'true') {
      return 'Yes';
    }
    return 'No';
  }

  formatFeedbackEmailAllowed(value: any): string {
    if (value === null || value === undefined || value === '') {
      return 'NA';
    }
    if (value === true || value === 1 || value === '1' || value === 'true') {
      return 'Yes';
    }
    if (this.isExplicitFeedbackEmailNo(value)) {
      return 'No';
    }
    return 'NA';
  }

  getFeedbackEmailSent(row: any): any {
    if (!row) {
      return false;
    }
    return row.isFeedbackEmailSent ?? row.IsFeedbackEmailSent;
  }

  getRecordCount(): number {
    return this.totalRecords > 0
      ? this.totalRecords
      : (Array.isArray(this.dataSource) ? this.dataSource.length : 0);
  }

  getPageRangeLabel(): string {
    if (!this.hasSearched || this.totalRecords <= 0 || !Array.isArray(this.dataSource)) {
      return '';
    }
    const start = this.PageNumber * this.pageSize + 1;
    const end = start + this.dataSource.length - 1;
    return `Showing ${start}–${end} of ${this.totalRecords}`;
  }

  getBookingNo(row: any): string {
    if (!row?.reservationID) {
      return '';
    }
    if (row.reservationGroupID) {
      return row.reservationGroupID + '.' + row.reservationID;
    }
    return String(row.reservationID);
  }

  feedbackCall() {
    const selectedRows = this.selection.selected;

    if (!selectedRows || selectedRows.length === 0) {
      Swal.fire({
        title: 'Please select at least one passenger',
        icon: 'warning',
      });
      return;
    }

    if (this.sendJobRunning) {
      Swal.fire({
        title: 'A feedback email job is already running',
        icon: 'info',
      });
      return;
    }

    const permitted = selectedRows.filter(row => this.isFeedbackEmailPermitted(row));
    if (permitted.length === 0) {
      return;
    }

    const withEmail = permitted.filter(row => this.hasValidPassengerEmail(row));
    const missingEmail = permitted.length - withEmail.length;

    Swal.fire({
      title: 'Send Feedback Email?',
      html: missingEmail > 0
        ? `Emails will be sent to <b>${withEmail.length}</b> selected passenger(s).<br/>${missingEmail} row(s) without a valid email will be skipped.`
        : `Feedback emails will be sent to <b>${withEmail.length}</b> selected passenger(s) in the background.`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Send',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed || result.value) {
        if (withEmail.length === 0) {
          Swal.fire({
            title: 'No valid email addresses in the selected records',
            icon: 'warning',
          });
          return;
        }
        this.startFeedbackEmailJob(withEmail);
      }
    });
  }

  private hasValidPassengerEmail(row: any): boolean {
    const email = (row?.passengerEmail ?? row?.PassengerEmail ?? '').toString().trim();
    return email.length > 0 && email.includes('@');
  }

  private isFeedbackEmailPermitted(row: any): boolean {
    const passenger = row?.passengerFeedbackEmailAllowed ?? row?.PassengerFeedbackEmailAllowed;
    const customer = row?.customerFeedbackEmailAllowed ?? row?.CustomerFeedbackEmailAllowed;
    return !this.isExplicitFeedbackEmailNo(passenger) && !this.isExplicitFeedbackEmailNo(customer);
  }

  private isExplicitFeedbackEmailNo(value: any): boolean {
    if (value === false || value === 0 || value === '0') {
      return true;
    }
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      return normalized === 'false' || normalized === 'no';
    }
    return false;
  }

  private startFeedbackEmailJob(selectedRows: any[]) {
    const rowsToSend = (selectedRows || [])
      .filter(row => this.hasValidPassengerEmail(row))
      .filter(row => this.isFeedbackEmailPermitted(row));
    const reservationIDs = rowsToSend
      .map(row => Number(row.reservationID ?? row.ReservationID))
      .filter(id => id > 0);

    if (reservationIDs.length === 0) {
      Swal.fire({
        title: 'No valid reservations selected',
        icon: 'warning',
      });
      return;
    }

    this.sendJobError = '';
    this.sendJobStartedAt = Date.now();
    this.sendJobRunning = true;
    this.showNotification('snackbar-info', 'Feedback email job started. Emails will be sent in batches.', 'bottom', 'center');

    this.feedbackEmailMISService.startSendJob(
      reservationIDs,
      this._generalService.getUserID()
    ).subscribe(
      (startResult: any) => {
        const jobId = startResult?.jobId ?? startResult?.JobId;
        if (!jobId) {
          this.sendJobRunning = false;
          this.sendJobError = 'Could not start feedback email job.';
          this.showNotification('snackbar-danger', this.sendJobError, 'bottom', 'center');
          return;
        }

        this.sendJobId = jobId;
        this.sendJobStatus = {
          jobId,
          status: startResult?.status ?? startResult?.Status ?? 'Pending',
          message: startResult?.message ?? startResult?.Message ?? 'Feedback email job queued'
        };
        this.startSendPolling(jobId);
      },
      async (error) => {
        this.sendJobRunning = false;
        this.sendJobError = await this.extractJobErrorMessage(error);
        this.showNotification('snackbar-danger', this.sendJobError, 'bottom', 'center');
      }
    );
  }

  isSendJobInProgress(): boolean {
    return this.sendJobRunning || this.feedbackEmailMISService.isSendJobRunning(this.sendJobStatus);
  }

  getSendJobStatusLabel(): string {
    return this.sendJobStatus?.status ?? this.sendJobStatus?.Status ?? '';
  }

  getSendJobMessage(): string {
    return this.sendJobStatus?.message ?? this.sendJobStatus?.Message ?? this.sendJobError ?? '';
  }

  getSendProcessedCount(): number {
    return this.sendJobStatus?.processedCount ?? this.sendJobStatus?.ProcessedCount ?? 0;
  }

  getSendTotalCount(): number {
    return this.sendJobStatus?.totalCount ?? this.sendJobStatus?.TotalCount ?? 0;
  }

  getSendElapsedTime(): string {
    if (!this.sendJobStartedAt) {
      return '—';
    }
    const elapsedSeconds = Math.floor((Date.now() - this.sendJobStartedAt) / 1000);
    const minutes = Math.floor(elapsedSeconds / 60);
    const seconds = elapsedSeconds % 60;
    return minutes > 0 ? `${minutes}m ${seconds}s` : `${seconds}s`;
  }

  private startSendPolling(jobId: string) {
    this.stopSendPolling();
    this.lastPollSentCount = 0;
    this.sendPollSub = this.feedbackEmailMISService.pollSendJob(jobId).subscribe(
      (status: any) => {
        this.sendJobStatus = status;
        const sentCount = status?.sentCount ?? status?.SentCount ?? 0;
        if (sentCount > this.lastPollSentCount) {
          this.lastPollSentCount = sentCount;
          this.refreshSentEmailRowsFromServer();
        }
        const current = String(status?.status ?? status?.Status ?? '').toLowerCase();

        if (current === 'failed') {
          this.sendJobRunning = false;
          this.sendJobError = status?.message ?? status?.Message ?? 'Feedback email job failed.';
          this.showNotification('snackbar-danger', this.sendJobError, 'bottom', 'center');
          this.stopSendPolling();
          return;
        }

        if (current === 'completed') {
          this.sendJobRunning = false;
          this.showNotification(
            'snackbar-success',
            status?.message ?? 'Feedback emails sent.',
            'bottom',
            'center'
          );
          this.stopSendPolling();
          this.selection.clear();
          this.loadData();
        }
      },
      async (error) => {
        this.sendJobRunning = false;
        this.sendJobError = await this.extractJobErrorMessage(error);
        this.showNotification('snackbar-danger', this.sendJobError, 'bottom', 'center');
        this.stopSendPolling();
      }
    );
  }

  private stopSendPolling() {
    if (this.sendPollSub) {
      this.sendPollSub.unsubscribe();
      this.sendPollSub = undefined;
    }
  }

  private refreshSentEmailRowsFromServer() {
    if (!Array.isArray(this.dataSource)) {
      return;
    }

    const fromDate = this.isDutySlipIdSearchActive() ? '' : this.formatSearchDate(this.searchFromDate);
    const toDate = this.isDutySlipIdSearchActive() ? '' : this.formatSearchDate(this.searchToDate);
    if (!this.isDutySlipIdSearchActive() && (!fromDate || !toDate)) {
      return;
    }

    this.feedbackEmailMISService.getTableData(
      this.searchReservationID,
      this.searchDutySlipID,
      this.getSelectedCustomerId(),
      this.searchIsAllotted,
      this.searchEmailSent,
      fromDate,
      toDate,
      this.PageNumber
    ).subscribe(
      (data) => {
        const page = this.parsePageResponse(data);
        this.dataSource = page.rows;
        this.totalRecords = page.totalCount;
      },
      () => { }
    );
  }

  private async extractJobErrorMessage(error: any): Promise<string> {
    const fallback = 'Could not send feedback emails.';
    if (!error) {
      return fallback;
    }

    const blob = error?.error;
    if (blob instanceof Blob) {
      const text = await blob.text();
      try {
        const parsed = JSON.parse(text || '{}');
        return parsed.message || text || fallback;
      } catch {
        return text || fallback;
      }
    }

    return error?.error?.message || error?.message || fallback;
  }

  /////////////////for Image Upload////////////////////////////
  public response: { dbPath: '' };
  public ImagePath: string;
  public uploadFinished = (event) => {
    this.response = event;
    this.ImagePath = this._generalService.getImageURL() + this.response.dbPath;
  }


  /////////////////To Recieve Updates Start////////////////////////////
  messageReceived: string;
  MessageArray: string[] = [];
  private subscriptionName: Subscription; //important to create a subscription

  SubscribeUpdateService() {
    this.subscriptionName = this._generalService.getUpdate().subscribe
      (
        message => {
          //message contains the data sent from service
          this.messageReceived = message.text;
          this.MessageArray = this.messageReceived.split(":");
          if (this.MessageArray.length == 3) {
            if (this.MessageArray[0] == "UnlockEmployeeCreate") {
              if (this.MessageArray[1] == "UnlockEmployeeView") {
                if (this.MessageArray[2] == "Success") {
                  this.refresh();
                  this.showNotification(
                    'snackbar-success',
                    'Created...!!!',
                    'bottom',
                    'center'
                  );
                }
              }
            }
            else if (this.MessageArray[0] == "UnlockEmployeeUpdate") {
              if (this.MessageArray[1] == "UnlockEmployeeView") {
                if (this.MessageArray[2] == "Success") {
                  this.refresh();
                  this.showNotification(
                    'snackbar-success',
                    'Updated...!!!',
                    'bottom',
                    'center'
                  );
                }
              }
            }
            else if (this.MessageArray[0] == "UnlockEmployee") {
              if (this.MessageArray[1] == "UnlockEmployeeView") {
                if (this.MessageArray[2] == "Success") {
                  this.refresh();
                  this.showNotification(
                    'snackbar-success',
                    'Account successfully...!!!',
                    'bottom',
                    'center'
                  );
                }
              }
            }
            else if (this.MessageArray[0] == "UnlockEmployeeAll") {
              if (this.MessageArray[1] == "UnlockEmployeeView") {
                if (this.MessageArray[2] == "Failure") {
                  this.refresh();
                  this.showNotification(
                    'snackbar-danger',
                    'Operation Failed.....!!!',
                    'bottom',
                    'center'
                  );
                }
              }
            }
            else if (this.MessageArray[0] == "DataNotFound") {
              if (this.MessageArray[1] == "DuplicacyError") {
                if (this.MessageArray[2] == "Failure") {
                  this.refresh();
                  this.showNotification(
                    'snackbar-danger',
                    'Duplicate Value Found.....!!!',
                    'bottom',
                    'center'
                  );
                }
              }
            }
          }
        }
      );
  }

  SortingData(coloumName: any) {
    if (this.sortingData == 1) {

      this.sortingData = 0;
      this.sortType = "Ascending"
    }
    else {
      this.sortingData = 1;
      this.sortType = "Descending";
    }
    this.PageNumber = 0;
    this.feedbackEmailMISService.getTableDataSort(
      this.searchReservationID,
      this.searchDutySlipID,
      this.getSelectedCustomerId(),
      this.searchIsAllotted,
      this.searchEmailSent,
      this.isDutySlipIdSearchActive() ? '' : this.formatSearchDate(this.searchFromDate),
      this.isDutySlipIdSearchActive() ? '' : this.formatSearchDate(this.searchToDate),
      this.PageNumber,
      coloumName.active,
      this.sortType
    ).subscribe
      (
        data => {
          const page = this.parsePageResponse(data);
          this.dataSource = page.rows;
          this.totalRecords = page.totalCount;
        },
        (error: HttpErrorResponse) => { this.dataSource = null; }
      );
  }
}
