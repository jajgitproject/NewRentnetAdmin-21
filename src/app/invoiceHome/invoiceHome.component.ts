// @ts-nocheck
import { Component, ElementRef, OnInit, ViewChild, ChangeDetectorRef } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { DataSource } from '@angular/cdk/collections';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BehaviorSubject, fromEvent, merge, Observable, of, Subscription, firstValueFrom } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatMenu, MatMenuTrigger } from '@angular/material/menu';
import { SelectionModel } from '@angular/cdk/collections';
import { GeneralService } from '../general/general.service';
// import { MyUploadComponent } from '../myupload/myupload.component';
import { MyUploadComponent } from '../myupload/myupload.component';
import { FormControl, Validators } from '@angular/forms';
import { InvoiceHomeService } from './invoiceHome.service';
import { InvoiceHome } from './invoiceHome.model';
import { CustomerDropDown } from '../customer/customerDropDown.model';
import moment from 'moment';
import { Router } from '@angular/router';
import { CustomerGroupDropDown } from '../customerGroup/customerGroupDropDown.model';
import { OrganizationalEntityDropDown } from '../organizationalEntityMessage/organizationalEntityDropDown.model';
import { RegistrationDropDown } from '../carPaidTaxMIS/registrationDropDown.model';
import { CreditNoteHistoryComponent } from '../creditnotehistory/creditnotehistory.component';
import { InvoiceBillingHistoryComponent } from '../invoiceBillingHistory/invoiceBillingHistory.component';
import { FormDialogCIComponent } from '../cancelInvoice/dialogs/form-dialog/form-dialog.component';
import Swal from 'sweetalert2';
import { BulkBillsDownloadService } from '../bulkBillsDownload/bulkBillsDownload.service';
import { BackfillStepDialogComponent } from '../bulkBillsDownload/backfill-step-dialog.component';
import { ViewBillPdfService } from '../general/view-bill-pdf.service';
import { resolveViewBillRoute } from '../general/view-bill-route.util';
import { InvoiceVoidLogDialogComponent } from './dialogs/invoice-void-log-dialog/invoice-void-log-dialog.component';

interface ExistingPdfSummary {
  invoice: string[];
  dutySlips: string[];
  tollParking: string[];
  interstateTax: string[];
  reservationEmails: string[];
}

interface InvoiceHomeAppliedSearch {
  searchInvoiceType: string;
  customerName: string;
  customerGroup: string;
  searchInvoiceNo: string;
  branch: string;
  searchFromDate: string;
  searchToDate: string;
  searchEInvoiceStatus: string;
  searchDutySlip: string;
  searchReservationID: string;
  searchActivationStatus: boolean;
  searchVoidStatus: string;
}

@Component({
  standalone: false,
  selector: 'app-invoiceHome',
  templateUrl: './invoiceHome.component.html',
  styleUrls: ['./invoiceHome.component.sass'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})
export class InvoiceHomeComponent implements OnInit {
  voidDisplayedColumns = ['invoiceNumberWithPrefix', 'actions'];

  displayedColumns = [
    'invoiceNumberWithPrefix',
    'customerName',
    'invoiceDate',
    'invoiceTotalAmountAfterGST',
    'totalCreditNoteAmount',
    'organizationalEntityName',
   'invoiceType',
   'invoiceStatusActiveOrVoid',
     'IRNStatus',
    // 'viewCreditNote',
    // 'viewHistory',
    'actions'
  ];

  dataSource: InvoiceHome[] | null | undefined;
  hasSearched = false;
  SearchActivationStatus: boolean = true;
  PageNumber: number = 0;
  search: FormControl = new FormControl();
  isChecked: boolean = false;
  sortingData: number;
  sortType: string;
  dialogRef: MatDialogRef<any>;
  // searchFromDate: string = '';
  // searchToDate: string = '';
  SearchRequestFromDate: string = '';
  SearchRequestToDate: string = '';
  SearchTRN:string ='';
  SearchEcoBookingNo: string = '';
  SearchStatus:string ='';
  archivingInvoiceId: number | null = null;
  searchInvoiceNo: string = '';
   searchDutySlip:string='';
   searchReservationID:string='';
  searchinvoiceStatusActiveOrVoid: string = '';
  public CustomerList?:CustomerDropDown[]=[];
  filteredCustomerOptions: Observable<CustomerDropDown[]>;
  customerName : FormControl=new FormControl();
  filteredBillingOptions: Observable<OrganizationalEntityDropDown[]>;
     filteredVOrganizationalEntityOptions: Observable<OrganizationalEntityDropDown[]>;
   filteredOrganizationalEntityOptions: Observable<OrganizationalEntityDropDown[]>;
     public OrganizationalEntityList?: OrganizationalEntityDropDown[] = [];
  public OrganizationalEntitiesList?: OrganizationalEntityDropDown[] = [];
filteredOptions: Observable<CustomerGroupDropDown[]>;
public customerGroupList?: CustomerGroupDropDown[] = [];
  filteredRegistrationNumberOptions:Observable<RegistrationDropDown[]>;
  public RegistrationNumberList?: RegistrationDropDown[] = [];
searchCustomerGroup:string='';
searchCustomerName:string='';
searchBranch:string='';
customerGroup : FormControl=new FormControl();
branch:FormControl=new FormControl();
organizationalEntityName: FormControl = new FormControl();
bookerName: FormControl = new FormControl();
  searchActivationStatus : boolean=true;
  searchTerm: any = '';
  selectedFilter: string = 'search';
  invoiceNumberWithPrefix: FormControl=new FormControl();
  InvoiceCreditNoteHistoryID: any;
  invoiceID: any;
  advanceTableForm: any;
  SearchEInvoiceStatus:string='';
  customerGroupID: any;
  customer : FormControl=new FormControl();

  SearchFromDate: string = '';
  startDate : FormControl = new FormControl();

  SearchToDate: string = '';
  endDate : FormControl = new FormControl();
  searchVoidStatus: string = 'Active';

  searchInvoiceType:string='';

  voidingInvoiceId: number | null = null;

  appliedSearch: InvoiceHomeAppliedSearch = this.createDefaultAppliedSearch();

  constructor(
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public invoiceHomeService: InvoiceHomeService,
    private bulkBillsDownloadService: BulkBillsDownloadService,
    private viewBillPdfService: ViewBillPdfService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef,
    public router:Router,
    public _generalService: GeneralService,
    public route: Router,
  ) { }
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  @ViewChild('filter', { static: true }) filter: ElementRef;
  @ViewChild(MatMenuTrigger)
  contextMenu: MatMenuTrigger;
  contextMenuPosition = { x: '0px', y: '0px' };

  isIrnGenerated(row: any): boolean {
    if (!row) {
      return false;
    }
    const status = row.irnStatus ?? row.IRNStatus ?? '';
    if (status === 'Generated') {
      return true;
    }
    const irn = row.irn ?? row.IRN ?? row.iRN ?? '';
    return typeof irn === 'string' && irn.trim().length > 0;
  }

  ngOnInit() {
    // this.loadData();
    this.InitCustomerGroup();
    // this.initAllCustomers();
    this.InitCompany();
    this.InitRegistrationNumber();
    this.SubscribeUpdateService();

  }

  refresh() 
  {
    this.searchActivationStatus = true;
    this.PageNumber = 0;
    this.customerGroup.setValue('');
    this.searchInvoiceNo = "";
    this.branch.setValue('');
    this.customer.setValue('');
    this.searchinvoiceStatusActiveOrVoid = "";
    this.SearchFromDate = '';
    this.SearchToDate = '';
    this.SearchEInvoiceStatus = "";
    this.searchInvoiceType = "";
    this.searchDutySlip = '';
    this.searchReservationID = '';
    this.customerName.setValue('');
    this.searchVoidStatus = 'Active';
    this.searchTerm = '';
    this.selectedFilter = 'search';
    this.hasSearched = false;
    this.dataSource = undefined;
    this.appliedSearch = this.createDefaultAppliedSearch();
  }

  public SearchData() 
  {
    if (this.customer.invalid) {
      this.customer.markAsTouched();
      return;
    }
    this.PageNumber = 0;
    this.captureAppliedSearchCriteria();
    this.hasSearched = true;
    this.loadData();
  }

  private createDefaultAppliedSearch(): InvoiceHomeAppliedSearch {
    return {
      searchInvoiceType: '',
      customerName: '',
      customerGroup: '',
      searchInvoiceNo: '',
      branch: '',
      searchFromDate: '',
      searchToDate: '',
      searchEInvoiceStatus: '',
      searchDutySlip: '',
      searchReservationID: '',
      searchActivationStatus: true,
      searchVoidStatus: 'Active',
    };
  }

  private captureAppliedSearchCriteria(): void {
    let searchFromDate = this.SearchFromDate;
    let searchToDate = this.SearchToDate;
    if (searchFromDate !== '') {
      searchFromDate = moment(searchFromDate).format('yyyy-MM-DD');
    }
    if (searchToDate !== '') {
      searchToDate = moment(searchToDate).format('yyyy-MM-DD');
    }

    this.appliedSearch = {
      searchInvoiceType: this.searchInvoiceType,
      customerName: this.getCustomerNameForSearch(this.customer.value),
      customerGroup: this.customerGroup.value,
      searchInvoiceNo: this.searchInvoiceNo,
      branch: this.branch.value,
      searchFromDate,
      searchToDate,
      searchEInvoiceStatus: this.SearchEInvoiceStatus,
      searchDutySlip: this.searchDutySlip,
      searchReservationID: this.searchReservationID,
      searchActivationStatus: this.searchActivationStatus,
      searchVoidStatus: this.searchVoidStatus,
    };
  }

  public loadData() 
  {
    if (!this.hasSearched) {
      return;
    }
    const search = this.appliedSearch;
    this.invoiceHomeService.getTableData(
      search.searchInvoiceType,
      search.customerName,
      search.customerGroup,
      search.searchInvoiceNo,
      search.branch,
      search.searchFromDate,
      search.searchToDate,
      search.searchEInvoiceStatus,
      search.searchDutySlip,
      search.searchReservationID,
      search.searchActivationStatus,
      search.searchVoidStatus,
      this.PageNumber
    ).subscribe(
        data => {
          this.dataSource = data;
        },
        (error: HttpErrorResponse) => { this.dataSource = null; }
      );
  }

  private getCustomerNameForSearch(value: any): string {
    const raw = (value || '').toString().trim();
    if (!raw) {
      return raw;
    }
    return raw.split('##')[0].trim();
  }

  showNotification(colorName, text, placementFrom, placementAlign) {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName
    });
  }
  onContextMenu(event: MouseEvent, item: InvoiceHome) {
    event.preventDefault();
    this.contextMenuPosition.x = event.clientX + 'px';
    this.contextMenuPosition.y = event.clientY + 'px';
    this.contextMenu.menuData = { item: item };
    this.contextMenu.menu.focusFirstItem('mouse');
    this.contextMenu.openMenu();
  }

  NextCall() {
    if (!this.hasSearched || !this.dataSource?.length) {
      return;
    }
    this.PageNumber++;
    this.loadData();
  }

  PreviousCall() {
    if (!this.hasSearched || this.PageNumber <= 0) {
      return;
    }
    this.PageNumber--;
    this.loadData();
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

  SortingData(coloumName:any) {
    if (!this.hasSearched) {
      return;
    }
    if (this.sortingData == 1) {

      this.sortingData = 0;
      this.sortType = "Ascending"
    }
    else {
      this.sortingData = 1;
      this.sortType = "Descending";
    }
    const search = this.appliedSearch;
    this.invoiceHomeService.getTableDataSort(
      search.searchInvoiceType,
      search.customerName,
      search.customerGroup,
      search.searchInvoiceNo,
      search.branch,
      search.searchFromDate,
      search.searchToDate,
      search.searchEInvoiceStatus,
      search.searchDutySlip,
      search.searchReservationID,
      search.searchActivationStatus,
      search.searchVoidStatus,
      this.PageNumber,
      coloumName.active,
      this.sortType
    ).subscribe
    (
      data =>   
      {
        this.dataSource = data;       
      },
      (error: HttpErrorResponse) => { this.dataSource = null;}
    );
  }
  openInNewTab(rowItem: any) {
    let baseUrl = this._generalService.FormURL;   
    const url = this.router.serializeUrl(this.router.createUrlTree(['/bookingConfiguration'], { queryParams: {
      BookingID: rowItem.integrationRequestID,
      returnUrl: '/invoiceHome',
      } }));
      window.open(baseUrl + url, '_blank');
  }

  //---------- Customer Group ----------
  InitCustomerGroup()
  {
    this._generalService.getCustomerGroup().subscribe(
    data=>{
      this.customerGroupList=data;
      this.filteredOptions = this.customerGroup.valueChanges.pipe(
        startWith(""),
        map(value => this._filterCustomerGroup(value || ''))
      );
    })
  }
  private _filterCustomerGroup(value: string): any {
    const filterValue = value.toLowerCase();
     if (!value || value.length < 3)
     {
        return [];   
      }
    return this.customerGroupList.filter(
      customer => 
      {
        return customer.customerGroup.toLowerCase().includes(filterValue);
      }
    );    
  };

  onCustomerGroupSelected(customerGroup: string) {
    const selectedCustomerGroup = this.customerGroupList.find(
      data => data.customerGroup === customerGroup
    );
  
    if (selectedCustomerGroup) {
      this.customer.setValue('');
      this.getGroupID(selectedCustomerGroup.customerGroupID);
    } else {
      // Group cleared — reset customer list to all customers
      this.customerGroupID = null;
      this.customer.setValue('');
      // this.initAllCustomers();
    }
  }

  getGroupID(customerGroupID: any) {
    this.customerGroupID=customerGroupID;
    this.InitCustomer();
  }

  //-------Customer (all, no group filter)-------
  onKeyupCustomerName(event?: any)
  {
    const Prefix = this.getCustomerNameForSearch(event?.target?.value ?? this.customer?.value);
    if (Prefix.length < 3)
    {
      this.CustomerList = [];
      return;
    }
    this._generalService.getCustomerForInvoice(Prefix).subscribe(
    data=>
    {
      this.CustomerList=data;
      this.filteredCustomerOptions = merge(of(Prefix), this.customer.valueChanges).pipe(
        map(value => this._filterCustomer((value || '').toString()))
      );
    });
  }
  
  //-------Customer (filtered by group)-------
  InitCustomer()
  {
    this._generalService.GetCustomersForCP(this.customerGroupID).subscribe(
    data=>
    {
      this.CustomerList=data;
      this.filteredCustomerOptions = this.customer.valueChanges.pipe(
        startWith(""),
        map(value => this._filterCustomer(value || ''))
      ); 
    });
  }

  private getCustomerDisplayValue(data: CustomerDropDown): string {
    return data.customerName + '##' + (data.customerIdentityNumber || '');
  }

  private _filterCustomer(value: string): any {
    const filterValue = this.getCustomerNameForSearch(value).toLowerCase();
    if (!filterValue || filterValue.length < 3) {
      return [];
    }
    return this.CustomerList.filter(
      data => 
      {
        const identity = (data.customerIdentityNumber || '').toString().toLowerCase();
        return data.customerName.toLowerCase().includes(filterValue)
          || identity.includes(filterValue)
          || this.getCustomerDisplayValue(data).toLowerCase().includes(filterValue);
      }
    );
  }

  onCustomerSelected(customer: string) 
  {
    const selectedCustomer = this.CustomerList.find(
      data => this.getCustomerDisplayValue(data) === customer);
  }

   InitCompany(){
      this._generalService.GetOrganizationalBranch().subscribe(
        data=>
          {
            this.OrganizationalEntityList=data;
            this.filteredOrganizationalEntityOptions = this.branch.valueChanges.pipe(
              startWith(""),
              map(value => this._filterOrganizationalEntity(value || ''))
            ); 
          });
    }
    private _filterOrganizationalEntity(value: string): any {
      const filterValue = value.toLowerCase();
       if (!value || value.length < 3)
     {
        return [];   
      }
      return this.OrganizationalEntityList.filter(
        customer => 
        {
          return customer.organizationalEntityName.toLowerCase().indexOf(filterValue)===0;
        });
    }

     InitRegistrationNumber(){
      this._generalService.GetRegistrationForDropDown().subscribe(
        data=>
        {
          this.RegistrationNumberList=data;
          this.filteredRegistrationNumberOptions = this.invoiceNumberWithPrefix.valueChanges.pipe(
            startWith(""),
            map(value => this._filterRN(value || ''))
          ); 
        });
    }
    
    private _filterRN(value: string): any {
      const filterValue = value.toLowerCase();
       if (!value || value.length < 3)
     {
        return [];   
      }
      return this.RegistrationNumberList.filter(
        customer => 
        {
          return customer.registrationNumber.toLowerCase().indexOf(filterValue)===0;
        }
      );
    }

  async generateAndArchivePdfs(row: InvoiceHome) {
    if (!row?.invoiceID) {
      return;
    }

    let existingPdfs: ExistingPdfSummary | null = null;

    try {
      existingPdfs = await this.loadExistingPdfs(row.invoiceID);
    } catch (err: any) {
      Swal.fire({
        title: 'Unable to check existing PDFs',
        text: this.extractPdfGenerationError(err, 'Failed to load archived document records from the database.'),
        icon: 'error'
      });
      return;
    }

    const confirmed = await this.confirmPdfGeneration(row, existingPdfs);
    if (!confirmed) {
      return;
    }

    const performedBy = this._generalService.getUserID();
    this.setArchivingInvoice(row.invoiceID);
    const stepErrors: string[] = [];

    try {
      await this.runGeneratePdfsInteractive(row, performedBy, stepErrors);
      if (stepErrors.length) {
        Swal.fire({
          title: 'PDF generation completed with errors',
          html: stepErrors.join('<br>'),
          icon: 'warning'
        });
        return;
      }

      Swal.fire({
        title: 'PDFs generated',
        text: 'All documents were generated successfully.',
        icon: 'success'
      });
    } catch (err: any) {
      const message = this.extractPdfGenerationError(err, 'PDF generation failed.');
      Swal.fire({
        title: 'PDF generation failed',
        text: message,
        icon: 'error'
      });
    } finally {
      this.clearArchivingInvoice();
    }
  }

  isArchivingInvoice(invoiceId: number | string | null | undefined): boolean {
    if (this.archivingInvoiceId == null || invoiceId == null) {
      return false;
    }
    return Number(this.archivingInvoiceId) === Number(invoiceId);
  }

  private setArchivingInvoice(invoiceId: number | string): void {
    this.archivingInvoiceId = Number(invoiceId) || null;
    this.cdr.markForCheck();
  }

  private clearArchivingInvoice(): void {
    this.archivingInvoiceId = null;
    this.cdr.markForCheck();
  }

  private async confirmPdfGeneration(row: InvoiceHome, existingPdfs: ExistingPdfSummary): Promise<boolean> {
    if (this.hasExistingPdfs(existingPdfs)) {
      const result = await Swal.fire({
        title: 'PDFs Already Exist as Below',
        html: `${this.formatExistingPdfsMessage(existingPdfs)}<br><br><strong>Do you wish to Regenerate?</strong>`,
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes, regenerate',
        cancelButtonText: 'No',
        customClass: {
          cancelButton: 'btn btn-danger',
          confirmButton: 'btn btn-primary'
        },
        buttonsStyling: true
      });
      return !!result.isConfirmed;
    }

    const result = await Swal.fire({
      title: 'Generate PDFs?',
      text: `Generate invoice bill, duty slip(s), toll/parking, and interstate tax PDFs for ${row.invoiceNumberWithPrefix || row.invoiceID}?`,
      icon: 'question',
      showCancelButton: true,
      confirmButtonText: 'Yes, generate',
      cancelButtonText: 'Cancel',
      customClass: {
        cancelButton: 'btn btn-danger',
        confirmButton: 'btn btn-primary'
      },
      buttonsStyling: true
    });
    return !!result.isConfirmed;
  }

  private async loadExistingPdfs(invoiceId: number): Promise<ExistingPdfSummary> {
    const result = await firstValueFrom(this.bulkBillsDownloadService.getExistingInvoiceDocuments(invoiceId));
    return {
      invoice: this.normalizeFileNameList(result?.invoiceFileNames ?? result?.InvoiceFileNames),
      dutySlips: this.normalizeFileNameList(result?.dutySlipFileNames ?? result?.DutySlipFileNames),
      tollParking: this.normalizeFileNameList(result?.tollParkingFileNames ?? result?.TollParkingFileNames),
      interstateTax: this.normalizeFileNameList(result?.interstateTaxFileNames ?? result?.InterstateTaxFileNames),
      reservationEmails: this.normalizeFileNameList(result?.reservationEmailFileNames ?? result?.ReservationEmailFileNames),
    };
  }

  private normalizeFileNameList(values: string[] | null | undefined): string[] {
    return (values || []).filter((name) => !!name);
  }

  private hasExistingPdfs(summary: ExistingPdfSummary): boolean {
    return summary.invoice.length > 0
      || summary.dutySlips.length > 0
      || summary.tollParking.length > 0
      || summary.interstateTax.length > 0
      || summary.reservationEmails.length > 0;
  }

  private formatExistingPdfsMessage(summary: ExistingPdfSummary): string {
    const lines: string[] = [];
    if (summary.invoice.length) {
      lines.push(`Invoice = ${summary.invoice.join(', ')}`);
    }
    if (summary.dutySlips.length) {
      lines.push(`Duty Slip = ${summary.dutySlips.join(', ')}`);
    }
    if (summary.tollParking.length) {
      lines.push(`Toll Parking = ${summary.tollParking.join(', ')}`);
    }
    if (summary.interstateTax.length) {
      lines.push(`InterState Tax = ${summary.interstateTax.join(', ')}`);
    }
    if (summary.reservationEmails.length) {
      lines.push(`ReservationEmail = ${summary.reservationEmails.join(', ')}`);
    }
    return lines.join('<br>');
  }

  private async runGeneratePdfsInteractive(
    row: InvoiceHome,
    performedBy: number,
    stepErrors: string[]
  ): Promise<void> {
    await this.generateInvoicePdfStep(row, performedBy, stepErrors);

    const invoiceId = row.invoiceID;
    const duties = await firstValueFrom(this.bulkBillsDownloadService.getInvoiceDuties(invoiceId));
    const dutyRows = duties || [];
    if (!dutyRows.length) {
      await this.showPdfStepModal('Duty Slip', false, 'NA');
      return;
    }

    for (const duty of dutyRows) {
      const dutySlipId = duty.dutySlipID ?? duty.DutySlipID;
      if (!dutySlipId) continue;

      await this.generateDocumentStep(
        'Duty Slip',
        () => firstValueFrom(this.bulkBillsDownloadService.generateDutySlipPdf(dutySlipId, performedBy, invoiceId)),
        stepErrors
      );

      await this.generateReceiptDocumentsStep(
        'Toll Parking',
        () => firstValueFrom(this.bulkBillsDownloadService.generateTollParkingPdfs(dutySlipId, performedBy, true)),
        stepErrors
      );

      await this.generateReceiptDocumentsStep(
        'Interstate Tax',
        () => firstValueFrom(this.bulkBillsDownloadService.generateInterstateTaxPdfs(dutySlipId, performedBy, true)),
        stepErrors
      );
    }
  }

  private async generateInvoicePdfStep(
    row: InvoiceHome,
    performedBy: number,
    stepErrors: string[]
  ): Promise<void> {
    await this.generateDocumentStep(
      'Invoice',
      async () => {
        let lastError = '';
        let groupTemplateAddress: string | null = null;
        try {
          groupTemplateAddress = await firstValueFrom(
            this.invoiceHomeService.getCustomerGroupViewBillTemplateAddress(row.invoiceID)
          );
        } catch {
          groupTemplateAddress = null;
        }
        const templateForViewBill = groupTemplateAddress || row.templateAddress;
        const useViewBill = this.viewBillPdfService.isSupportedViewBillRoute(
          templateForViewBill,
          row.invoiceType
        );

        if (useViewBill) {
          try {
            const viewBillResult = await this.viewBillPdfService.archiveBillFromViewBill(
              row.invoiceID,
              performedBy,
              templateForViewBill,
              row.invoiceType
            );
            if (this.hasArchivedFileName(viewBillResult)) {
              return viewBillResult;
            }
            lastError = this.extractResultMessage(
              viewBillResult,
              'View bill capture did not produce an archived file.'
            );
          } catch (viewBillErr) {
            lastError = this.extractPdfGenerationError(viewBillErr, 'View bill PDF capture failed.');
          }
        }

        try {
          const serverResult = await firstValueFrom(
            this.bulkBillsDownloadService.generateInvoicePdf(row.invoiceID, performedBy)
          );
          if (this.hasArchivedFileName(serverResult)) {
            return serverResult;
          }

          const serverMessage = this.extractResultMessage(
            serverResult,
            'Server PDF generation did not return a file.'
          );
          throw new Error(
            lastError ? `${lastError} Server fallback: ${serverMessage}` : serverMessage
          );
        } catch (serverErr) {
          const serverMessage = this.extractPdfGenerationError(serverErr, 'Server PDF generation failed.');
          throw new Error(
            lastError ? `${lastError} Server fallback: ${serverMessage}` : serverMessage
          );
        }
      },
      stepErrors
    );
  }

  private hasArchivedFileName(result: any): boolean {
    const fileName = result?.fileName ?? result?.FileName;
    return !!fileName && fileName !== 'NA';
  }

  private extractResultMessage(result: any, fallback: string): string {
    if (!result) {
      return fallback;
    }
    if (typeof result === 'string' && result.trim()) {
      return result.trim();
    }
    const message = result.message ?? result.Message ?? result.title ?? result.Title;
    return message ? String(message) : fallback;
  }

  private async generateDocumentStep(
    documentType: string,
    action: () => Promise<any>,
    stepErrors: string[]
  ): Promise<void> {
    try {
      const result = await action();
      const fileName = result?.fileName ?? result?.FileName ?? 'NA';
      const created = this.hasArchivedFileName(result);
      const detail = !created
        ? this.extractResultMessage(result, `${documentType} not created.`)
        : '';
      await this.showPdfStepModal(documentType, created, fileName, detail);
      if (!created) {
        stepErrors.push(detail || `${documentType} not created`);
      }
    } catch (err) {
      const message = this.extractPdfGenerationError(err, `${documentType} failed.`);
      stepErrors.push(message);
      await this.showPdfStepModal(documentType, false, 'NA', message);
    }
  }

  private async generateReceiptDocumentsStep(
    documentType: string,
    action: () => Promise<any[]>,
    stepErrors: string[]
  ): Promise<void> {
    try {
      const results = await action();
      const docs = results || [];
      if (!docs.length) {
        await this.showPdfStepModal(documentType, false, 'NA');
        return;
      }
      for (const doc of docs) {
        const fileName = doc?.fileName ?? doc?.FileName ?? 'NA';
        await this.showPdfStepModal(documentType, true, fileName);
      }
    } catch (err) {
      const message = this.extractPdfGenerationError(err, `${documentType} failed.`);
      stepErrors.push(message);
      await this.showPdfStepModal(documentType, false, 'NA', message);
    }
  }

  private showPdfStepModal(
    documentType: string,
    created: boolean,
    fileName: string,
    detailMessage?: string
  ): Promise<void> {
    const status = created ? 'Created' : 'Not Created';
    const name = created && fileName && fileName !== 'NA' ? fileName : 'NA';
    let message = `${documentType} ${status} ${name}`;
    if (!created && detailMessage) {
      message += `\n\n${detailMessage}`;
    }
    return new Promise((resolve) => {
      const dialogRef = this.dialog.open(BackfillStepDialogComponent, {
        width: '480px',
        disableClose: true,
        data: {
          title: 'PDF generation step',
          message,
        },
      });
      dialogRef.afterClosed().subscribe(() => resolve());
    });
  }

  private extractPdfGenerationError(err: any, fallback: string): string {
    const body = err?.error;
    if (typeof body === 'string' && body.trim()) {
      return body;
    }
    if (body && typeof body === 'object') {
      const message = body.message ?? body.Message ?? body.title ?? body.Title;
      if (message) {
        return String(message);
      }
    }
    return err?.message || fallback;
  }

 viewCreditNote(row) {
    this.dialog.open(CreditNoteHistoryComponent, {
      width: '500px',
      data: {
        invoiceID: row?.invoiceID,
        invoiceNumberWithPrefix: row?.invoiceNumberWithPrefix
      }
    });
  }

  //---------- Attach/Detach ----------
  openAttachDetachForAdd() 
  { 
    const url = this.route.serializeUrl(
      this.route.createUrlTree(['/invoiceAttachDetach']));
      window.open(this._generalService.FormURL + url, '_blank');
  }

  isVoidSearchMode(): boolean {
    return (this.appliedSearch.searchVoidStatus || 'Active') === 'Void';
  }

  openAttachDetachForEdit(item:any) 
  { 
    if (this.isIrnGenerated(item)) {
      return;
    }
    const url = this.route.serializeUrl(
      this.route.createUrlTree(['/invoiceAttachDetach'],{ queryParams: {
      invoiceNumberWithPrefix:item.invoiceNumberWithPrefix,
      invoiceID:item.invoiceID
      } }));
      window.open(this._generalService.FormURL + url, '_blank');
  }

  openAttachDetachForVoidEdit(item: any) {
    const invoiceNumber = item.invoiceNumberWithPrefix || item.invoiceNumber;
    const url = this.route.serializeUrl(
      this.route.createUrlTree(['/invoiceAttachDetach'], {
        queryParams: {
          invoiceNumberWithPrefix: invoiceNumber,
          invoiceNumber,
          invoiceID: item.invoiceID,
          voidStatus: 'Yes',
        },
      })
    );
    window.open(this._generalService.FormURL + url, '_blank');
  }

  viewInvoiceVoidLog(row: any) {
    this.dialog.open(InvoiceVoidLogDialogComponent, {
      width: '1100px',
      maxWidth: '95vw',
      data: {
        invoiceID: row?.invoiceID,
        invoiceNumberWithPrefix: row?.invoiceNumberWithPrefix,
      },
    });
  }

  isVoidingInvoice(invoiceId: number | string | null | undefined): boolean {
    if (this.voidingInvoiceId == null || invoiceId == null) {
      return false;
    }
    return Number(this.voidingInvoiceId) === Number(invoiceId);
  }

  voidInvoice(row: any) {
    if (!row?.invoiceID || this.isIrnGenerated(row)) {
      if (this.isIrnGenerated(row)) {
        Swal.fire({
          title: 'E Invoice Generated.',
          icon: 'warning',
        });
      }
      return;
    }

    Swal.fire({
      title: 'Void invoice?',
      text: `This will temporarily void ${row.invoiceNumberWithPrefix || row.invoiceID} and release linked duties.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, void',
      cancelButtonText: 'Cancel',
      customClass: {
        cancelButton: 'btn btn-danger',
        confirmButton: 'btn btn-primary',
      },
      buttonsStyling: true,
    }).then((result) => {
      if (!result.isConfirmed) {
        return;
      }

      const employeeId = this._generalService.getUserID();
      this.voidingInvoiceId = Number(row.invoiceID);
      this.cdr.markForCheck();

      this.invoiceHomeService.voidInvoice(row.invoiceID, employeeId).subscribe({
        next: (res) => {
          this.voidingInvoiceId = null;
          this.cdr.markForCheck();
          const message = this.extractVoidInvoiceMessage(res, 'Invoice voided successfully.');
          Swal.fire({ title: 'Success', text: message, icon: 'success' });
          this.loadData();
        },
        error: (err) => {
          this.voidingInvoiceId = null;
          this.cdr.markForCheck();
          Swal.fire({
            title: 'Unable to void invoice',
            text: this.extractVoidInvoiceError(err),
            icon: 'error',
          });
        },
      });
    });
  }

  private extractVoidInvoiceMessage(res: any, fallback: string): string {
    if (typeof res === 'string' && res.trim()) {
      return res.trim();
    }
  if (res && typeof res === 'object') {
      const message = res.message ?? res.Message ?? res.title ?? res.Title;
      if (message) {
        return String(message);
      }
    }
    return fallback;
  }

  private extractVoidInvoiceError(err: HttpErrorResponse | string | unknown): string {
    if (typeof err === 'string' && err.trim()) {
      return err.trim();
    }
    const body = (err as HttpErrorResponse)?.error;
    if (typeof body === 'string' && body.trim()) {
      return body.trim();
    }
    if (body && typeof body === 'object') {
      const message = body.message ?? body.Message ?? body.title ?? body.Title;
      if (message) {
        return String(message);
      }
    }
    return (err as HttpErrorResponse)?.message || 'Unable to void invoice.';
  }
  
viewInvoiceBilling(row) {
    this.dialog.open(InvoiceBillingHistoryComponent, {
      width: '720px',
      data: {
        invoiceID: row?.invoiceID ?? row?.InvoiceID,
        invoiceNumberWithPrefix: row?.invoiceNumberWithPrefix ?? row?.InvoiceNumberWithPrefix
      }
    });
  }

 //-------------View Bill-------------------------

  private openViewBillRoute(item: InvoiceHome, templateAddress: string | null | undefined): void {
    const invoiceId = Number(item?.invoiceID);
    if (!invoiceId) {
      return;
    }
    const invoiceType = item.invoiceType ?? item['InvoiceType'];
    const route = resolveViewBillRoute(templateAddress, invoiceType);
    const url = this.router.serializeUrl(this.router.createUrlTree([`/${route}`], {
      queryParams: {
        invoiceID: invoiceId,
      }
    }));
    window.open(this._generalService.buildAppWindowUrl(url), '_blank');
  }

   ViewBill(item)
  {
    this.invoiceHomeService.getCustomerGroupViewBillTemplateAddress(item.invoiceID).subscribe({
      next: (groupTemplateAddress) => {
        if (groupTemplateAddress) {
          this.openViewBillRoute(item, groupTemplateAddress);
          return;
        }
        this.openViewBillRoute(item, item.templateAddress);
      },
      error: () => {
        this.openViewBillRoute(item, item.templateAddress);
      }
    });
  }

//   ViewBill(item) {
//     debugger
//   let baseUrl = this._generalService.FormURL;

//   // Use templateAddress directly as the route
//   const url = this.router.serializeUrl(
//     this.router.createUrlTree([`/${item.templateAddress}`], {
//       queryParams: {
//         invoiceID: item.invoiceID
//       }
//     })
//   );

//   window.open(baseUrl + url, '_blank');
// }

  //----------------Cancel Invoice ---------------------
  //  cancelInvoice(row) {
  //   this.dialog.open(FormDialogCIComponent, {
  //     width: '400px',
  //     data: {
  //       invoiceID: row?.invoiceID,
  //       invoiceNumberWithPrefix: row?.invoiceNumberWithPrefix
  //     }
  //   });
  // }
    cancelInvoice(row)
    {
      if(row.irnStatus)
      {
        Swal.fire({
         title: 'E Invoice Generated.',
         icon: 'warning'
           });
      }
      else
      {
      Swal.fire({
        title: 'Are you sure?',
        text: 'You want to cancel this Invoice?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonText: 'Yes',
        cancelButtonText: 'Cancel',
        customClass: {
          cancelButton: 'btn btn-danger',
          confirmButton: 'btn btn-primary'
        },
        buttonsStyling: true // Let Bootstrap classes apply fully
      }).then((result) => {
        if (result.isConfirmed) 
        {
          const dialogRef = this.dialog.open(FormDialogCIComponent, 
          {
           width: '600px',
            data: 
            {
              invoiceID: row?.invoiceID,
              invoiceNumberWithPrefix: row?.invoiceNumberWithPrefix,
              data:row,
              //action:'cancel',
            }
          });
          dialogRef.afterClosed().subscribe((res: any) => {
            if (res === true) 
            {
             this.loadData();
            }
          });
        }
      });
      }
     
    }

}




