
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { EcosbcpBookingAndAllotmentMISService } from './ecosbcpBookingAndAllotmentMIS.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { EcosbcpBookingAndAllotmentMISRow, SalesPersonDropDownModel, SearchCriteria } from './ecosbcpBookingAndAllotmentMIS.model';
import { DataSource } from '@angular/cdk/collections';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BehaviorSubject, fromEvent, merge, Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatMenu, MatMenuTrigger } from '@angular/material/menu';
import { SelectionModel } from '@angular/cdk/collections';
import { GeneralService } from '../general/general.service';
import { Form, FormControl } from '@angular/forms';
import { PackageTypeDropDown } from '../packageType/packageTypeDropDown.model';
import moment from 'moment';
import { ModeOfPaymentDropDown } from '../modeOfPayment/modeOfPaymentDropDown.model';
import { OrganizationalEntityDropDown } from '../organizationalEntity/organizationalEntityDropDown.model';
import { SupplierTypeDropDownModel } from '../supplierType/supplierType.model';
import { SupplierDropDown } from '../supplier/supplierDropDown.model';
import { normalizeSupplierDropDownList } from '../supplier/supplier-display.util';
import { VehicleVehicleCategoryDropDown } from '../vehicle/vehicleVehicleCategoryDropDown.model';
import { VehicleDropDown } from '../vehicle/vehicleDropDown.model';
import { DriverDropDown } from '../customerPersonDriverRestriction/driverDropDown.model';
import { CustomerTypeDropDown } from '../customerType/customerTypeDropDown.model';
import { CustomerCustomerGroupDropDown } from '../customer/customerCustomerGroupDropDown.model';
import { CustomerGroupDropDown } from '../customerGroup/customerGroupDropDown.model';
import { CustomerPersonDetailsDropDown } from '../passengerDetails/customerPersonDetailsDropDown.model';
import { CityDropDown } from '../city/cityDropDown.model';
import { LocationGroupDropDown } from '../locationGroup/locationGroupDropDown.model';
import { CustomerDropDown } from '../customer/customerDropDown.model';
import { EmployeeDropDown } from '../employee/employeeDropDown.model';
@Component({
  standalone: false,
  selector: 'app-ecosbcp-booking-and-allotment-mis',
  templateUrl: './ecosbcpBookingAndAllotmentMIS.component.html',
  styleUrls: ['./ecosbcpBookingAndAllotmentMIS.component.sass'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})
export class EcosbcpBookingAndAllotmentMISComponent implements OnInit {
  columnHeaders: Record<string, string> = {
    serviceLocation: 'Service Location',
    bookingNo: 'Booking No.',
    dutyReference: 'Duty Reference',
    ticketNo: 'Ticket No.',
    bookingStatus: 'Booking Status',
    customerName: 'Customer Name',
    guestName: 'Guest Name',
    guestMobileNo: 'Guest Mobile No.',
    bookerName: 'Booker Name',
    bookerMobileNo: 'Booker Mobile No.',
    bookerEmailId: 'Booker Email ID',
    additionalCommunicationContacts: 'Additional Communication Contacts',
    reportingDate: 'Reporting Date',
    reportingTime: 'Reporting Time',
    pickupAddress: 'Pickup Address',
    dropAddress: 'Drop Address',
    dutyType: 'Duty Type',
    carTypeBooked: 'Car Type Booked',
    package: 'Package',
    flightTrainNo: 'Flight / Train No.',
    specialInstructions: 'Special Instructions',
    allotmentStatus: 'Allotment Status',
    carNo: 'Car No.',
    actualCarType: 'Actual Car Type',
    chauffeurName: 'Chauffeur Name',
    chauffeurMobileNo: 'Chauffeur Mobile No.',
    fleetType: 'Fleet Type',
    supplierName: 'Supplier Name',
    supplierMobileNo: 'Supplier Mobile No.',
    locationOutTime: 'Location Out Time',
    chauffeurAcceptanceStatus: 'Chauffeur Acceptance Status',
    smsStatus: 'SMS Status',
    whatsAppStatus: 'WhatsApp Status',
    emailStatus: 'Email Status',
    dutyStatus: 'Duty Status',
    actualLocationOut: 'Actual Location Out',
    actualReached: 'Actual Reached',
    actualTripStart: 'Actual Trip Start',
    actualTripEnd: 'Actual Trip End',
    lastUpdatedDateTime: 'Last Updated Date & Time',
    reportGeneratedDateTime: 'Report Generated Date & Time'
  };
 baseDisplayedColumns = [
  'serviceLocation',
  'bookingNo',
  'dutyReference',
  'ticketNo',
  'bookingStatus',
  'customerName',
  'guestName',
  'guestMobileNo',
  'bookerName',
  'bookerMobileNo',
  'bookerEmailId',
  'additionalCommunicationContacts',
  'reportingDate',
  'reportingTime',
  'pickupAddress',
  'dropAddress',
  'dutyType',
  'carTypeBooked',
  'package',
  'flightTrainNo',
  'specialInstructions',
  'allotmentStatus',
  'carNo',
  'actualCarType',
  'chauffeurName',
  'chauffeurMobileNo',
  'fleetType',
  'supplierName',
  'supplierMobileNo',
  'locationOutTime',
  'chauffeurAcceptanceStatus',
  'smsStatus',
  'whatsAppStatus',
  'emailStatus',
  'dutyStatus',
  'actualLocationOut',
  'actualReached',
  'actualTripStart',
  'actualTripEnd',
  'lastUpdatedDateTime',
  'reportGeneratedDateTime'
];

  columnFieldMap: Record<string, string> = {
    serviceLocation: 'serviceLocation',
    bookingNo: 'bookingNo',
    dutyReference: 'dutyReference',
    ticketNo: 'ticketNo',
    bookingStatus: 'bookingStatus',
    customerName: 'customerName',
    guestName: 'guestName',
    guestMobileNo: 'guestMobileNo',
    bookerName: 'bookerName',
    bookerMobileNo: 'bookerMobileNo',
    bookerEmailId: 'bookerEmailId',
    additionalCommunicationContacts: 'additionalCommunicationContacts',
    reportingDate: 'reportingDate',
    reportingTime: 'reportingTime',
    pickupAddress: 'pickupAddress',
    dropAddress: 'dropAddress',
    dutyType: 'dutyType',
    carTypeBooked: 'carTypeBooked',
    package: 'package',
    flightTrainNo: 'flightTrainNo',
    specialInstructions: 'specialInstructions',
    allotmentStatus: 'allotmentStatus',
    carNo: 'carNo',
    actualCarType: 'actualCarType',
    chauffeurName: 'chauffeurName',
    chauffeurMobileNo: 'chauffeurMobileNo',
    fleetType: 'fleetType',
    supplierName: 'supplierName',
    supplierMobileNo: 'supplierMobileNo',
    locationOutTime: 'locationOutTime',
    chauffeurAcceptanceStatus: 'chauffeurAcceptanceStatus',
    smsStatus: 'smsStatus',
    whatsAppStatus: 'whatsAppStatus',
    emailStatus: 'emailStatus',
    dutyStatus: 'dutyStatus',
    actualLocationOut: 'actualLocationOut',
    actualReached: 'actualReached',
    actualTripStart: 'actualTripStart',
    actualTripEnd: 'actualTripEnd',
    lastUpdatedDateTime: 'lastUpdatedDateTime',
    reportGeneratedDateTime: 'reportGeneratedDateTime'
  };

  displayedColumns: string[] = [];
  columnWidths: Record<string, number> = {};
  customerSpecificFieldColumns: { columnId: string; fieldName: string }[] = [];
  dataSource: EcosbcpBookingAndAllotmentMISRow[] | null;
  advanceTable: EcosbcpBookingAndAllotmentMISRow | null;
  SearchActivationStatus : boolean=true;
  PageNumber: number = 0;
  activation: string;
  sortingData: number;
  sortType: string = '';
  exporting = false;
  search : FormControl = new FormControl();
  selectedFilter: string = 'search';
  searchTerm: any = '';
  SearchRes: string = '';
  SearchDuty: string = '';

  public CustomerGroupList?: CustomerGroupDropDown[] = [];
  SearchCustomerGroup: FormControl = new FormControl();
  filteredCustomerGroupOptions: Observable<CustomerGroupDropDown[]>;

  public CustomerList?: CustomerDropDown[] = [];
  SearchCustomer: FormControl = new FormControl();
  filteredCustomerOptions: Observable<CustomerDropDown[]>;

  public BranchList?: OrganizationalEntityDropDown[] = [];
  SearchBranch: FormControl = new FormControl();
  filteredBranchOptions: Observable<OrganizationalEntityDropDown[]>;

  public KAMList?: EmployeeDropDown[] = [];
  SearchKAM: FormControl = new FormControl();
  filteredKAMOptions: Observable<EmployeeDropDown[]>;

  public CustomerPersonList?: CustomerPersonDetailsDropDown[] = [];
  SearchCustomerPerson: FormControl = new FormControl();
  filteredCustomerPersonOptions: Observable<CustomerPersonDetailsDropDown[]>;
  
  public PackageTypeList?: PackageTypeDropDown[] = [];
  filteredPackageTypeOptions: Observable<PackageTypeDropDown[]>;

  SearchDutyType : FormControl = new FormControl();
  SearchFeedbackDate: string = '';

  SearchSlipReceipt:boolean | null = null;
  SearchKAMID: number = 0;
  SearchBranchID: number = 0;

  SearchDispatchLocation : FormControl = new FormControl();
  public DispatchLocationList?: OrganizationalEntityDropDown[] = [];
  filteredDispatchLocationOptions: Observable<OrganizationalEntityDropDown[]>;

  SearchMOP : FormControl = new FormControl();
  public PaymentModeList?:ModeOfPaymentDropDown[]=[];
  filteredPaymentModeOptions: Observable<ModeOfPaymentDropDown[]>;

  SearchSupplierType : FormControl = new FormControl();
  public SupplierTypeList?: SupplierTypeDropDownModel[] = [];
  filteredSupplierTypeOptions: Observable<SupplierTypeDropDownModel[]>;

  minPickupDate: Date = this.startOfToday();
  SearchFromDate: any = this.startOfToday();
  SearchToDate: any = null;
  SearchBillToDate: string = '';
  SearchBillDateFrom: string = '';

  SearchSupplier: FormControl = new FormControl();
  public SupplierList?: SupplierDropDown[] = [];
  filteredSupplierOptions: Observable<SupplierDropDown[]>;  

  SearchClosureType : FormControl = new FormControl();

  SearchCarSend : FormControl = new FormControl();
  public CarSendList?:VehicleDropDown[]=[];
  filteredCarSendOptions: Observable<VehicleDropDown[]>;

  SearchCarBooked : FormControl = new FormControl();
  public CarBookedList?:VehicleDropDown[]=[];
  filteredCarBookedOptions: Observable<VehicleDropDown[]>;

  SearchCustomerLocationName : FormControl = new FormControl();
  public CustomerLocationList?: OrganizationalEntityDropDown[] = [];
  filteredCustomerLocationOptions: Observable<OrganizationalEntityDropDown[]>;
  public LocationGroupList?: LocationGroupDropDown[] = [];
  filteredLocationGroupOptions: Observable<LocationGroupDropDown[]>;

  SearchBookingStatus : FormControl = new FormControl();
  SearchImportance : FormControl = new FormControl();
  SearchDSVerification : FormControl = new FormControl(null);
  SearchGoodForBill : FormControl = new FormControl(null);
  SearchBillStatus : FormControl = new FormControl(null);
  
  SearchLocationGroup : FormControl = new FormControl();

  SearchDri : FormControl = new FormControl();
  public DriverList?:DriverDropDown[]=[];
  filteredDriverOptions:Observable<DriverDropDown[]>;

  SearchCarNo : FormControl = new FormControl();
  public CarNoList?: VehicleDropDown[] = [];
  filteredCarNoOptions:Observable<VehicleDropDown[]>;

  SearchSupplierO : FormControl = new FormControl();

  SearchCustomerType: FormControl = new FormControl();
  public CustomerTypeList?: CustomerTypeDropDown[] = [];
  filteredCustomerTypeOptions: Observable<CustomerTypeDropDown[]>;

  SearchSalesPerson: FormControl = new FormControl();
  public SalesPersonList?: SalesPersonDropDownModel[] = [];
  filteredSalesPersonOptions: Observable<SalesPersonDropDownModel[]>;

  SearchReser: string = '';
  SearchDutySlip: string = '';
  SearchChangeMOPCase: string = '';

  SearchGuestName: FormControl = new FormControl();
  public GuestNameList?: CustomerPersonDetailsDropDown[] = [];
  filteredGuestNameOptions: Observable<CustomerPersonDetailsDropDown[]>;

  SearchGuestEmail: string = '';
  SearchGuestMobile: string = '';

  SearchCity: FormControl = new FormControl();
  public CityList?: CityDropDown[] = [];
  filteredCityOptions: Observable<CityDropDown[]>;

  SearchCancellationDateFrom: string = '';
  SearchCancellationDateTo: string = '';

  SearchBookingDateFrom: string = '';
  SearchBookingDate: string = '';
    
  UserID:any;
  IsKAMRole:any;
  

  constructor(
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public EcosbcpBookingAndAllotmentMISService: EcosbcpBookingAndAllotmentMISService,
    private snackBar: MatSnackBar,
    public _generalService: GeneralService
  ) 
  {
    this.UserID = this._generalService.getUserID();
    this.IsKAMRole = localStorage.getItem('isThisAKeyAccountManagerRole') === 'true';
    console.log("UserID: ", this.UserID,this.IsKAMRole);
  }
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  @ViewChild('filter', { static: true }) filter: ElementRef;
  @ViewChild(MatMenuTrigger)
  contextMenu: MatMenuTrigger;
  contextMenuPosition = { x: '0px', y: '0px' };
  ngOnInit() 
  {
    this.displayedColumns = [...this.baseDisplayedColumns];
    // this.loadData();
    this.InitCustomerGroup();
    this.InitCustomer();
    this.InitCustomerPerson();
    this.InitPackageType();
    this.InitDispatchLocation();
    //this.InitCustomerLocation();
    this.InitPaymentMode();
    this.InitSupplierType();
    this.InitSupplier();
    this.InitCarSend();
    this.InitCarBooked();
    this.InitDriver();
    this.InitCarNo();
    this.InitCustomerType();
    this.InitSalesPerson();
    this.InitGuestName();
    this.InitLocationGroup();
    this.InitCities();
    this.InitBranch();
    this.InitKAM();
    //this.SubscribeUpdateService();
  }

  private startOfToday(): Date {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return today;
  }

  private formatSearchDate(value: any, optional = false): string {
    if (value === null || value === undefined || value === '') {
      return '';
    }
    if (value instanceof Date) {
      return isNaN(value.getTime()) ? '' : moment(value).format('DD/MM/YYYY');
    }
    const text = String(value).trim();
    if (!text || text.toLowerCase() === 'invalid date' || text.toLowerCase() === 'null') {
      return '';
    }
    const parsed = moment(text, ['DD/MM/YYYY', 'D/M/YYYY', 'DD-MM-YYYY', 'D-M-YYYY', 'YYYY-MM-DD', 'MMM DD YYYY', 'MMM D YYYY'], true);
    if (parsed.isValid()) {
      return parsed.format('DD/MM/YYYY');
    }
    return optional ? '' : text;
  }

  private readErrorMessage(error: any): string {
    if (typeof error === 'string' && error.trim()) {
      return error.trim();
    }
    const bodyMessage = error?.error?.message || error?.error?.Message;
    if (typeof bodyMessage === 'string' && bodyMessage.trim()) {
      return bodyMessage.trim();
    }
    if (typeof error?.message === 'string' && error.message.trim()) {
      return error.message.trim();
    }
    return 'Search failed.';
  }

  refresh() 
  {
    this.selectedFilter='search';
    this.searchTerm='';
    this.SearchCustomerGroup.setValue('');
    this.SearchCustomer.setValue('');
    this.SearchBranch.setValue('');
    this.SearchKAM.setValue('');
    this.SearchCustomerPerson.setValue('');
    this.SearchDutyType.setValue('');
    this.SearchFeedbackDate = '';
    this.SearchSlipReceipt = null;
    this.SearchClosureType.setValue('');
    this.SearchDispatchLocation.setValue('');
    this.SearchCustomerLocationName.setValue('');
    this.SearchMOP.setValue('');
    this.SearchSupplierType.setValue('');
    this.minPickupDate = this.startOfToday();
    this.SearchFromDate = this.minPickupDate;
    this.SearchToDate = null;
    this.SearchSalesPerson.setValue('');
    this.SearchSupplier.setValue('');
    this.SearchCarSend.setValue('');
    this.SearchCarBooked.setValue('');
    this.SearchBookingStatus.setValue('');
    this.SearchImportance.setValue('');
    this.SearchDSVerification.setValue(null);
    this.SearchGoodForBill.setValue(null);
    this.SearchBillStatus.setValue(null);
    this.SearchDri.setValue('');
    this.SearchCarNo.setValue('');
    this.SearchSupplierO.setValue('');
    this.SearchCustomerType.setValue('');
    this.SearchRes = '';
    this.SearchDuty = '';
    this.SearchGuestName.setValue('');
    // this.SearchGuestEmail = '';
        this.SearchGuestMobile = '';
    this.SearchCity.setValue('');
    this.SearchCancellationDateFrom = '';
    this.SearchCancellationDateTo = '';
    this.SearchBookingDateFrom = '';
    this.SearchBookingDate = '';
    this.SearchChangeMOPCase = '';
    this.SearchActivationStatus = true;
    this.PageNumber=0;
    this.dataSource = [];
  }

  public Filter()
  {
    this.PageNumber = 0;
    this.loadData();
  }

  onBackPress(event) {
    if (event.keyCode === 8) 
    {
      this.loadData();
    }
  }

  
  // public loadData() 
  // {
  //   if(this.SearchFeedbackDate!=="")
  //   {
  //     this.SearchFeedbackDate=moment(this.SearchFeedbackDate).format('MMM DD yyyy');
  //   }
  //   if(this.SearchFromDate!=="")
  //   {
  //     this.SearchFromDate=moment(this.SearchFromDate).format('MMM DD yyyy');
  //   }
  //   if(this.SearchToDate!=="")
  //   {
  //     this.SearchToDate=moment(this.SearchToDate).format('MMM DD yyyy');
  //   }
  //   this.EcosbcpBookingAndAllotmentMISService.getTableData(this.SearchCustomerGroup.value,this.SearchCustomerPerson.value,this.SearchDutyType.value,this.SearchFeedbackDate,
  //                                         this.SearchClosureType.value,this.SearchDispatchLocation.value,this.SearchMOP.value,this.SearchSupplierType.value,this.SearchSupplier.value,
  //                                         this.SearchFromDate,this.SearchToDate,this.SearchSalesPerson.value,this.SearchCarSend.value,this.SearchCarBooked.value,
  //                                         this.SearchCustomerType.value,this.SearchCustomerLocation.value,this.SearchBookingStatus.value,this.SearchDri.value,this.SearchCarNo.value,
  //                                         this.SearchOwnSupplier.value,this.SearchReservationNo,this.SearchDutySlipNo,this.SearchGuestName.value,this.SearchGuestEmail,
  //                                         this.SearchCity.value,
  //   this.PageNumber).subscribe
  //   (
  //     data =>   
  //     {
  //       this.dataSource = data;
  //     },
  //   (error: HttpErrorResponse) => { this.dataSource = null;}
  //   );
  // }

  public loadData() 
  {
    const searchCriteria = this.buildSearchCriteria();
    this.EcosbcpBookingAndAllotmentMISService.getTableData(searchCriteria,this.PageNumber,).subscribe(
      data =>   
      {
        const rows = this.applyCustomerSpecificFieldColumns(Array.isArray(data) ? data : []);
        this.dataSource = rows;
        this.updateColumnWidths(rows);
      },
    (error: HttpErrorResponse) => { 
       console.log(error);
  this.dataSource = [];
  this.columnWidths = {};
  this.applyCustomerSpecificFieldColumns([]);
  this.showNotification('snackbar-danger', this.readErrorMessage(error), 'bottom', 'center');
    }
    );
  }
  
  showNotification(colorName, text, placementFrom, placementAlign) 
  {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName
    });
  }

  onContextMenu(event: MouseEvent, item: EcosbcpBookingAndAllotmentMISRow) 
  {
    event.preventDefault();
    this.contextMenuPosition.x = event.clientX + 'px';
    this.contextMenuPosition.y = event.clientY + 'px';
    this.contextMenu.menuData = { item: item };
    this.contextMenu.menu.focusFirstItem('mouse');
    this.contextMenu.openMenu();
  }

  NextCall()
  {
    if (this.dataSource?.length>0) 
    {
      this.PageNumber++;
      this.loadData();
    }
  }

  PreviousCall()
  {
    if(this.PageNumber>0)
    {
      this.PageNumber--;
      this.loadData(); 
    } 
  }

  public SearchData()
  {
    this.loadData();    
  }

  exportCsv()
  {
    if (this.exporting) {
      return;
    }

    const dateError = this.pickupDateError();
    if (dateError) {
      this.showNotification('snackbar-danger', dateError, 'bottom', 'center');
      return;
    }

    this.exporting = true;
    const searchCriteria = this.buildSearchCriteria();
    this.EcosbcpBookingAndAllotmentMISService.exportCsv(searchCriteria).subscribe(
      (response) => {
        this.exporting = false;
        const blob = response?.body;
        if (!blob || blob.size === 0) {
          this.showNotification('snackbar-danger', 'Export file is empty.', 'bottom', 'center');
          return;
        }

        const contentType = (blob.type || '').toLowerCase();
        if (contentType.includes('application/json') || contentType.includes('text/plain')) {
          blob.text().then((text) => {
            let message = 'Export failed.';
            try {
              const parsed = JSON.parse(text || '{}');
              message = parsed.message || parsed.Message || message;
            } catch {
              if (text && text.trim()) {
                message = text.trim();
              }
            }
            this.showNotification('snackbar-danger', message, 'bottom', 'center');
          });
          return;
        }

        const header = response.headers?.get('content-disposition') || '';
        const match = /filename=\"?([^\";]+)\"?/i.exec(header);
        const fileName = match?.[1] || `ECOSBCPBookingAndAllotmentMIS_${moment().format('YYYYMMDD_HHmmss')}.csv`;
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        this.showNotification('snackbar-success', 'CSV downloaded', 'bottom', 'center');
      },
      (error) => {
        this.exporting = false;
        this.showNotification('snackbar-danger', this.readErrorMessage(error), 'bottom', 'center');
      }
    );
  }

  private pickupDateError(): string | null {
    const reservationNo = (this.SearchRes || '').trim();
    const dutySlipNo = (this.SearchDuty || '').trim();
    if ((reservationNo && reservationNo.toLowerCase() !== 'null') || (dutySlipNo && dutySlipNo.toLowerCase() !== 'null')) {
      return null;
    }

    const fromText = this.formatSearchDate(this.SearchFromDate);
    if (!fromText) {
      return 'Pickup Date From is required.';
    }

    const from = moment(fromText, 'DD/MM/YYYY', true);
    if (!from.isValid()) {
      return 'Please enter a valid Pickup Date From.';
    }
    if (from.isBefore(moment().startOf('day'))) {
      return 'Pickup Date From cannot be in the past.';
    }

    const toText = this.formatSearchDate(this.SearchToDate, true);
    if (toText) {
      const to = moment(toText, 'DD/MM/YYYY', true);
      if (to.isValid() && to.isBefore(from, 'day')) {
        return 'Pickup Date To cannot be earlier than Pickup Date From.';
      }
    }

    return null;
  }


  private buildSearchCriteria(): SearchCriteria {
    return {
      UserID:this._generalService.getUserID(),
      ShowAllLocation:null,
      SearchCustomerGroup: this.SearchCustomerGroup?.value || "",
      SearchCustomer: this.SearchCustomer?.value || "",
      SearchBranch: this.SearchBranch?.value || "",
      SearchKAM: this.SearchKAM?.value || "",
      SearchBranchID: this.SearchBranchID,
      SearchKAMID: this.SearchKAMID,
      SearchCustomerPersonName: this.SearchCustomerPerson?.value || "",
      SearchDutyType: this.SearchDutyType?.value || "",
      SearchFeedbackDate: this.formatSearchDate(this.SearchFeedbackDate),
      SearchSlipReceipt: this.SearchSlipReceipt,
      SearchClosureType: this.SearchClosureType?.value || "",
      SearchDispatchLocation: this.SearchDispatchLocation?.value || "",
      SearchMOP: this.SearchMOP?.value || "",
      SearchSupplierType: this.SearchSupplierType?.value || "",
      SearchSupplier: this.SearchSupplier?.value || "",
      SearchFromDate: this.formatSearchDate(this.SearchFromDate),
      SearchToDate: this.formatSearchDate(this.SearchToDate, true),
      SearchSalesPersonName: this.SearchSalesPerson?.value || "",
      SearchCarSent: this.SearchCarSend?.value || "",
      SearchCarBook: this.SearchCarBooked?.value || "",
      SearchCustomerType: this.SearchCustomerType?.value || "",
      SearchCustomerLocationName: this.SearchCustomerLocationName?.value || "",
      SearchBookingStatus: this.SearchBookingStatus?.value || "",
      SearchImportance : this.SearchImportance?.value || "",
      SearchDSVerification: this.SearchDSVerification?.value,
      SearchGoodForBill: this.SearchGoodForBill?.value,
      SearchBillStatus: this.SearchBillStatus?.value,
      SearchDri: this.SearchDri?.value || "",
      SearchCarNo: this.SearchCarNo?.value || "",
      SearchSupplierO: this.SearchSupplierO?.value || "",
      SearchRes: this.SearchRes || "",
      SearchDuty: this.SearchDuty || "",
      SearchGuestName: this.SearchGuestName?.value || "",
      // SearchGuestEmail: this.SearchGuestEmail || "",
      SearchGuestMobile: this.SearchGuestMobile || "",
      SearchCity: this.SearchCity?.value || "",
      SearchCancellationDateFrom: this.formatSearchDate(this.SearchCancellationDateFrom),
      SearchCancellationDateTo: this.formatSearchDate(this.SearchCancellationDateTo),
      SearchBookingDateFrom: this.formatSearchDate(this.SearchBookingDateFrom),
      SearchBookingDate: this.formatSearchDate(this.SearchBookingDate),
      SearchChangeMOPCase: this.SearchChangeMOPCase,
      SearchLocationGroup: this.SearchLocationGroup?.value || "null",
      SearchBillFromDate: this.SearchBillDateFrom !== "" ? moment(this.SearchBillDateFrom).format('MMM DD yyyy') : "",
      SearchBillToDate: this.SearchBillToDate !== "" ? moment(this.SearchBillToDate).format('MMM DD yyyy') : "",
    };
  }

  SortingData(coloumName:any) 
  {   
    if (this.sortingData == 1) 
    {
      this.sortingData = 0;
      this.sortType = "Ascending"
    }
    else 
    {
      this.sortingData = 1;
      this.sortType = "Descending";
    }
    const searchCriteria = this.buildSearchCriteria();
    this.EcosbcpBookingAndAllotmentMISService.getTableDataSort(searchCriteria,this.PageNumber,coloumName.active,this.sortType).subscribe
    (
      data =>   
      {
        const rows = this.applyCustomerSpecificFieldColumns(Array.isArray(data) ? data : []);
        this.dataSource = rows;
        this.updateColumnWidths(rows);
      },
      (error: HttpErrorResponse) => { 
        this.dataSource = [];
        this.columnWidths = {};
        this.applyCustomerSpecificFieldColumns([]);
        this.showNotification('snackbar-danger', this.readErrorMessage(error), 'bottom', 'center');
      }
    );
  }

  //---------- Customer Group ----------
  InitCustomerGroup()
  {
    this.EcosbcpBookingAndAllotmentMISService.GetCustomerGroupByKAMForDutyRegister(this.IsKAMRole).subscribe(
    data=>
    {
      this.CustomerGroupList = data;
      console.log("CustomerGroupList: ", this.CustomerGroupList);
      this.filteredCustomerGroupOptions = this.SearchCustomerGroup.valueChanges.pipe(
      startWith(""),
      map(value => this._filterCustomerGroup(value || ''))
      ); 
    });
  }
  private _filterCustomerGroup(value: string): any {
    const filterValue = value.toLowerCase();
    if (!value || value.length < 0)
     {
        return [];   
      }
    return this.CustomerGroupList.filter(
      data => 
      {
        return data.customerGroup.toLowerCase().includes(filterValue);
      });
  }

  OnCustomerGroupSelected(selectedName: string) {
    const selectedSL = this.CustomerGroupList.find(
      data => data.customerGroup === selectedName
    );
  
    if (selectedSL) {
      this.getCustomerGroupID(selectedSL.customerGroupID);
    }
  }

  getCustomerGroupID(customerGroupID: any) {
    //this.InitCustomer(customerGroupID);
  }

  //---------- Customer ----------
  InitCustomer()
  {
    this.EcosbcpBookingAndAllotmentMISService.GetCustomerByKAMForDutyRegister(this.IsKAMRole).subscribe(
    data=>
    {
      this.CustomerList = data;
      console.log("CustomerList: ", this.CustomerList);
      this.filteredCustomerOptions =this.SearchCustomer.valueChanges.pipe(
      startWith(""),
      map(value => this._filterCustomer(value || ''))
      ); 
    });
  }
  private _filterCustomer(value: string): any {
    const filterValue = value.toLowerCase();
    if (!value || value.length < 0)
     {
        return [];   
      }
    return this.CustomerList.filter(
      data => 
      {
        return data.customerName.toLowerCase().includes(filterValue);
      });
  }

  clearCustomerGroup(event: KeyboardEvent) {
  if (this.SearchCustomerGroup.value) {

    event.preventDefault();

    this.SearchCustomerGroup.setValue('');
    this.SearchCustomer.setValue('');
  }
}

  //----------Branch----------
  InitBranch()
  {
    this._generalService.GetOrganizationalBranch().subscribe(
    data=>
    {
      this.BranchList = data;
      this.filteredBranchOptions =this.SearchBranch.valueChanges.pipe(
      startWith(""),
      map(value => this._filterBranch(value || ''))
      ); 
    });
  }
  private _filterBranch(value: string): any {
    const filterValue = value.toLowerCase();
    if (!value || value.length < 0)
     {
        return [];   
      }
    return this.BranchList.filter(
      data => 
      {
        return data.organizationalEntityName.toLowerCase().indexOf(filterValue)===0;
      });
  }

  OnBranchSelected(selectedName: string) {
    const selectedSL = this.BranchList.find(
      data => data.organizationalEntityName === selectedName
    );
  
    if (selectedSL) {
      this.getBranchID(selectedSL.organizationalEntityID);
    }
  }

  getBranchID(BranchID: any) {
    this.SearchBranchID = BranchID;

  }

  //----------KAM----------
  InitKAM()
  {
    this._generalService.GetEmployee().subscribe(
    data=>
    {
      this.KAMList = data;
      this.filteredKAMOptions =this.SearchKAM.valueChanges.pipe(
      startWith(""),
      map(value => this._filterKAM(value || ''))
      ); 
    });
  }
  private _filterKAM(value: string): any {
    const filterValue = value.toLowerCase();
    if (!value || value.length < 0)
     {
        return [];   
      }
    return this.KAMList.filter(
      data => 
      {
        return data.firstName.toLowerCase().indexOf(filterValue)===0 || data.lastName.toLowerCase().indexOf(filterValue)===0;
      });
  }

  OnKAMSelected(selectedName: string) {
    const selectedSL = this.KAMList.find(
      data => data.firstName + ' ' + data.lastName === selectedName
    );
  
    if (selectedSL) {
      this.getKAMID(selectedSL.employeeID);
    }
  }

  getKAMID(KAMID: any) {
    this.SearchKAMID = KAMID;

  }

  //---------- Client Name ----------
  InitCustomerPerson()
  {
    this._generalService.getCustomerPersonDetails().subscribe(
    data=>
    {
      this.CustomerPersonList = data;
      this.filteredCustomerPersonOptions =this.SearchCustomerPerson.valueChanges.pipe(
      startWith(""),
      map(value => this._filterCustomerPerson(value || ''))
      ); 
    });
  }
  private _filterCustomerPerson(value: string): any {
    const filterValue = value.toLowerCase();
    if (!value || value.length < 0)
     {
        return [];   
      }
    return this.CustomerPersonList.filter(
      data => 
      {
        return data.customerPersonName.toLowerCase().indexOf(filterValue)===0;
      });
  }

  //---------- Duty Type ----------
  InitPackageType()
  {
    this._generalService.GetPackgeType().subscribe(
    data=>
    {
      this.PackageTypeList=data;  
      this.filteredPackageTypeOptions = this.SearchDutyType.valueChanges.pipe(
      startWith(""),
      map(value => this._filterPackgeType(value || ''))
      ); 
    });
  }
  private _filterPackgeType(value: string): any {
  const filterValue = value.toLowerCase();
  if (!value || value.length < 0)
     {
        return [];   
      }
    return this.PackageTypeList.filter(
    data => 
    {
      return data.packageType.toLowerCase().indexOf(filterValue)===0;
    });
  }

  //---------- Mode Of Payment ----------
  InitPaymentMode()
  {
    this._generalService.GetModeOfPayment().subscribe(
    data=>
    {
      this.PaymentModeList=data;
      this.filteredPaymentModeOptions = this.SearchMOP.valueChanges.pipe(
      startWith(""),
      map(value => this._filterPaymentMode(value || ''))
      ); 
    });
  }
  private _filterPaymentMode(value: string): any {
  const filterValue = value.toLowerCase();
    return this.PaymentModeList?.filter(
    data => 
    {
      return data.modeOfPayment.toLowerCase().indexOf(filterValue)===0;
    });
  }

  //---------- Dispatch Location ----------
  InitDispatchLocation()
  {
    this.EcosbcpBookingAndAllotmentMISService.GetLocationDropDownForDutyRegister(this.IsKAMRole).subscribe(
    data=>
    {
      this.DispatchLocationList=data;
      console.log("DispatchLocationList: ", this.DispatchLocationList);
      this.filteredDispatchLocationOptions = this.SearchDispatchLocation.valueChanges.pipe(
      startWith(""),
      map(value => this._filterOrganizationalsEntity(value || ''))
      ); 
    });
  }
  private _filterOrganizationalsEntity(value: string): any {
  const filterValue = value.toLowerCase();
  if (!value || value.length < 0)
     {
        return [];   
      }
    return this.DispatchLocationList.filter(
    data => 
    {
      return data.organizationalEntityName.toLowerCase().includes(filterValue);
    });
  }

  //---------- Customer Location ----------
  InitCustomerLocation()
  {
    this._generalService.GetLocationHub().subscribe(
    data=>
    {
      this.CustomerLocationList=data;
      this.filteredCustomerLocationOptions = this.SearchCustomerLocationName.valueChanges.pipe(
      startWith(""),
      map(value => this._filterCustomerLocation(value || ''))
      ); 
    });
  }
  private _filterCustomerLocation(value: string): any {
  const filterValue = value.toLowerCase();
  if (!value || value.length < 0)
     {
        return [];   
      }
    return this.CustomerLocationList.filter(
    data => 
    {
      return data.organizationalEntityName.toLowerCase().indexOf(filterValue)===0;
    });
  }

  //---------- Supplier Type ----------
  InitSupplierType()
  {
    this._generalService.GetSupplierType().subscribe(
    data=>
    {
      this.SupplierTypeList=data;
      this.filteredSupplierTypeOptions = this.SearchSupplierType.valueChanges.pipe(
      startWith(""),
      map(value => this._filterSupplierType(value || ''))
      );
    });
  }
  private _filterSupplierType(value: string): any {
  const filterValue = value.toLowerCase();
    return this.SupplierTypeList.filter(
    data =>
    {
      return data.supplierType.toLowerCase().indexOf(filterValue)===0;
    });
  }

  //---------- Supplier Type ----------
  InitSupplier() 
  {
    this._generalService.getSupplier().subscribe(
    data => {
      this.SupplierList = normalizeSupplierDropDownList(data);
      this.filteredSupplierOptions = this.SearchSupplier.valueChanges.pipe(
      startWith(""),
      map(value => this._filterSupplier(value || ''))
      );
    });
  }
  private _filterSupplier(value: string): any {
    const filterValue = value.toLowerCase();
      if (!value || value.length < 0)
     {
        return [];   
      }
      return this.SupplierList.filter(
      data => 
      {
        return data.supplierName.toLowerCase().indexOf(filterValue) === 0;
      });
  }

  //---------- Car Send ----------
  InitCarSend()
  {
    this._generalService.GetVehicle().subscribe(
    data=>
    {
      this.CarSendList = data;
      this.filteredCarSendOptions = this.SearchCarSend.valueChanges.pipe(
      startWith(""),
      map(value => this._filterCarSend(value || ''))
      ); 
    });
  }
  private _filterCarSend(value: string): any {
  const filterValue = value.toLowerCase();
  if (!value || value.length < 0)
     {

        return [];   
      }
    return this.CarSendList.filter(
    data => 
    {
      return data.vehicle.toLowerCase().indexOf(filterValue)===0;
    });
  }

  //---------- Car Booked ----------
  InitCarBooked()
  {
    this._generalService.GetVehicle().subscribe(
    data=>
    {
      this.CarBookedList = data;
      this.filteredCarBookedOptions = this.SearchCarBooked.valueChanges.pipe(
      startWith(""),
      map(value => this._filterCarBooked(value || ''))
      ); 
    });
  }
  private _filterCarBooked(value: string): any {
  const filterValue = value.toLowerCase();
  if (!value || value.length < 0)
     {
        return [];   
      }
    return this.CarBookedList.filter(
    data => 
    {
      return data.vehicle.toLowerCase().indexOf(filterValue)===0;
    });
  }

  //---------- Driver ----------
  InitDriver()
  {
    this._generalService.GetDriver().subscribe(
    data=>
    {
      this.DriverList=data;
      this.filteredDriverOptions = this.SearchDri.valueChanges.pipe(
      startWith(""),
      map(value => this._filterDriver(value || ''))
      ) 
    });;
  }
  private _filterDriver(value: string): any {
  const filterValue = value.toLowerCase();
  if (!value || value.length < 0)
     {
        return [];   
      }
    return this.DriverList.filter(
    data => 
    {
      return data.driverName.toLowerCase().indexOf(filterValue)===0;
    });
  }

  //---------- Car No ----------
  InitCarNo()
  {
    this._generalService.GetRegistrationNumber().subscribe(
    data=>
    {
      this.CarNoList=data;
      this.filteredCarNoOptions = this.SearchCarNo.valueChanges.pipe(
      startWith(""),
      map(value => this._filterCarNo(value || ''))
      ); 
    });
  }
  private _filterCarNo(value: string): any {
  const filterValue = value.toLowerCase();
  if (!value || value.length < 0)
     {
        return [];   
      }
    return this.CarNoList.filter(
    data => 
    {
      return data.vehicle.toLowerCase().indexOf(filterValue)===0;
    });
  }

  //---------- Customer Type ----------
  InitCustomerType()
  {
    this._generalService.getCustomerType().subscribe(
    data=>
    {
      this.CustomerTypeList=data;
      this.filteredCustomerTypeOptions = this.SearchCustomerType.valueChanges.pipe(
      startWith(""),
      map(value => this._filterCustomerType(value || ''))
      ) 
    });;
  }
  private _filterCustomerType(value: string): any {
  const filterValue = value.toLowerCase();
    return this.CustomerTypeList?.filter(
    data => 
    {
      return data.customerType.toLowerCase().indexOf(filterValue)===0;
    });
  }

  //---------- Sales Person ----------
  InitSalesPerson()
  {
    this._generalService.GetSalesPerson().subscribe(
    data=>
    {
      this.SalesPersonList=data;
      this.filteredSalesPersonOptions = this.SearchSalesPerson.valueChanges.pipe(
      startWith(""),
      map(value => this._filterSalesPerson(value || ''))
      ) 
    });;
  }
  private _filterSalesPerson(value: string): any {
  const filterValue = value.toLowerCase();
  if (!value || value.length < 0)
     {
        return [];   
      }
    return this.SalesPersonList?.filter(
    data => 
    {
      return data.salesPerson.toLowerCase().indexOf(filterValue)===0;
    });
  }

  //---------- Guest Name ----------
  InitGuestName()
  {
    this._generalService.getCustomerPersonDetails().subscribe(
    data=>
    {
      this.GuestNameList = data;
      this.filteredGuestNameOptions =this.SearchGuestName.valueChanges.pipe(
      startWith(""),
      map(value => this._filterGuestName(value || ''))
      ); 
    });
  }
  private _filterGuestName(value: string): any {
    const filterValue = value.toLowerCase();
    if (!value || value.length < 0)
     {
        return [];   
      }
  
    return this.GuestNameList.filter(
      data => 
      {
        return data.customerPersonName.toLowerCase().indexOf(filterValue)===0;
      });
  }

  //---------- Cities ----------
  InitCities()
  {
    this._generalService.GetCitiessAll().subscribe(
    data=>
    {
      this.CityList = data;
      this.filteredCityOptions =this.SearchCity.valueChanges.pipe(
      startWith(""),
      map(value => this._filterCity(value || ''))
      ); 
    });
  }
  private _filterCity(value: string): any {
    const filterValue = value.toLowerCase();
    if (!value || value.length < 0)
     {
        return [];   
      }
    return this.CityList.filter(
      data => 
      {
        return data.geoPointName.toLowerCase().indexOf(filterValue)===0;
      });
  }
 //---------- Location Group ---------
  InitLocationGroup()
  {
    this._generalService.GetLocationGroup().subscribe(
    data=>
    {
      this.LocationGroupList = data;
      this.filteredLocationGroupOptions =this.SearchLocationGroup.valueChanges.pipe(
      startWith(""),
      map(value => this._filterLocationGroup(value || ''))
      ); 
    });
  }
  private _filterLocationGroup(value: string): any {
    const filterValue = value.toLowerCase();
    if (!value || value.length < 0)
     {
        return [];   
      }
    return this.LocationGroupList.filter(
      data => 
      {
        return data.locationGroup.toLowerCase().indexOf(filterValue)===0;
      });
  }
  trackByFn(index: number, item: any) {
  return item.reservationID || index;
}

  getCellDisplayValue(row: EcosbcpBookingAndAllotmentMISRow, columnId: string): string {
    const field = this.columnFieldMap[columnId] || columnId;
    const value = row?.[field];
    if (value === undefined || value === null || value === '') {
      return 'N/A';
    }
    return String(value);
  }

  getColumnWidth(columnId: string): string {
    const width = this.columnWidths[columnId];
    return width ? `${width}px` : 'auto';
  }

  private updateColumnWidths(rows: EcosbcpBookingAndAllotmentMISRow[]) {
    const padding = 32;
    const minWidth = 72;
    const maxWidth = 420;
    const charPx = 7.2;
    const widths: Record<string, number> = {};

    for (const column of this.displayedColumns) {
      let maxLen = column.length;
      for (const row of rows) {
        maxLen = Math.max(maxLen, this.getCellDisplayValue(row, column).length);
      }
      widths[column] = Math.min(maxWidth, Math.max(minWidth, Math.ceil(maxLen * charPx + padding)));
    }

    this.columnWidths = widths;
  }

  trackCustomerSpecificFieldColumn(_index: number, col: { columnId: string; fieldName: string }): string {
    return col.columnId;
  }

  getCustomerSpecificFieldValue(row: any, fieldName: string): string {
    const value = row?.customerSpecificFieldMap?.[fieldName];
    const text = value !== undefined && value !== null ? String(value).trim() : '';
    if (!text || text === '--Select--') {
      return 'NA';
    }
    return text;
  }

  private applyCustomerSpecificFieldColumns(data: EcosbcpBookingAndAllotmentMISRow[]): EcosbcpBookingAndAllotmentMISRow[] {
    return Array.isArray(data) ? data : [];
  }

  private buildCustomerSpecificColumnId(fieldName: string, index: number): string {
    const slug = fieldName.replace(/[^a-zA-Z0-9]+/g, '_').replace(/^_|_$/g, '') || 'field';
    return `csf_${index}_${slug}`;
  }

  private parseCustomerSpecificFields(value: string | null | undefined): { fieldName: string; fieldValue: string }[] {
    const trimmed = (value || '').trim();
    if (!trimmed) {
      return [];
    }

    const parseCandidates = [
      trimmed,
      `[${trimmed}]`,
      trimmed.startsWith('[') ? trimmed : `[${trimmed.replace(/^\s*,\s*/, '')}]`
    ];

    for (const candidate of parseCandidates) {
      try {
        const parsed = JSON.parse(candidate);
        const list = Array.isArray(parsed) ? parsed : [parsed];
        const mapped = list
          .map(item => this.extractCustomerSpecificFieldPair(item))
          .filter(item => item.fieldName || item.fieldValue);

        if (mapped.length) {
          return mapped;
        }
      } catch {
        // try next parse strategy
      }
    }

    const results: { fieldName: string; fieldValue: string }[] = [];
    const fieldPattern = /"(?:FieldName|fieldName)"\s*:\s*"([^"]*)"[\s\S]*?"(?:FieldValue|fieldValue)"\s*:\s*"([^"]*)"/g;
    let match;

    while ((match = fieldPattern.exec(trimmed)) !== null) {
      results.push({ fieldName: match[1], fieldValue: match[2] });
    }

    return results;
  }

  private extractCustomerSpecificFieldPair(item: any): { fieldName: string; fieldValue: string } {
    return {
      fieldName: item?.FieldName ?? item?.fieldName ?? '',
      fieldValue: item?.FieldValue ?? item?.fieldValue ?? ''
    };
  }
}



