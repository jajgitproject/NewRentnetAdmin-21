// @ts-nocheck
import { Component, ElementRef, EventEmitter, Input, OnDestroy, OnInit, Output, ViewChild } from '@angular/core';
import { ReservationService } from './reservation.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { MatDialog, MatDialogConfig, MatDialogRef } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { ModelForReservation, Reservation, ReservationStatusLog, SameReservationModel } from './reservation.model';
import { DataSource } from '@angular/cdk/collections';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BehaviorSubject, fromEvent, merge, Observable, of, Subject, Subscription, throwError } from 'rxjs';
import { catchError, debounceTime, distinctUntilChanged, map, startWith, switchMap } from 'rxjs/operators';
import { DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatMenu, MatMenuTrigger } from '@angular/material/menu';
import { SelectionModel } from '@angular/cdk/collections';
import { GeneralService } from '../general/general.service';
import { MyUploadComponent } from '../myupload/myupload.component';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, ValidatorFn, Validators } from '@angular/forms';
import { FormDialogAddPassengersComponent } from '../addPassengers/dialogs/form-dialog/form-dialog.component';
import { ActivatedRoute, Router } from '@angular/router';
import { CustomerTypeDropDown } from '../customerType/customerTypeDropDown.model';
import { CustomerCustomerGroupDropDown } from '../customer/customerCustomerGroupDropDown.model';
import { CustomerPersonDropDown } from '../customerPerson/customerPersonDropDown.model';
import { CitiesDropDown } from '../organizationalEntity/citiesDropDown.model';
import { VehicleDropDown } from '../vehicle/vehicleDropDown.model';
import { PackageTypeDropDown } from '../packageType/packageTypeDropDown.model';
import { PackageDropDown } from '../package/packageDropDown.model';
import { GeoPointTypeDropDown } from '../geoPointType/geoPointTypeDropDown.model';
import { StatesDropDown } from '../organizationalEntity/stateDropDown.model';
import { VehicleVehicleCategoryDropDown } from '../vehicle/vehicleVehicleCategoryDropDown.model';
import { OrganizationalEntityDropDown, TransferedLocationDropDown } from '../organizationalEntityMessage/organizationalEntityDropDown.model';
import { ReservationSourceDropDown } from './reservationSourceDropDown.model';
import Swal from 'sweetalert2';
import { FormDialogCustomerShortComponent } from '../customerShort/dialogs/form-dialog/form-dialog.component';
import { FormDialogComponentCustomerPerson } from '../customerPerson/dialogs/form-dialog/form-dialog.component';

import { FormDialogComponent } from '../viewKAM/dialogs/form-dialog/form-dialog.component';
import { ViewKAM } from '../viewKAM/viewKAM.model';
import { GoogleAddressDropDown } from './googleAddressDropDown.model';
import { SavedAddressComponent } from './dialogs/saved-address/saved-address.component';
import { KamPickupAddressHistoryDialogComponent } from './dialogs/kam-pickup-address-history-dialog/kam-pickup-address-history-dialog.component';
import { SoftCappingBypassDialogComponent } from './dialogs/soft-capping-bypass-dialog/soft-capping-bypass-dialog.component';
import moment from 'moment';
import { formatDate } from '@angular/common';
import { ReservationCustomerDetails } from '../general/reservationCustomerDetailsDropDown.model';
import { CustomerReservationFields } from './customerReservationField.model';
import { ModeOfPaymentDropDown } from '../supplierContract/modeOfPaymentDropDown.model';
import { ReservationGroup } from '../reservationGroupDetails/reservationGroupDetails.model';
import { FormDialogRPComponent } from '../passengerDetails/dialogs/form-dialog/form-dialog.component';
import { PassengerDetailsService } from '../passengerDetails/passengerDetails.service';
import { PassengerDetails } from '../passengerDetails/passengerDetails.model';
import { FormDialogReservationStopDetailsComponent } from '../reservationStopDetails/dialogs/form-dialog/form-dialog.component';
import { StopDetailsShowComponent } from '../stopDetailsShow/stopDetailsShow.component';
import { CityBasedSpotsComponent } from '../CityBasedSpots/CityBasedSpots.component';
import { MatDatepickerInputEvent } from '@angular/material/datepicker';
import { ReservationGroupService } from '../reservationGroup/reservationGroup.service';
import { CustomerConfigurationInvoicing } from '../customerConfigurationInvoicing/customerConfigurationInvoicing.model';
import { CustomerSpecificDetails, CustomerSpecificDetailsData } from '../customerSpecificDetails/customerSpecificDetails.model';
import { NewFormService } from '../newForm/newForm.service';
import { SpecialInstructionDialogComponent } from '../specialInstruction/dialogs/special-instruction-dialog/special-instruction-dialog.component';
import { InternalNoteDialogComponent } from '../internalNoteDetails/dialogs/internal-note-dialog/internal-note-dialog.component';
import { FormDialogSRDComponent } from '../settledRateDetails/dialogs/form-dialog/form-dialog.component';
import { SettledRateDetails } from '../settledRateDetails/settledRateDetails.model';
import { SettledRateDetailsService } from '../settledRateDetails/settledRateDetails.service';
import { SpecialInstructionDetailsService } from '../specialInstructionDetails/specialInstructionDetails.service';
import { SpecialInstructionDetails } from '../specialInstructionDetails/specialInstructionDetails.model';
import { InternalNoteDetailsService } from '../internalNoteDetails/internalNoteDetails.service';
import { InternalNoteDetails } from '../internalNoteDetails/internalNoteDetails.model';
import { EmailInfoComponent } from '../EmailInfo/EmailInfo.component';
import { ReservationGroupDetailsService } from '../reservationGroupDetails/reservationGroupDetails.service';
import { DatePipe } from '@angular/common';
@Component({
  standalone: false,
  selector: 'app-reservation',
  templateUrl: './reservation.component.html',
  styleUrls: ['./reservation.component.sass'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})
export class ReservationComponent implements OnInit, OnDestroy {
  @Input() ReservationID:any;
  @Input() action:any;
  @Input() fromForm:any;
  @Input() status:any;
  @Input() allotmentStatus:any = '';
  @Input() allotmentType:any = '';
  @Input() IsKAMRole:boolean;
  @Input() LocationOutDate:string | null = null;
  @Input() testBookingMode = false;
  @Input() testBookingBusy = false;
  @Input() testBookingCanSave = false;
  @Output() testBookingSave = new EventEmitter<void>();
  @Output() testBookingSaved = new EventEmitter<any>();
  @Output() testBookingClearImei = new EventEmitter<void>();
  @Output() testBookingClear = new EventEmitter<void>();
  /** KAM pickup correction dialog: show only pickup address controls and save via edit API. */
  @Input() addressCorrectionMode = false;
  @Input() useEmbeddedReservationContext = false;
  @Input() hideAddressCorrectionSummaryPanel = false;
  @Input() embeddedReservationGroupID: any;
  @Input() embeddedCustomerGroupID: any;
  @Input() embeddedCustomerID: any;
  @Input() embeddedCustomerName: any;
  @Input() embeddedCustomerGroup: any;
  @Output() addressCorrectionReady = new EventEmitter<void>();
  @Output() addressCorrectionSaved = new EventEmitter<void>();
  advanceTableFormEdit: FormGroup;
  advanceTable:Reservation;
  dataForReservationList:ModelForReservation | null;
  advanceTableRSL:ReservationStatusLog;
  advanceTableRG:ReservationGroup
  reservationDataSource:Reservation[] | null;
  customerDetailData:any;
  selectedCustomerCategory = '';
  isBookerAllowedToBeCreatedFromReservation = false;
  /** Wide layout for New Passenger / Create new Booker (matches legacy popup). */
  private readonly customerPersonQuickAddDialog = {
    panelClass: 'role-form-wide-dialog',
    width: '1200px',
    maxWidth: '98vw',
  };
  public GoogleAddressList?: GoogleAddressDropDown[] = [];
  public DropOffGoogleAddressList?: GoogleAddressDropDown[] = [];
  public CustomerTypeList?: CustomerTypeDropDown[] = [];
  public CustomerCustomerGroupList?: CustomerCustomerGroupDropDown[] = [];
  public BookerList?: CustomerPersonDropDown[] = [];
  public PassengerList?: CustomerPersonDropDown[] = [];
  public CityList?: CitiesDropDown[] = [];
  public VehicleList?:VehicleVehicleCategoryDropDown[]=[];
  public PackageTypeList?:PackageTypeDropDown[]=[];
  public PackageList?:PackageDropDown[]=[];
  public PickupSpotTypeList?:GeoPointTypeDropDown[]=[];
  public PickupSpotList?:StatesDropDown[]=[];
  public ServiceLocationList?:OrganizationalEntityDropDown[]=[];
  public ServiceLocationData?:TransferedLocationDropDown;
  public DropOffSpotTypeList?:GeoPointTypeDropDown[]=[];
  public DropOffSpotList?:StatesDropDown[]=[];
  public ReservationSourceList?:ReservationSourceDropDown[]=[];
  public DropOffCityList?: CitiesDropDown[] = [];
  public CustomerPassengerAndBookerList?: ReservationCustomerDetails[] = [];
  advanceTablePassenger: PassengerDetails | null;
  @Output() newDataAddedEvent = new EventEmitter<boolean>();
@Input() newDataAddedEvents = new EventEmitter<boolean>();
  filteredCustomerTypeOptions: Observable<CustomerTypeDropDown[]>;
  searchCustomerType: FormControl = new FormControl();

  filteredCustomerCustomerGroupOptions: Observable<CustomerCustomerGroupDropDown[]>;
  searchCustomerCustomerGroup: FormControl = new FormControl();

  filteredBookerOptions: Observable<CustomerPersonDropDown[]>;
  searchBooker: FormControl = new FormControl();

  // Seed with an already-emitting observable so the async pipe never
  // transitions from null -> [] inside the first change-detection pass
  // (that transition triggers NG0100 on the passenger *ngFor).
  filteredPassengerOptions: Observable<CustomerPersonDropDown[]> = of([]);
  searchPassenger: FormControl = new FormControl();
showHideSpecialInst:boolean = false;
  showHideInternalNote:boolean = false;
   showHidesettledRates:boolean = false;
  buttonDisabled: boolean = false;
  filteredCityOptions: Observable<CitiesDropDown[]>;
  searchCity: FormControl = new FormControl();

  filteredDropOffCityOptions: Observable<CitiesDropDown[]>;
  searchDropOffCity: FormControl = new FormControl();

  filteredVehicleOptions: Observable<VehicleVehicleCategoryDropDown[]>;
  searchVehicle: FormControl = new FormControl();

  filteredPackageTypeOptions: Observable<PackageTypeDropDown[]>;
  searchPackageType: FormControl = new FormControl();

  filteredPackageOptions: Observable<PackageDropDown[]>;
  searchPackage: FormControl = new FormControl();

  filteredPSTOptions: Observable<GeoPointTypeDropDown[]>;
  searchPickupST: FormControl = new FormControl();

  filteredPSOptions: Observable<GeoPointTypeDropDown[]>;
  searchPickupSpot: FormControl = new FormControl();

  filteredServiceLocationOptions: Observable<OrganizationalEntityDropDown[]>;
  searchServiceLocation: FormControl = new FormControl();

  filteredDSTOptions: Observable<GeoPointTypeDropDown[]>;
  searchDropOffST: FormControl = new FormControl();

  filteredDSOptions: Observable<GeoPointTypeDropDown[]>;
  searchDropOffSpot: FormControl = new FormControl();

  filteredReservationSourceOptions: Observable<ReservationSourceDropDown[]>;
  searchReservationSource: FormControl = new FormControl();

  filteredGoogleAddressOptions: Observable<GoogleAddressDropDown[]>;
  isGSTMandatoryWithReservation:boolean | null;
  public ConfigurationInvoicingList?:CustomerConfigurationInvoicing[]=[];
   filteredConfigurationInvoicingOptions: Observable<CustomerConfigurationInvoicing[]>;
   customerConfigurationInvoicingID: any;
    isLoadingdata: boolean = false;

  filteredDropOffGoogleAddressOptions: Observable<GoogleAddressDropDown[]>;
advanceTableIN: InternalNoteDetails | null;
  formattedAddress = '';
  options = {
    componentRestrictions: {
      country: ['IN']
    }
  }
  isTNCSelected:boolean = false;
  ifBlock=true;
  ifBlockService=true;
  dropOffifBlock=true;
  customerTypeID: any;
  customerID: any;
  customerGroupID: any;
  passengerID: any;
  bookerID: any;
  cityID: any;
  vehicleID: any;
  packageTypeID: any;
  packageID: any;
  viewKAMService: any;
  dataSource: ViewKAM[] | null;
  SearchViewKAMName: string = '';
  SearchActivationStatus : boolean=true;
  PageNumber: number = 0;
  indeterminate = false;
  priorityValues: number[] = [];
  labelPosition: 'before' | 'before' = 'before';
  advanceTableForm = this.fb.group({
      reservationID: [''],
      reservationGroupID:[''],
      customerTypeID: [''],
      customerType: [''],
      customerID: [''],
      customer: [''],
      customerCustomerGroup:[''],
      customerGroupID: [''],
      primaryBookerID: [''],
      booker: [''],
      primaryPassengerID: [''],
      passenger: [''],
      vehicleCategoryID: [''],
      vehicleID: [''],
      vehicle: [''],
      packageTypeID: [''],
      packageType: [''],
      packageID: [''],
      package: [''],
      pickupDate: [''],
      pickupTime: [''],
      pickupCityID: [''],
      pickupCity: [''],
      pickupSpotTypeID: [''],
      pickupSpotType: [''],
      pickupSpotID: [''],
      pickupSpot: [''],
      pickupAddress: ['',[]],
      pickupAddressDetails: [''],
      pickupPriorityOrder:[1],
      locationOutDate: [''],
      locationOutTime: [''],
      serviceLocationID: [''],
      serviceLocation: [''],
      serviceLocationBasedOnCity:[''],
     // transferedLocationID:[''],
      dropOffDate: [''],
      dropOffTime: [''],
      etrDate: [''],
      etrTime: [''],
      dropOffPriorityOrder:[2],
      dropOffCityID: [''],
      dropOffCity: [''],
      dropOffSpotTypeID: [''],
      dropOffSpotType: [''],
      dropOffSpotID: [''],
      dropOffSpot: [''],
      dropOffAddress: ['',[]],
      dropOffAddressDetails: [''],
      ticketNumber: ['',[Validators.required,Validators.pattern(/^[0-9]{12,15}$/)]],
      attachment: [''],
      emailLink: [''],
      reservationSourceID: [''],
      reservationSource: ['Email'],
      reservationSourceDetail: ['Email'],
      referenceNumber: [''],
      reservationStatus: ['Confirmed'],
      ecoCompanyID:[''],
      reservationStatusDetails: [''],
      reservationStatusText: [''],
      googleAddresses:[''],
      googleAdressesDropOff:[''],
      projectCode: [''],
      customerReservationFieldID:[''],
      fieldName:[''],
      modeOfPayment:[''],
      modeOfPaymentID:[''],
      pickupAddressLatitude:[''],
      pickupAddressLongitude:[''],
      pickupAddressLatLong:[''],
      dropOffAddressLatitude:[''],
      dropOffAddressLongitude:[''],
      dropOffAddressLatLong:[''],
      gSTForBilling:[''],
      customerConfigurationInvoicingID:[],
      isTimeNotConfirmed:[''],
      isAddressCorrectionRequiredByKAM:[false],
      tripTo:[''],
      tripType:[''],
      doesThisReservationContainSecurityGuard:[false],
      securityGuardDetails:['', Validators.maxLength(500)],
      securityGuardID: [null],
      securityGuard: [''],
      securityGuardEmail: [''],
      securityGuardMobile: [''],
      securityGuardInfoNotReceived: [false],
      securityGuardPickupCityID: [null],
      securityGuardPickupCity: [''],
      securityGuardPickupDate: [null],
      securityGuardPickupTime: [null],
      securityGuardPickupAddress: [''],
      securityGuardPickupAddressLatLong: [''],
      securityGuardPickupAddressDetails: [''],
      securityGuardPickupStopOrderPriority: [null],
      securityGuardPickupInfoNotReceived: [false],
      securityGuardPickupIsTimeNotConfirmed: [false],
      securityGuardDropOffDate: [null],
      securityGuardDropOffTime: [null],
      securityGuardDropOffCityID: [null],
      securityGuardDropOffCity: [''],
      securityGuardDropOffAddress: [''],
      securityGuardDropOffAddressLatLong: [''],
      securityGuardDropOffAddressDetails: [''],
      securityGuardDropOffStopOrderPriority: [null],
      securityGuardDropOffInfoNotReceived: [false],
      securityGuardDropOffIsTimeNotConfirmed: [false],
  })

  googlePlacesForm = this.fb.group({
    geoPointID: [''],
    geoLocation: [''],
    latitude:[''],
    longitude:[''],
    geoSearchString: [''],
    geoPointName: [''],
    googlePlacesID:[''],
    activationStatus:['']
  })

  pickupSpotTypeID: any;
  pickupSpotID: any;
  vehicleCategoryID: any;
  serviceLocationID: any;
  dropOffSpotTypeID: any;
  dropOffSpotID: any;
  reservationSourceID: any;
  dropOffCityID: any;
  reservationNo: any;
  customerGroup: any;
  pickupAddress: any;
  pickupCity: any;
  dropOffAddress: any;
  dropOffCity: any;
  dropOffcityID: number;
  googleAddressID: any;
  pickupGACity: any;
  dropOffGACity: any;
  contractID: any;
  passengerName: any;
  dropOffTime:any;
  arr1: any[]=[];
  arr2: any[]=[];
  arr: any[]=[];
  public CustomerExtraFieldList?:CustomerReservationFields[]=[];
  public PaymentModeList?:ModeOfPaymentDropDown[]=[];
  filteredPaymentModeOptions: Observable<ModeOfPaymentDropDown[]>;
  paymentModeID: any;
  reservationID: any;
  reservationGroupID: any;
  customer: any;
  customerType: any;
  primaryBookerID: any;
  primaryBooker: any;
  gender: any;
  importance: any;
  phone: any;
  customerDepartment: any;
  customerDesignation: any;
  customerForBooker: any;
  ecoCompanyID: any[];
  validators: any;
  noReservationMessage: boolean = false;
  hideLocationOutDateTime: boolean = false;
  packageType: string;
  hideSpotTypeANDPickupSpot:boolean = false;
  CustomerGroupID: any;
  eventsSubject: Subject<boolean> = new Subject<boolean>();
  pickupSpotType: any;
  dropOffSpotType: any;
  selectedCity: string;
  transferedLocation: any;
  transferedLocationID: any;

  FromToDate: string;
  ReasonMessageShow : boolean = false;
  Reason: any;
  customerName: any;
  ReservationAlertShow : boolean = false;
  ReservationAlert: any;
  CustomerAlertMessageShow : boolean = false;
  CustomerAlertMessage: any;
  SoldOutAlertShow: boolean = false;
  SoldOutAlertMessage: string = '';
  private lastSoldOutPopupKey: string = '';
  selectedPassengerData: any;
 
  CapMessageShow:boolean = false;
  CapMessage:string = "";
  pickupDate: any;
  bookingCount: any;
  cap: any;
  softCappingBypassPayload: {
    softCappingByPassReason: string;
    softCappingByPassDetails: string;
    softCappingByPassApproverID: number;
  } | null = null;
  dataSourceCSF:CustomerSpecificDetails[];
  dynamicForm: FormGroup;
  primaryPassengerID: string;
  
  advanceTableSRD: SettledRateDetails | null;
   advanceTableSI: SpecialInstructionDetails | null;
  ReservationStatus: string;
  locationOutIntervalInMinutes: number;
  IsAlloted:boolean = false;
canCreateReservation: boolean;
  /** Saved drop-off from API on edit; keep until user changes pickup/package. */
  private persistedDropOffFromServer: {
    dropOffDate: any;
    dropOffTime: any;
    etrDate?: any;
    etrTime?: any;
  } | null = null;
  private dropOffAutoCalcAllowed = true;
  constructor(
    public httpClient: HttpClient,
    private dialog: MatDialog,
    public newFormService: NewFormService,
    public route:ActivatedRoute,
    public reservationService: ReservationService,
    private snackBar: MatSnackBar,
    private fb: FormBuilder,
    public router:Router,
    public dialogRef: MatDialogRef<ReservationComponent>, 
    public passengerDetailsService: PassengerDetailsService,
    public rervationGroupService: ReservationGroupService,
    public _generalService: GeneralService,
     private specialInstructionDetailsService: SpecialInstructionDetailsService,
       public internalNoteDetailsService: InternalNoteDetailsService,
       public reservationGroupDetailsService: ReservationGroupDetailsService,
  public settleRateService: SettledRateDetailsService,
   private datePipe: DatePipe) 
    {      
      this.priorityValues = Array.from({ length: 100 }, (_, i) => i + 1);    
    }
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  @ViewChild('filter', { static: true }) filter: ElementRef;
  @ViewChild(MatMenuTrigger)
  contextMenu: MatMenuTrigger;
  contextMenuPosition = { x: '0px', y: '0px' };
  isPickupCorrectionView(): boolean {
    return this.addressCorrectionMode && this.useEmbeddedReservationContext;
  }

  ngOnInit() { 
    this.LocationOutDate = this.LocationOutDate?.trim() ? this.LocationOutDate : null;
    this.applyStaticRequiredValidators();
    this.setupSecurityGuardFieldValidators();
    if (this.isPickupCorrectionView()) {
      this.buttonDisabled = false;
      this.initPickupCorrectionEmbedded();
      return;
    }
     this.canCreateReservation =
    localStorage.getItem('canCreateReservation') === 'true';
    this.rememberAuditReservationId();
    // Enhanced status checking - allow changes for new duplicated bookings
    if(this.status && this.status !== 'Changes allow' && !this.isEditingAllowed()) {
      this.buttonDisabled = true;
    } else {
      this.buttonDisabled = false;
    }
    if(this.fromForm !=='newForm')
    {
      this.route.queryParams.subscribe(paramsData =>{
        // this.ReservationID   = paramsData.reservationID;    
        // this.CustomerGroupID = paramsData.customerGroupID;
        // this.reservationGroupID = paramsData.reservationGroupID;
        const encryptedReservationID = paramsData.reservationID;
        const encryptedCustomerGroupID = paramsData.customerGroupID;
        const encryptedReservationGroupID = paramsData.reservationGroupID;
        const encryptedAction = paramsData.action; 
        const encryptedCustomerID = paramsData.customerID;
        const encryptedCustomerName = paramsData.customerName;
        const encryptedcustomerTypeID = paramsData.customerTypeID;
        const encryptedcustomerType = paramsData.customerType;
        const encryptedcustomerGroupID = paramsData.customerGroupID;
        const encryptedcustomerGroup = paramsData.customerGroup;
        const encryptedPrimaryPassengerID = paramsData.primaryPassengerID;
        const encryptedPassengerName = paramsData.PassengerName;
        
        this.customerID = this._generalService.decrypt(decodeURIComponent(encryptedCustomerID));
        this.customerName = this._generalService.decrypt(decodeURIComponent(encryptedCustomerName));
        console.log('Decrypted Customer Name:', this.customerName);
        this.customerTypeID = this._generalService.decrypt(decodeURIComponent(encryptedcustomerTypeID));
        this.customerType = this._generalService.decrypt(decodeURIComponent(encryptedcustomerType));
        this.advanceTableForm.patchValue({customerTypeID:this.customerTypeID});
        this.advanceTableForm.patchValue({customerType:this.customerType});

        this.customerGroupID = this._generalService.decrypt(decodeURIComponent(encryptedcustomerGroupID));
        this.customerGroup = this._generalService.decrypt(decodeURIComponent(encryptedcustomerGroup));

        this.advanceTableForm.patchValue({customerGroupID:this.customerGroupID});
        this.advanceTableForm.patchValue({customerCustomerGroup:this.customerName + '-' + this.customerGroup});
         const allotmentStatus = paramsData.allotmentStatus;
         this.allotmentStatus = this._generalService.decrypt(decodeURIComponent(allotmentStatus));
   

      if (encryptedReservationID) {
        this.ReservationID = this._generalService.decrypt(decodeURIComponent(encryptedReservationID));
        this.rememberAuditReservationId(this.ReservationID);
      }

      if (encryptedCustomerGroupID) {
        this.CustomerGroupID = this._generalService.decrypt(decodeURIComponent(encryptedCustomerGroupID));
      }

      if (encryptedReservationGroupID) {
        this.reservationGroupID = this._generalService.decrypt(decodeURIComponent(encryptedReservationGroupID));
      }

      if (encryptedPrimaryPassengerID) {
        this.primaryPassengerID = this._generalService.decrypt(decodeURIComponent(encryptedPrimaryPassengerID));
      }

      if (encryptedAction) {
        this.action = this._generalService.decrypt(decodeURIComponent(encryptedAction));
      }
      if (this.shouldUseEditPrefill()) {
        this.action = 'edit';
      }
        this.refreshReservationCustomerAlerts();
            });
          }   
          this.advanceTableForm.controls["customerType"].disable(); 
        this.advanceTableForm.controls["customerCustomerGroup"].disable();
        this.getReservationGSTData();
        this.InitReservationInvoiceGSTDetails( this.customerID);
        this.InitResrvationGSTForCityID(this.customerID,this.cityID);
        this.GetIsGSTMandatoryWithResrvation(this.customerGroupID);
        const passengerID = this.advanceTable?.primaryPassengerID;
        this.GetIntervalMin();
        //this.GetReservationCapping(this.customerGroupID,this.customerID,this.pickupDate,this.cityID,this.packageTypeID,this.vehicleCategoryID);

    if(this.action==='edit')
      {
        this.loadData();
        this.GetIsGSTMandatoryWithResrvation(this.customerGroupID);
        this.InitReservationInvoiceGSTDetails(this.customerID);
        this.getReservationGSTData();
        // this.InitCustomerType();
        this.InitCustomerAndPassenger();
        this.InitCustomerAndBooker();
        this.InitPaymentMode();
        this.InitDropOffGoogleAddress();
        this.InitGoogleAddress();
        // this.InitPackageType();
        this.InitServiceLocation();
        this.InitPickupSpotType();
        this.InitDropOffSpotType();
        // //this.InitCity();
        this.InitReservationSource();
        
        // Load additional details for edit mode
        this.internalNoteLoadData();
        this.settledRateLoadData();
        this.getInstrucationDetails();
        this.GetIntervalMin();
        // this.ViewKAM();
        // this.getReservationStatusLog();
        
        //this.passengerloadData();
        //this.savedAddress();

      }
      else{
     
  this.route.queryParams.subscribe(paramsData =>{
    //  const encryptedCustomerID = paramsData.customerID;
    //  this.customerID = this._generalService.decrypt(decodeURIComponent(encryptedCustomerID));
    //   const encryptedCustomerName = paramsData.customerName;
      
    //   if (encryptedCustomerID && encryptedCustomerName) {
        
    //       this.customerID= this._generalService.decrypt(decodeURIComponent(encryptedCustomerID));
    //       this.customer = this._generalService.decrypt(decodeURIComponent(encryptedCustomerName));
    //     }
    const encryptedReservationGroupID = paramsData.reservationGroupID;
    this.reservationGroupID = this._generalService.decrypt(decodeURIComponent(encryptedReservationGroupID));

    const encryptedReservationID = paramsData.reservationID;
    this.reservationID = this._generalService.decrypt(decodeURIComponent(encryptedReservationID));
    this.ReservationID = this.reservationID;
    this.rememberAuditReservationId(this.ReservationID);

    const encryptedTransferedLocationID = paramsData.transferedLocationID;
    this.transferedLocationID = this._generalService.decrypt(decodeURIComponent(encryptedTransferedLocationID));

    const encryptedTransferedLocation = paramsData.transferedLocation;
    this.transferedLocation = this._generalService.decrypt(decodeURIComponent(encryptedTransferedLocation));
    const allotmentStatus = paramsData.allotmentStatus;
    this.allotmentStatus = this._generalService.decrypt(decodeURIComponent(allotmentStatus));
    
    console.log(this.allotmentStatus )
    if(this.allotmentStatus === 'Alloted')
    {
   this.IsAlloted = true;
    }
    //this.reservationID=paramsData.reservationID;
    //this.reservationGroupID=paramsData.reservationGroupID;
    //this.transferedLocationID = paramsData.transferedLocationID;
    //this.transferedLocation = paramsData.transferedLocation;
    // this.customerID=paramsData.customerID;
    // this.customer=paramsData.customerName;
    // this.customerGroupID=paramsData.customerGroupID;
    // this.customerGroup=paramsData.customerGroup;
    // this.customerTypeID=paramsData.customerTypeID;
    // this.customerType=paramsData.customerType;
    // this.primaryBookerID=paramsData.primaryBookerID;
    // this.primaryBooker=paramsData.primaryBooker;
    // this.gender=paramsData.gender;
    // this.importance=paramsData.importance;
    // this.phone=paramsData.phone;
    // this.customerDepartment=paramsData.customerDepartment;
    // this.customerDesignation=paramsData.customerDesignation;
    // this.customerForBooker=paramsData.customerForBooker;
  });
  this.advanceTableForm.patchValue({reservationSourceID:20});
  this.advanceTableForm.patchValue({reservationSource:'Email'});
  this.getDataForReservation();
  if (this.shouldUseEditPrefill()) {
    this.action = 'edit';
    this.loadData();
  }
  
  this.advanceTableForm.patchValue({serviceLocationID:this.transferedLocationID});
  this.advanceTableForm.patchValue({transferedLocationID:this.transferedLocationID});
  this.advanceTableForm.patchValue({serviceLocation:this.transferedLocation});
  this.advanceTableForm.patchValue({reservationID:this.reservationID});
  this.advanceTableForm.patchValue({reservationGroupID:this.reservationGroupID});
  // this.advanceTableForm.patchValue({customerTypeID:this.customerTypeID});
  // this.advanceTableForm.patchValue({customerType:this.customerType});
  // this.advanceTableForm.patchValue({customerID:this.customerID});
  // this.advanceTableForm.patchValue({customerGroupID:this.customerGroupID});
  // this.advanceTableForm.patchValue({customerCustomerGroup:this.customer+'-'+this.customerGroup});
  // this.advanceTableForm.patchValue({primaryBookerID:this.primaryBookerID});
  // this.advanceTableForm.patchValue({booker:this.primaryBooker+'-'+this.gender+'-'+this.importance+'-'+this.phone+'-'+this.customerDepartment+'-'+this.customerDesignation+'-'+this.customerForBooker});
    this.InitCustomerType();
    this.InitCustomerCustomerGroup();
    this.InitGoogleAddress();
    this.InitDropOffGoogleAddress();
    this.InitPackageType();
    this.InitPickupSpotType();
    //this.GetServiceLocation();
    this.InitServiceLocationBasedOnCity();
    this.InitDropOffSpotType();
    this.InitPickupSpot();
    this.InitDropOffSpot();
    this.InitReservationSource();
    //this.InitCity();
    this.SubscribeUpdateService();
    this.internalNoteLoadData();
    this.settledRateLoadData();
    this.getInstrucationDetails();
    this.InitProjectCode();
    //this.getFieldValues();
    //this.passengerloadData();
    //this.GetReservationCapping();
    this.GetIsGSTMandatoryWithResrvation(this.customerGroupID);
    this.InitReservationInvoiceGSTDetails(this.customerID);
    this.GetIntervalMin();
  }
  
}

onTNCChange(checked: any)
{
  const pickupControl = this.advanceTableForm.get('pickupTime');
  if (checked === true) 
  {
    this.isTNCSelected = true;
    this.advanceTableForm.get('pickupTime')?.setValue(null);
    this.advanceTableForm.get('dropOffTime')?.setValue(null);
    pickupControl?.clearValidators();
    pickupControl?.disable();
    pickupControl?.updateValueAndValidity({ emitEvent: false });
  }
  else
  {
    pickupControl?.enable();
    this.isTNCSelected = false;
    pickupControl?.addValidators(Validators.required);
    pickupControl?.updateValueAndValidity({ emitEvent: false });
  }
}

  formControl = new FormControl('', 
  [
    Validators.required
    // Validators.email,
  ]);

  // InitPaymentMode(){
  //   this._generalService.GetModeOfPayment().subscribe(
  //     data=>
  //     {
  //       this.PaymentModeList=data;
  //       this.advanceTableForm.controls['modeOfPayment'].setValidators([Validators.required,this.MOPValidator(this.PaymentModeList)]);
  //       this.advanceTableForm.controls['modeOfPayment'].updateValueAndValidity();
  //       this.filteredPaymentModeOptions = this.advanceTableForm.controls['modeOfPayment'].valueChanges.pipe(
  //         startWith(""),
  //         map(value => this._filterPaymentMode(value || ''))
  //       ); 
  //     });
  // }

  InitPaymentMode() 
  {
    const customerID =
      this.advanceTableForm.getRawValue()?.customerID ||
      this.advanceTableForm.value?.customerID ||
      this.customerID ||
      (this.advanceTable && this.advanceTable.customerID);

    const mopRequest =
      customerID && this.contractID
        ? this._generalService.GetModeOfPaymentByCustomerAndContract(customerID, this.contractID)
        : this._generalService.GetModeOfPaymentByContract(this.contractID);

    mopRequest.subscribe(
      data => {
        this.PaymentModeList = data;
        const control = this.advanceTableForm.controls['modeOfPayment'];
        control.setValidators([Validators.required,this.MOPValidator(this.PaymentModeList)]);
        control.updateValueAndValidity();
        // Autocomplete filtering
        this.filteredPaymentModeOptions = control.valueChanges.pipe(
          startWith(""),
          map(value => this._filterPaymentMode(value || ''))
        );

        // 👉 IMPORTANT: Reset ID when user types or clears input
        control.valueChanges.subscribe(value => {
          const match = this.PaymentModeList.find(
            pm => pm.modeOfPayment.toLowerCase() === value?.toLowerCase()
          );

          if (!match) 
          {
            this.advanceTableForm.patchValue({ modeOfPaymentID: null },{ emitEvent: false });
          }
        });
      });
    }

  
  private _filterPaymentMode(value: string): any {
    const filterValue = value.toLowerCase();
    //  if (!value || value.length < 3)
    //  {
    //     return [];   
    //  }
      return this.PaymentModeList?.filter(
      customer => 
      {
        return customer.modeOfPayment.toLowerCase().includes(filterValue);
      }
    );
  }

  MOPValidator(PaymentModeList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value?.toLowerCase();
      if (!value || value.trim() === '') {
      return { modeOfPaymentInvalid: true };
    }
      const match = (PaymentModeList || []).some(group => String(group?.modeOfPayment ?? '').toLowerCase() === value);
      return match ? null : { modeOfPaymentInvalid: true };
    };
  }
  
  onPMSelected(selectedPMName: string) {
    const selectedPM = this.PaymentModeList.find(
      data => data.modeOfPayment === selectedPMName
    );
  
    if (selectedPM) {
      this.getPaymentModeID(selectedPM.modeOfPaymentID);
    }
  }

  getPaymentModeID(paymentModeID: any) {
    this.paymentModeID=paymentModeID;
    this.advanceTableForm.patchValue({modeOfPaymentID:this.paymentModeID});
  }

  CustomerSpecificFieldsloadData()
    {
      if (this.testBookingMode) {
        return;
      }
      const reservationID = this.getCurrentReservationID();
      if (!reservationID) { return; }
      this.newFormService.GetCustomerSpecificFields(reservationID).subscribe(
        (data:CustomerSpecificDetailsData)=>
        {
          this.dataSourceCSF = data.reservationDetailsList;
          this.arr = [];
          const fieldValues = this.dataSourceCSF[0]?.customerSpecificFieldList || [];
          // Prefill from saved JSON using the same field-name matching as save/validate.
          // Keep projectCode[] index-aligned with CustomerExtraFieldList / fieldName[].
          this.toArray<CustomerReservationFields>(this.CustomerExtraFieldList).forEach((field) => {
            const saved = fieldValues.find((item) =>
              String(item?.fieldName ?? '').trim().toLowerCase() ===
              String(field?.fieldName ?? '').trim().toLowerCase()
            );
            const value = saved?.fieldValue ?? '';
            this.setCustomerFieldValue(field.fieldName, value);
            this.arr.push(value);
          });
          this.advanceTableForm.patchValue({projectCode: this.arr});
        }
      );
    }

  InitProjectCode() {
    // `this.advanceTable` is undefined in new-reservation mode. Guard every
    // access so ngOnInit doesn't throw and abort the rest of the init chain
    // (which previously left contractID / customerID / customerGroupID unset
    // and produced a cascade of 400s to `.../undefined` URLs).
    const customerID = this.advanceTableForm.getRawValue()?.customerID
      || this.advanceTableForm.value.customerID
      || this.customerID
      || (this.advanceTable && this.advanceTable.customerID);

    if (!customerID) {
      // No customer selected yet; skip the lookup. It will be triggered later
      // when the user picks a customer (see getCustomerID / customer handlers).
      return;
    }

    this._generalService
      .GetCustomerRentNetFieldsBasedOnCustomerID(customerID)
      .subscribe((data) => {
        // Defer mutation to the next macrotask so the *ngIf/*ngFor over
        // CustomerExtraFieldList (line ~1207 in the template) is not
        // updated inside the same check / verify-check pass that first
        // read it, which is what produces NG0100 in dev mode.
        setTimeout(() => {
          const incomingFields = this.toArray<CustomerReservationFields>(data);
          if (this.testBookingMode && this.toArray(this.CustomerExtraFieldList).length > 0) {
            return;
          }
          const preservedValues: Record<string, unknown> = {};
          const previousDynamicKeys = [...this.arr2];
          previousDynamicKeys.forEach((key) => {
            if (this.advanceTableForm.contains(key)) {
              if (this.testBookingMode) {
                preservedValues[key] = this.advanceTableForm.controls[key].value;
              }
              this.advanceTableForm.removeControl(key);
            }
          });

          this.arr1 = [];
          this.arr2 = [];

          incomingFields.forEach((ele) => {
            this.arr1.push(ele.customerReservationFieldID);
            this.arr2.push(ele.fieldName);

            const isMandatory = ele.isMandatory ? [Validators.required] : [];
            const existingControl = this.advanceTableForm.controls[ele.fieldName];
            const preserved = preservedValues[ele.fieldName];
            if (existingControl) {
              existingControl.setValidators(isMandatory);
              if (preserved !== undefined && preserved !== null && preserved !== '') {
                existingControl.setValue(preserved, { emitEvent: false });
              }
              existingControl.updateValueAndValidity({ emitEvent: false });
            } else {
              this.advanceTableForm.addControl(
                ele.fieldName,
                new FormControl(preserved ?? '', isMandatory)
              );
            }
          });
          this.CustomerExtraFieldList = incomingFields;

          // Prefill saved CSF whenever a reservation is open — not only when
          // action === 'edit' (some entry paths omit action but still pass reservationID).
          if (this.getCurrentReservationID() && !this.testBookingMode) {
            this.CustomerSpecificFieldsloadData();
          }

          this.advanceTableForm.patchValue({
            customerReservationFieldID: this.arr1,
            fieldName: this.arr2,
          });
        }, 0);
      });
  }
  
  // InitProjectCode()
  // {
  //   this._generalService.GetCustomerRentNetFieldsBasedOnCustomerID(this.advanceTableForm.value.customerID).subscribe(
  //     data=>
  //     {
  //       this.CustomerExtraFieldList=data;
  //       this.CustomerExtraFieldList?.forEach((ele)=>
  //       {
  //         //this.validators = ele.isMandatory ? [Validators.required] : [];
  //         this.arr1.push(ele.customerReservationFieldID);
  //         this.arr2.push(ele.fieldName);
  //         this.advanceTableForm.patchValue({customerReservationFieldID:this.arr1});
  //         this.advanceTableForm.patchValue({fieldName:this.arr2});
  //       });
  //     }
  //   )
  // }
  
//   getFieldValues()
// {
//   this.arr.push(this.advanceTableForm.value.projectCode);
// }

getFieldValues() {
  this.arr = [];
  this.toArray<CustomerReservationFields>(this.CustomerExtraFieldList).forEach((field) => {
    this.arr.push(this.normalizeCustomerFieldValue(this.getCustomerFieldValue(field.fieldName)));
  });
}

/** Build the CSF payload used by PUT reservation/updateReservation (proven control-panel path). */
private buildCustomerSpecificFieldsPayload(reservationIDOverride?: number): {
  reservationID: number;
  customerReservationFieldID: number[];
  fieldName: string[];
  fieldValue: string[];
  customerSpecificFields: string;
} | null {
  const fields = this.toArray<CustomerReservationFields>(this.CustomerExtraFieldList);
  if (!fields.length) {
    return null;
  }

  const reservationID = Number(
    reservationIDOverride
      ?? this.getCurrentReservationID()
      ?? this.advanceTableForm?.getRawValue()?.reservationID
  );
  if (!reservationID || Number.isNaN(reservationID)) {
    return null;
  }

  const customerReservationFieldID: number[] = [];
  const fieldName: string[] = [];
  const fieldValue: string[] = [];

  fields.forEach((field) => {
    customerReservationFieldID.push(Number(field.customerReservationFieldID));
    fieldName.push(String(field.fieldName ?? ''));
    fieldValue.push(this.normalizeCustomerFieldValue(this.getCustomerFieldValue(field.fieldName)));
  });

  // PascalCase JSON matches what ReservationProc / GetCustomerSpecificFieldsData already store/read.
  const customerSpecificFields = JSON.stringify(
    customerReservationFieldID.map((id, index) => ({
      CustomerReservationFieldID: id,
      FieldName: fieldName[index],
      FieldValue: fieldValue[index],
    }))
  );

  return { reservationID, customerReservationFieldID, fieldName, fieldValue, customerSpecificFields };
}

private applyCustomerSpecificFieldsToForm(
  payload: {
    customerReservationFieldID: number[];
    fieldName: string[];
    fieldValue: string[];
  } | null
): void {
  if (!payload) {
    return;
  }
  this.arr = [...payload.fieldValue];
  this.arr1 = [...payload.customerReservationFieldID];
  this.arr2 = [...payload.fieldName];
  this.advanceTableForm.patchValue({
    projectCode: this.arr,
    customerReservationFieldID: this.arr1,
    fieldName: this.arr2,
  });
}

/** Merge CSF arrays + JSON onto the booking update body so API never receives null CSF. */
private buildReservationSaveBody(
  csfPayload: {
    reservationID: number;
    customerReservationFieldID: number[];
    fieldName: string[];
    fieldValue: string[];
    customerSpecificFields: string;
  } | null
): any {
  const body = { ...this.advanceTableForm.getRawValue() };

  // Keep TicketNumber as a trimmed string (never drop it from the edit payload).
  const ticketNumber = this.normalizeCustomerFieldValue(
    body.ticketNumber ?? this.advanceTableForm.get('ticketNumber')?.value
  );
  body.ticketNumber = ticketNumber;

  if (!csfPayload) {
    body.customerReservationFieldID = Array.isArray(body.customerReservationFieldID)
      ? body.customerReservationFieldID
      : [];
    body.fieldName = Array.isArray(body.fieldName) ? body.fieldName : [];
    body.projectCode = Array.isArray(body.projectCode) ? body.projectCode : [];
    body.fieldValue = Array.isArray(body.fieldValue) ? body.fieldValue : [];
    body.customerSpecificFields = body.customerSpecificFields || null;
    this.applySoftCappingBypassToSaveBody(body);
    this.applySecurityGuardConditionalClears(body);
    return body;
  }

  body.customerReservationFieldID = [...csfPayload.customerReservationFieldID];
  body.fieldName = [...csfPayload.fieldName];
  body.projectCode = [...csfPayload.fieldValue];
  body.fieldValue = [...csfPayload.fieldValue];
  body.customerSpecificFields = csfPayload.customerSpecificFields;
  if (!body.reservationID) {
    body.reservationID = csfPayload.reservationID;
  }
  this.applySoftCappingBypassToSaveBody(body);
  this.applySecurityGuardConditionalClears(body);
  return body;
}

private applySoftCappingBypassToSaveBody(body: Record<string, unknown>): void {
  if (this.softCappingBypassPayload) {
    body.softCappingByPassReason = this.softCappingBypassPayload.softCappingByPassReason;
    body.softCappingByPassDetails = this.softCappingBypassPayload.softCappingByPassDetails;
    body.softCappingByPassApproverID = this.softCappingBypassPayload.softCappingByPassApproverID;
    return;
  }
  body.softCappingByPassReason = null;
  body.softCappingByPassDetails = null;
  body.softCappingByPassApproverID = null;
}

private clearSecurityGuardSavePayload(body: Record<string, unknown>): void {
  body.doesThisReservationContainSecurityGuard = false;
  body.securityGuardDetails = null;
  body.securityGuardID = null;
  body.securityGuard = null;
  body.securityGuardEmail = null;
  body.securityGuardMobile = null;
  body.securityGuardInfoNotReceived = false;
  body.securityGuardPickupCityID = null;
  body.securityGuardPickupCity = null;
  body.securityGuardPickupDate = null;
  body.securityGuardPickupTime = null;
  body.securityGuardPickupDateString = null;
  body.securityGuardPickupTimeString = null;
  body.securityGuardPickupAddress = null;
  body.securityGuardPickupAddressDetails = null;
  body.securityGuardPickupAddressLatLong = null;
  body.securityGuardPickupStopOrderPriority = null;
  body.securityGuardPickupInfoNotReceived = false;
  body.securityGuardPickupIsTimeNotConfirmed = false;
  body.securityGuardDropOffCityID = null;
  body.securityGuardDropOffCity = null;
  body.securityGuardDropOffDate = null;
  body.securityGuardDropOffTime = null;
  body.securityGuardDropOffDateString = null;
  body.securityGuardDropOffTimeString = null;
  body.securityGuardDropOffAddress = null;
  body.securityGuardDropOffAddressDetails = null;
  body.securityGuardDropOffAddressLatLong = null;
  body.securityGuardDropOffStopOrderPriority = null;
  body.securityGuardDropOffInfoNotReceived = false;
  body.securityGuardDropOffIsTimeNotConfirmed = false;
}

private applySecurityGuardConditionalClears(body: Record<string, unknown>): void {
  if (!this.toReservationBool(body.doesThisReservationContainSecurityGuard)) {
    this.clearSecurityGuardSavePayload(body);
    return;
  }

  if (typeof body.securityGuardDetails === 'string') {
    const trimmed = body.securityGuardDetails.trim();
    body.securityGuardDetails = trimmed.length > 0 ? trimmed.slice(0, 500) : null;
  } else if (body.securityGuardDetails === '' || body.securityGuardDetails === undefined) {
    body.securityGuardDetails = null;
  }

  if (this.toReservationBool(body.securityGuardInfoNotReceived)) {
    body.securityGuardID = null;
    body.securityGuard = null;
    body.securityGuardEmail = null;
    body.securityGuardMobile = null;
  }

  if (this.toReservationBool(body.securityGuardPickupInfoNotReceived)) {
    body.securityGuardPickupCityID = null;
    body.securityGuardPickupCity = null;
    body.securityGuardPickupDate = null;
    body.securityGuardPickupTime = null;
    body.securityGuardPickupDateString = null;
    body.securityGuardPickupTimeString = null;
    body.securityGuardPickupAddress = null;
    body.securityGuardPickupAddressDetails = null;
    body.securityGuardPickupAddressLatLong = null;
    body.securityGuardPickupStopOrderPriority = null;
    body.securityGuardPickupIsTimeNotConfirmed = false;
  }

  if (this.toReservationBool(body.securityGuardDropOffInfoNotReceived)) {
    body.securityGuardDropOffCityID = null;
    body.securityGuardDropOffCity = null;
    body.securityGuardDropOffDate = null;
    body.securityGuardDropOffTime = null;
    body.securityGuardDropOffDateString = null;
    body.securityGuardDropOffTimeString = null;
    body.securityGuardDropOffAddress = null;
    body.securityGuardDropOffAddressDetails = null;
    body.securityGuardDropOffAddressLatLong = null;
    body.securityGuardDropOffStopOrderPriority = null;
    body.securityGuardDropOffIsTimeNotConfirmed = false;
  }
}

isSecurityGuardEnabled(): boolean {
  return this.toReservationBool(this.advanceTableForm?.get('doesThisReservationContainSecurityGuard')?.value);
}

private combinePassengerDateAndTime(datePart: unknown, timePart: unknown): Date | null {
  if (datePart == null || datePart === '') {
    return null;
  }
  const combined = new Date(datePart as string | number | Date);
  if (Number.isNaN(combined.getTime())) {
    return null;
  }
  if (timePart != null && timePart !== '') {
    const time = new Date(timePart as string | number | Date);
    if (!Number.isNaN(time.getTime())) {
      combined.setHours(time.getHours(), time.getMinutes(), time.getSeconds(), time.getMilliseconds());
    }
  } else {
    combined.setHours(0, 0, 0, 0);
  }
  return combined;
}

private computeDefaultGuardPickupSchedule(body: Record<string, unknown>): {
  date: Date;
  time: Date;
  dateString: string;
  timeString: string;
} | null {
  const passengerPickup = this.combinePassengerDateAndTime(body.pickupDate, body.pickupTime);
  if (!passengerPickup) {
    return null;
  }
  const sgPickup = new Date(passengerPickup);
  if (body.pickupTime != null && body.pickupTime !== '') {
    sgPickup.setHours(sgPickup.getHours() - 2);
  }
  const dateOnly = new Date(sgPickup);
  dateOnly.setHours(0, 0, 0, 0);
  return {
    date: dateOnly,
    time: sgPickup,
    dateString: formatDate(dateOnly, 'yyyy-MM-dd', 'en-IN'),
    timeString: formatDate(sgPickup, 'HH:mm:ss', 'en-IN'),
  };
}

private computeDefaultGuardDropOffSchedule(body: Record<string, unknown>): {
  date: Date;
  time: Date;
  dateString: string;
  timeString: string;
} | null {
  const passengerDrop = this.combinePassengerDateAndTime(body.dropOffDate, body.dropOffTime);
  if (!passengerDrop) {
    return null;
  }
  const sgDrop = new Date(passengerDrop);
  if (body.dropOffTime != null && body.dropOffTime !== '') {
    sgDrop.setHours(sgDrop.getHours() + 2);
  }
  const dateOnly = new Date(sgDrop);
  dateOnly.setHours(0, 0, 0, 0);
  return {
    date: dateOnly,
    time: sgDrop,
    dateString: formatDate(dateOnly, 'yyyy-MM-dd', 'en-IN'),
    timeString: formatDate(sgDrop, 'HH:mm:ss', 'en-IN'),
  };
}

private normalizeCustomerFieldValue(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  if (typeof value === 'string') {
    return value;
  }
  if (typeof value === 'number' || typeof value === 'boolean') {
    return String(value);
  }
  if (Array.isArray(value)) {
    return value
      .map((item) => this.normalizeCustomerFieldValue(item))
      .filter((item) => item !== '')
      .join(', ');
  }
  if (typeof value === 'object' && value !== null && 'fieldValue' in (value as Record<string, unknown>)) {
    return this.normalizeCustomerFieldValue((value as Record<string, unknown>).fieldValue);
  }
  return '';
}

isTextBoxField(field: any): boolean {
  const type = String(field?.fieldControlType ?? '').trim().toLowerCase().replace(/\s+/g, '');
  return type === 'textbox' || type === 'text' || type === '';
}

isDropDownField(field: any): boolean {
  const type = String(field?.fieldControlType ?? '').trim().toLowerCase().replace(/\s+/g, '');
  return type === 'dropdown' || type === 'select';
}

/** Persist CSF via the direct SQL endpoint after booking update (ReservationProc may not keep CSF). */
private persistCustomerSpecificFields(reservationID?: number): Observable<any> {
  const payload = this.buildCustomerSpecificFieldsPayload(reservationID);
  if (!payload) {
    return of(null);
  }
  this.applyCustomerSpecificFieldsToForm(payload);
  return this.reservationService.updateCustomerSpecificFields({
    reservationID: payload.reservationID,
    customerReservationFieldID: payload.customerReservationFieldID,
    fieldName: payload.fieldName,
    fieldValue: payload.fieldValue,
  }).pipe(
    catchError((error) => {
      console.error('Customer specific fields save failed', error);
      this.showNotification(
        'snackbar-danger',
        error?.error?.message || 'Customer Specific Fields failed to save.',
        'bottom',
        'center'
      );
      return of(null);
    })
  );
}

toArray<T>(value: any): T[] {
  if (Array.isArray(value)) {
    return value;
  }
  if (value === null || value === undefined) {
    return [];
  }
  if (typeof value === 'object') {
    if (Array.isArray(value.data)) {
      return value.data as T[];
    }
    if (Array.isArray(value.result)) {
      return value.result as T[];
    }
    if (Array.isArray(value.items)) {
      return value.items as T[];
    }
  }
  return [];
}

  InitCustomerAndPassenger()
  {
    this._generalService.GetCustomerAndPassenger(this.ReservationID).subscribe(
      data=>
      {
        this.CustomerPassengerAndBookerList=data;
        this.advanceTableForm.patchValue({customerGroupID:this.CustomerPassengerAndBookerList[0].customerGroupID});
        this.advanceTableForm.patchValue({primaryPassengerID:this.CustomerPassengerAndBookerList[0].primaryPassengerID});
       
      this.advanceTableForm.patchValue({
        passenger:
          this.CustomerPassengerAndBookerList[0].customerPersonName + '-' +
          this.CustomerPassengerAndBookerList[0].gender + '-' +
          this.CustomerPassengerAndBookerList[0].importance + '-' +
          this.CustomerPassengerAndBookerList[0].primaryMobile + '-' +
          this.CustomerPassengerAndBookerList[0].customerName
      });

      // only for edit mode
      setTimeout(() => {
        this.advanceTableForm.controls['passenger']
          .setErrors(null);

        this.advanceTableForm.controls['passenger']
          .updateValueAndValidity();
      });
        //this.advanceTableForm.patchValue({passenger:this.CustomerPassengerAndBookerList[0].passengerInfo});
      }
    )
  }

  InitCustomerAndBooker()
  {
    this._generalService.GetCustomerAndBooker(this.ReservationID).subscribe(
      data=>
      {
        this.CustomerPassengerAndBookerList=data;
        this.advanceTableForm.patchValue({primaryBookerID:this.CustomerPassengerAndBookerList[0].primaryBookerID});
        //this.advanceTableForm.patchValue({booker:this.CustomerPassengerAndBookerList[0].customerPersonName+' - '+this.CustomerPassengerAndBookerList[0].gender+' - '+this.CustomerPassengerAndBookerList[0].importance+' - '+this.CustomerPassengerAndBookerList[0].primaryMobile+' - '+this.CustomerPassengerAndBookerList[0].customerDepartment+' - '+this.CustomerPassengerAndBookerList[0].customerDesignation+' - '+this.CustomerPassengerAndBookerList[0].customerName});
        this.advanceTableForm.patchValue({booker:this.CustomerPassengerAndBookerList[0].bookerInfo});
      }
    )
  }
  
  loadData()
  {
    this.isLoadingdata = true;
    this.reservationService.getBookingDetails(this.ReservationID).subscribe(
      data=>
      {
        try {
         if (data != null && Array.isArray(data) && data.length > 0) 
      {

        this.reservationDataSource = data;
        this.advanceTable = this.reservationDataSource[0];
        this.capturePersistedDropOffFromServer();
        console.log(this.advanceTable);
        const reservationSourceMissingOnLoad = this.isEmptyText(this.advanceTable?.reservationSource);
        const normalizedReservationSource = reservationSourceMissingOnLoad ? 'Email' : this.advanceTable.reservationSource;
        const normalizedReservationSourceDetail = reservationSourceMissingOnLoad
          ? 'Email'
          : (this.isEmptyText(this.advanceTable?.reservationSourceDetail) ? '' : this.advanceTable.reservationSourceDetail);
        const normalizedReservationSourceID = reservationSourceMissingOnLoad
          ? (this.isEmptyId(this.advanceTable?.reservationSourceID) ? 20 : this.advanceTable.reservationSourceID)
          : this.advanceTable.reservationSourceID;
        const normalizedReservationStatus = this.isEmptyText(this.advanceTable?.reservationStatus)
          ? 'Confirmed'
          : this.advanceTable.reservationStatus;
        this.ReservationStatus = normalizedReservationStatus;
        if (this.advanceTable.pickupDate) {
          const pickupDate = moment(this.advanceTable.pickupDate).format('DD/MM/yyyy');
          if (pickupDate && pickupDate !== 'Invalid date') {
            this.onBlurUpdateDateEdit(pickupDate);
          }
        }
        if (this.advanceTable.pickupAddressLatLong) {
          var value = this.advanceTable.pickupAddressLatLong.replace(
            '(',
            ''
          );
          value = value.replace(')', '');
          var lat = value.split(' ')[2];
          var long = value.split(' ')[1];
          this.advanceTableForm.patchValue({pickupAddressLatLong:lat
            +
            ',' +
            long
        });
        } else {
          this.advanceTableForm.patchValue({pickupAddressLatLong:null});
        }

       if (this.isEmptyText(this.advanceTable.dropOffAddressLatLong))
       {
        this.advanceTableForm.patchValue({dropOffAddressLatLong:null});
       }
       else
       {
        var value = this.advanceTable.dropOffAddressLatLong.replace('(','');
        value = value.replace(')', '');
        var droplat = value.split(' ')[2];
        var droplong = value.split(' ')[1];
        this.advanceTableForm.patchValue({dropOffAddressLatLong:droplat +',' + droplong});
       }
       
        this.customerID=this.advanceTable.customerID;
        this.customerGroupID=this.advanceTable.customerGroupID;
        this.refreshReservationCustomerAlerts();
        this.InitProjectCode();
        this.InitBooker();
        this.InitPassenger();
        this.InitCompanyForCustomer();
          this.GetIsGSTMandatoryWithResrvation(this.customerGroupID);
        this.advanceTableForm.patchValue({reservationID:this.advanceTable.reservationID});
        this.advanceTableForm.patchValue({reservationGroupID:this.advanceTable.reservationGroupID});
        this.advanceTableForm.patchValue({customerTypeID:this.advanceTable.customerTypeID});
        this.advanceTableForm.patchValue({customerType:this.advanceTable.customerType});
        this.advanceTableForm.patchValue({customerID:this.advanceTable.customerID});
        this.advanceTableForm.patchValue({customerGroupID:this.advanceTable.customerGroupID});
        this.advanceTableForm.patchValue({customerCustomerGroup:this.advanceTable.customer+' - '+this.advanceTable.customerGroup});
        //this.advanceTableForm.patchValue({booker:this.advanceTable.primaryBooker+' - '+this.advanceTable.gender});
        //Pickup Details
        this.advanceTableForm.patchValue({pickupDate:this.advanceTable.pickupDate});
        this.advanceTableForm.patchValue({pickupTime:this.advanceTable.pickupTime});
        this.advanceTableForm.patchValue({packageTypeID:this.advanceTable.packageTypeID});
        this.advanceTableForm.patchValue({packageType:this.advanceTable.packageType});
        this.advanceTableForm.patchValue({packageID:this.advanceTable.packageID});
        this.advanceTableForm.patchValue({package:this.advanceTable.package});
        this.packageTypeID = this.advanceTable.packageTypeID;
        this.packageType = this.advanceTable.packageType;
        this.packageID = this.advanceTable.packageID;
        this.advanceTableForm.patchValue({pickupCityID:this.advanceTable.pickupCityID});
        this.advanceTableForm.patchValue({pickupCity:this.advanceTable.pickupCity});
        this.advanceTableForm.patchValue({pickupPriorityOrder:this.advanceTable.pickupPriorityOrder});
        this.advanceTableForm.patchValue({dropOffPriorityOrder:this.advanceTable.dropOffPriorityOrder});
        this.advanceTableForm.patchValue({vehicleID:this.advanceTable.vehicleID});
        this.advanceTableForm.patchValue({vehicle:this.advanceTable.vehicle});
        this.advanceTableForm.patchValue({vehicleCategoryID:this.advanceTable.vehicleCategoryID});
        this.advanceTableForm.patchValue({pickupAddress:this.advanceTable.pickupAddress});
        this.advanceTableForm.patchValue({pickupAddressDetails:this.advanceTable.pickupAddressDetails});
        this.advanceTableForm.patchValue({pickupSpotTypeID:this.advanceTable.pickupSpotTypeID});
        this.advanceTableForm.patchValue({pickupSpotType:this.advanceTable.pickupSpotType});
        this.advanceTableForm.patchValue({pickupSpotID:this.advanceTable.pickupSpotID});
        this.advanceTableForm.patchValue({pickupSpot:this.advanceTable.pickupSpot});
        this.advanceTableForm.patchValue({locationOutDate:this.advanceTable.locationOutDate});
        this.advanceTableForm.patchValue({locationOutTime:this.advanceTable.locationOutTime});
        this.advanceTableForm.patchValue({serviceLocationID:this.advanceTable.serviceLocationID});
        this.advanceTableForm.patchValue({serviceLocation:this.advanceTable.serviceLocation});
        this.advanceTableForm.patchValue({transferedLocationID:this.advanceTable.transferedLocationID});
        this.advanceTableForm.patchValue({tripTo:this.advanceTable.tripTo || null});
        this.advanceTableForm.patchValue({tripType:this.advanceTable.tripType || null});
        const sgPickupGeo = this.formatLatLongFromApi(this.advanceTable.securityGuardPickupAddressLatLong);
        const sgDropGeo = this.formatLatLongFromApi(this.advanceTable.securityGuardDropOffAddressLatLong);
        const containsSecurityGuard = this.toReservationBool(this.advanceTable.doesThisReservationContainSecurityGuard);
        this.advanceTableForm.patchValue({
          securityGuardDetails: this.advanceTable.securityGuardDetails || '',
          securityGuardID: this.advanceTable.securityGuardID || null,
          securityGuardEmail: this.advanceTable.securityGuardEmail || '',
          securityGuardMobile: this.advanceTable.securityGuardMobile || '',
          securityGuardInfoNotReceived: this.toReservationBool(this.advanceTable.securityGuardInfoNotReceived),
          securityGuardPickupCityID: this.advanceTable.securityGuardPickupCityID || null,
          securityGuardPickupCity: this.advanceTable.securityGuardPickupCity || '',
          securityGuardPickupDate: this.coerceApiDate(this.advanceTable.securityGuardPickupDate),
          securityGuardPickupTime: this.coerceSecurityGuardScheduleDateTime(
            this.advanceTable.securityGuardPickupDate,
            this.advanceTable.securityGuardPickupTime,
          ),
          securityGuardPickupAddress: this.advanceTable.securityGuardPickupAddress || '',
          securityGuardPickupAddressLatLong: sgPickupGeo,
          securityGuardPickupAddressDetails: this.advanceTable.securityGuardPickupAddressDetails || '',
          securityGuardPickupStopOrderPriority: this.advanceTable.securityGuardPickupStopOrderPriority ?? null,
          securityGuardPickupInfoNotReceived: this.toReservationBool(this.advanceTable.securityGuardPickupInfoNotReceived),
          securityGuardPickupIsTimeNotConfirmed: this.toReservationBool(this.advanceTable.securityGuardPickupIsTimeNotConfirmed),
          securityGuardDropOffDate: this.coerceApiDate(this.advanceTable.securityGuardDropOffDate),
          securityGuardDropOffTime: this.coerceSecurityGuardScheduleDateTime(
            this.advanceTable.securityGuardDropOffDate,
            this.advanceTable.securityGuardDropOffTime,
          ),
          securityGuardDropOffCityID: this.advanceTable.securityGuardDropOffCityID || null,
          securityGuardDropOffCity: this.advanceTable.securityGuardDropOffCity || '',
          securityGuardDropOffAddress: this.advanceTable.securityGuardDropOffAddress || '',
          securityGuardDropOffAddressLatLong: sgDropGeo,
          securityGuardDropOffAddressDetails: this.advanceTable.securityGuardDropOffAddressDetails || '',
          securityGuardDropOffStopOrderPriority: this.advanceTable.securityGuardDropOffStopOrderPriority ?? null,
          securityGuardDropOffInfoNotReceived: this.toReservationBool(this.advanceTable.securityGuardDropOffInfoNotReceived),
          securityGuardDropOffIsTimeNotConfirmed: this.toReservationBool(this.advanceTable.securityGuardDropOffIsTimeNotConfirmed),
          securityGuard: (this.advanceTable.securityGuardName && this.advanceTable.securityGuardID)
            ? `${this.advanceTable.securityGuardName} - ${this.advanceTable.gender || ''} - General - ${this.advanceTable.securityGuardMobile || ''} -`
            : (this.advanceTableForm.get('securityGuard')?.value || ''),
        }, { emitEvent: false });
        this.advanceTableForm.patchValue({
          doesThisReservationContainSecurityGuard: containsSecurityGuard,
        });
        this.selectedCustomerCategory = (this.advanceTable.customerCategory || '').trim();

        //Drop Off Details (use coerced dates so pickers show DB values, not package defaults)
        const persistedDropOffTime = this.coerceReservationDropOffDateTime(
          this.advanceTable.dropOffDate,
          this.advanceTable.dropOffTime,
        );
        this.advanceTableForm.patchValue({
          etrDate: this.coerceApiDate(this.advanceTable.etrDate),
          etrTime: this.coerceReservationDropOffDateTime(this.advanceTable.etrDate, this.advanceTable.etrTime)
            ?? this.coerceApiDateTime(this.advanceTable.etrTime),
          dropOffDate: this.coerceApiDate(this.advanceTable.dropOffDate),
          dropOffTime: persistedDropOffTime,
        }, { emitEvent: false });
        this.advanceTableForm.patchValue({dropOffCityID:this.advanceTable.dropOffCityID});
        this.advanceTableForm.patchValue({dropOffCity:this.advanceTable.dropOffCity});
        this.advanceTableForm.patchValue({dropOffAddress:this.advanceTable.dropOffAddress});
        this.advanceTableForm.patchValue({dropOffAddressDetails:this.advanceTable.dropOffAddressDetails});
        this.advanceTableForm.patchValue({dropOffSpotTypeID:this.advanceTable.dropOffSpotTypeID});
        this.advanceTableForm.patchValue({dropOffSpotType:this.advanceTable.dropOffSpotType});
        this.advanceTableForm.patchValue({dropOffSpotID:this.advanceTable.dropOffSpotID});
        this.advanceTableForm.patchValue({dropOffSpot:this.advanceTable.dropOffSpot});

        //Other Details
        this.advanceTableForm.patchValue({ticketNumber:this.advanceTable.ticketNumber});
        this.advanceTableForm.patchValue({emailLink:this.advanceTable.emailLink});
        this.advanceTableForm.patchValue({reservationSourceID:normalizedReservationSourceID});
        this.advanceTableForm.patchValue({reservationSource:normalizedReservationSource});
        this.advanceTableForm.patchValue({reservationSourceDetail:normalizedReservationSourceDetail});
        this.applyLockedReservationSource();
        this.advanceTableForm.patchValue({referenceNumber:this.advanceTable.referenceNumber});
        this.advanceTableForm.patchValue({reservationStatus:normalizedReservationStatus});
        this.advanceTableForm.patchValue({modeOfPaymentID:this.advanceTable.modeOfPaymentID});
        this.advanceTableForm.patchValue({modeOfPayment:this.advanceTable.modeOfPayment}); 
        if (this.advanceTable?.isTimeNotConfirmed === true) 
        {
          this.advanceTableForm.get('isTimeNotConfirmed')?.setValue(true);
          this.advanceTableForm.get('pickupTime').disable();
        } 
        else 
        {
          this.advanceTableForm.get('isTimeNotConfirmed')?.setValue(false);
        }
        this.advanceTableForm.patchValue({
          isAddressCorrectionRequiredByKAM: this.advanceTable?.isAddressCorrectionRequiredByKAM === true
        });
        //this.advanceTableForm.patchValue({isTimeNotConfirmed:this.advanceTable.isTimeNotConfirmed});    
        this.ImagePath=this.normalizeAttachmentPath(this.advanceTable.attachment);
        this.advanceTableForm.patchValue({attachment:this.ImagePath});
        this.InitCustomerCustomerGroup();
        this.InitBooker();
        this.InitPassenger();
        // Package-dependent APIs are re-triggered after contract + package
        // type normalization completes inside onPickupDateChange().
        if (this.advanceTable.pickupDate) {
          const pickupDateOnload = moment(this.advanceTable.pickupDate).format('DD/MM/YYYY');
          if (this.isValidPickupDateInput(pickupDateOnload)) {
            this.onPickupDateChangeAndLocationTimeSet(pickupDateOnload);
          }
        }
        this.InitCompanyForCustomer();
        this.dropOffSpotTypeID=this.advanceTable.dropOffSpotTypeID;
        this.pickupSpotTypeID=this.advanceTable.pickupSpotTypeID;
        this.InitDropOffSpot();
        this.InitPickupSpot();
        this.InitServiceLocationBasedOnCity();
        this.InitReservationInvoiceGSTDetails( this.customerID);
       // this.getETRDropOffTime();     
        this.InitReservationSource();   
        //this.GetReservationCapping(this.customerGroupID,this.customerID,this.advanceTable.pickupDate,this.advanceTable.pickupCityID,this.advanceTable.packageTypeID,this.advanceTable.vehicleCategoryID);
     }
      else{
        this.reservationDataSource = null;
       
      }
        } catch (loadError) {
          console.error('loadData failed while binding reservation', loadError);
          this.reservationDataSource = null;
        } finally {
       this.isLoadingdata = false;
       this.reapplyPersistedDropOffFromServerIfNeeded();
       setTimeout(() => this.reapplyPersistedDropOffFromServerIfNeeded(), 0);
       setTimeout(() => this.reapplyPersistedDropOffFromServerIfNeeded(), 750);
       if (this.isPickupCorrectionView()) {
         this.finishPickupCorrectionInit();
       }
        }
    },
    (error: HttpErrorResponse) => { 
      this.reservationDataSource = null;
      this.isLoadingdata = false;
      if (this.isPickupCorrectionView()) {
        this.addressCorrectionReady.emit();
      }
    }
      
    );
  }

  private initPickupCorrectionEmbedded(): void {
    this.action = this.action || 'edit';
    this.fromForm = 'embeddedKamPickup';
    if (this.embeddedCustomerID) {
      this.customerID = this.embeddedCustomerID;
    }
    if (this.embeddedCustomerName) {
      this.customerName = this.embeddedCustomerName;
    }
    if (this.embeddedCustomerGroupID) {
      this.customerGroupID = this.embeddedCustomerGroupID;
    }
    if (this.embeddedCustomerGroup) {
      this.customerGroup = this.embeddedCustomerGroup;
    }
    if (this.embeddedReservationGroupID) {
      this.reservationGroupID = this.embeddedReservationGroupID;
    }
    const customerGroupLabel =
      this.embeddedCustomerName && this.embeddedCustomerGroup
        ? `${this.embeddedCustomerName} - ${this.embeddedCustomerGroup}`
        : '';
    this.advanceTableForm.patchValue({
      reservationID: this.ReservationID,
      reservationGroupID: this.embeddedReservationGroupID ?? null,
      customerID: this.embeddedCustomerID ?? null,
      customerGroupID: this.embeddedCustomerGroupID ?? null,
      customerCustomerGroup: customerGroupLabel,
    });
    if (this.ReservationID) {
      this.rememberAuditReservationId(this.ReservationID);
      this.loadData();
    } else {
      this.addressCorrectionReady.emit();
    }
  }

  private finishPickupCorrectionInit(): void {
    this.InitGoogleAddress();
    this.addressCorrectionReady.emit();
  }

  private validatePickupCorrectionOnly(): boolean {
    const form = this.reservationFormValue();
    if (this.isEmptyText(form.pickupAddress)) {
      Swal.fire({
        title: '',
        text: 'Please Select Pickup Address.',
        icon: 'warning',
      });
      return false;
    }
    if (!this.isValidLatLong(form.pickupAddressLatLong)) {
      Swal.fire({
        title: '',
        text: 'Pickup Geo Location is mandatory. Please select a valid address from the list so latitude and longitude are set.',
        icon: 'warning',
      });
      return false;
    }
    if (this.isEmptyText(form.pickupAddressDetails)) {
      Swal.fire({
        title: '',
        text: 'Pickup Address Details i.e Street/Flat No./Flight No./Train No. is mandatory.',
        icon: 'warning',
      });
      return false;
    }
    const pickupControl = this.advanceTableForm.get('pickupAddress');
    if (pickupControl?.hasError('invalidPickupAddress')) {
      Swal.fire({
        title: '',
        text: 'Please select an address from suggestions',
        icon: 'warning',
      });
      return false;
    }
    return true;
  }

  confirmPickupCorrectionSave(): void {
    if (this.buttonDisabled) {
      return;
    }
    if (!this.validatePickupCorrectionOnly()) {
      this.advanceTableForm.markAllAsTouched();
      return;
    }
    this.savePickupCorrectionAddress();
  }

  private savePickupCorrectionAddress(): void {
    const form = this.reservationFormValue();
    const reservationID = Number(this.ReservationID ?? form.reservationID);
    if (!reservationID || Number.isNaN(reservationID)) {
      this.showNotification(
        'snackbar-danger',
        'Reservation is required.',
        'bottom',
        'center'
      );
      return;
    }
    this.reservationService.updatePickupAddressOnly({
      reservationID,
      reservationStopAddress: form.pickupAddress,
      reservationStopAddressDetails: form.pickupAddressDetails,
      reservationStopAddressLatLong: form.pickupAddressLatLong,
      isKamAddressCorrection: true,
    }).subscribe({
      next: () => {
        this.showNotification(
          'snackbar-success',
          'Pickup address updated.',
          'bottom',
          'center'
        );
        this.addressCorrectionSaved.emit();
      },
      error: (error) => {
        const message =
          error?.error?.message
          ?? (typeof error?.error === 'string' ? error.error : null)
          ?? error?.message
          ?? 'Operation Failed.....!!!';
        this.showNotification(
          'snackbar-danger',
          message,
          'bottom',
          'center'
        );
      },
    });
  }

  getErrorMessage() 
  {
      return this.formControl.hasError('required')
      ? 'Required field'
      : this.formControl.hasError('email')
      ? 'Not a valid email'
      : '';
  }

  InitGoogleAddress() {
    this.filteredGoogleAddressOptions = this.advanceTableForm.controls['pickupAddress'].valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((value) => {
        const term = (typeof value === 'string' ? value : '').trim();
        if (!term) {
          this.GoogleAddressList = [];
          return of([]);
        }
        return this._generalService.searchGoogleAddress(term).pipe(
          catchError(() => of([])),
          map((data) => {
            this.GoogleAddressList = data ?? [];
            return this.GoogleAddressList;
          })
        );
      })
    );
  }

  onPGLSelected(selectedPGLName: string) {
    const selectedPGL = this.GoogleAddressList.find(
      data => data.geoSearchString === selectedPGLName
    );
  
    if (selectedPGL) {
      this.advanceTableForm.patchValue({ pickupAddress: selectedPGL.geoSearchString });
      this.OnPickupGeoLocationClick(selectedPGL);
    }
  }

  private googlePlaceDisplayText(address: any): string {
    const fromPac = address?.rentnetDisplayText?.trim();
    if (fromPac) {
      return fromPac;
    }
    const formatted = address?.formatted_address?.trim();
    if (formatted) {
      return formatted;
    }
    return address?.name?.trim() || '';
  }

  OnPickupGeoLocationClick(option:any)
  {
    if (option?.geoSearchString) {
      this.advanceTableForm.patchValue({ pickupAddress: option.geoSearchString });
    }
    let pickupGeoLocation=option.geoLocation;
    var value = pickupGeoLocation.replace(
      '(',
      ''
    );
    value = value.replace(')', '');
    var lat = value.split(' ')[2];
    var long = value.split(' ')[1];
    this.advanceTableForm.patchValue({pickupAddressLatLong:lat
      +
       ',' +
       long
   });
    
  }

  





  OnDropOffGeoLocationClick(option:any)
  {
    if (option?.geoSearchString) {
      this.advanceTableForm.patchValue({ dropOffAddress: option.geoSearchString });
    }
    let dropOffGeoLocation=option.geoLocation;
    var value = dropOffGeoLocation.replace(
      '(',
      ''
    );
    value = value.replace(')', '');
    var lat = value.split(' ')[2];
    var long = value.split(' ')[1];
    this.advanceTableForm.patchValue({dropOffAddressLatitude : lat});
    this.advanceTableForm.patchValue({dropOffAddressLongitude : long});
    this.advanceTableForm.patchValue({dropOffAddressLatLong:this.advanceTableForm.value.dropOffAddressLatitude
      +
       ',' +
       this.advanceTableForm.value.dropOffAddressLongitude
   });
  }

  onPickupTyping() 
  {
    const control = this.advanceTableForm.get('pickupAddress');
    if (!control?.value || control.value.trim() === '')
    {
      control?.setErrors(null);
      return;
    }
    control?.setErrors({ invalidPickupAddress: true });
  }

  googlePickupValidator(): ValidatorFn {
    return (control: AbstractControl) => {
      const parent = control.parent;
      if (!parent) return null;
      const latLong = parent.get('pickupAddressLatLong')?.value;
      return latLong ? null : { invalidPickupAddress: true };
    };
  }

  public handleAddressChange(address: any) {
    const placeTitle = this.googlePlaceDisplayText(address);
    this.pickupAddress = placeTitle;
    this.formattedAddress = address.formatted_address;
    this.advanceTableForm.patchValue({ pickupAddress: placeTitle });
    this.advanceTableForm.patchValue({pickupAddressLatLong:address.geometry.location.lat()
      +
       ',' +
       address.geometry.location.lng()
   });

    if (address.address_components.length > 1) {
      var pickupState = address.address_components.filter(
        (f) =>
          JSON.stringify(f.types) ===
          JSON.stringify(['administrative_area_level_1', 'political'])
      )[0].long_name;
    }

    if (address.address_components.length > 2) {
      var pickupCity = address.address_components.filter(
        (f) =>
          JSON.stringify(f.types) === JSON.stringify(['locality', 'political'])
      )[0].short_name;
    }
     
    this.googlePlacesForm.patchValue({geoPointID:-1});
    this.googlePlacesForm.patchValue({latitude:address.geometry.location.lat()});
    this.googlePlacesForm.patchValue({longitude:address.geometry.location.lng()}); 
    this.googlePlacesForm.patchValue({geoSearchString: placeTitle});
    this.googlePlacesForm.patchValue({geoPointName:'Google Address'});
    this.googlePlacesForm.patchValue({googlePlacesID:address.place_id});
    this.googlePlacesForm.patchValue({activationStatus:true});
    this.PostGoogleAddress();
    // this.pickupCity = pickupCity;
    // this.advanceTableForm.controls["pickupCity"].disable();
    // this.getCityIDByName(this.pickupCity);
    // this.advanceTableForm.patchValue({pickupCity:this.pickupCity});
    // ✅ Mark touched so validation updates
    this.advanceTableForm.get('pickupAddress')?.setErrors(null);
    this.advanceTableForm.get('pickupAddress')?.markAsTouched();
    this.advanceTableForm.get('pickupAddress')?.updateValueAndValidity();
    
  }

  onDropOffTyping() 
  {
    const control = this.advanceTableForm.get('dropOffAddress');
    if (!control?.value || control.value.trim() === '')
    {
      control?.setErrors(null);
      return;
    }
    control?.setErrors({ invalidDropOffAddress: true });
  }

  validateDropOffOnBlur() 
  {
    const control = this.advanceTableForm.get('dropOffAddress');
    if (control?.hasError('invalidDropOffAddress')) 
    {
      control.setValue('');
      control.setErrors(null);
      this.advanceTableForm.patchValue({dropOffAddressLatLong: ''});
    }
  }

  googleDropOffValidator(): ValidatorFn {
    return (control: AbstractControl) => {
      const parent = control.parent;
      if (!parent) return null;
      const latLong = parent.get('dropOffAddressLatLong')?.value;
      return latLong ? null : { invalidDropOffAddress: true };
    };
  }
  public handleAddressChangeDropOff(address: any) {
    const placeTitle = this.googlePlaceDisplayText(address);
    this.dropOffAddress = placeTitle;
    this.formattedAddress = address.formatted_address;
    this.advanceTableForm.patchValue({ dropOffAddress: placeTitle });
    this.advanceTableForm.patchValue({dropOffAddressLatLong:address.geometry.location.lat()
      +
       ',' +
       address.geometry.location.lng()
   });

    if (address.address_components.length > 1) {
      var dropoffState = address.address_components.filter(
        (f) =>
          JSON.stringify(f.types) ===
          JSON.stringify(['administrative_area_level_1', 'political'])
      )[0].long_name;
    }

    if (address.address_components.length > 2) {
      var dropOffCity = address.address_components.filter(
        (f) =>
          JSON.stringify(f.types) === JSON.stringify(['locality', 'political'])
      )[0].short_name;
    }
    this.googlePlacesForm.patchValue({geoPointID:-1});
    this.googlePlacesForm.patchValue({latitude:address.geometry.location.lat()});
    this.googlePlacesForm.patchValue({longitude:address.geometry.location.lng()}); 
    this.googlePlacesForm.patchValue({geoSearchString: placeTitle});
    this.googlePlacesForm.patchValue({geoPointName:'Google Address'});
    this.googlePlacesForm.patchValue({googlePlacesID:address.place_id});
    this.googlePlacesForm.patchValue({activationStatus:true});
    this.PostGoogleAddress();
    this.dropOffCity = dropOffCity;
    // this.advanceTableForm.controls["dropOffCity"].disable();
    // this.getCityIDByNameForDropOff(this.dropOffCity);
    // this.advanceTableForm.patchValue({dropOffCity:this.dropOffCity});

    // ✅ Mark touched so validation updates
    this.advanceTableForm.get('dropOffAddress')?.setErrors(null);
    this.advanceTableForm.get('dropOffAddress')?.markAsTouched();
    this.advanceTableForm.get('dropOffAddress')?.updateValueAndValidity();
    
  }

  bindPickupSpotTypeandSpot(option:any)
  {
    this.advanceTableForm.patchValue({pickupSpotTypeID:option.spotTypeID});
    this.advanceTableForm.patchValue({pickupSpotType:option.spotType});
    this.advanceTableForm.patchValue({pickupSpotID:option.geoPointID});
    this.advanceTableForm.patchValue({pickupSpot:option.spot});
    // this.advanceTableForm.controls["pickupSpotType"].disable();
    // this.advanceTableForm.controls["pickupSpot"].disable();
  }
  
  // getCity(city:any)
  // {
     
  //   this.pickupGACity=city;
    //this.advanceTableForm.controls["pickupSpotType"].disable();
    // this.getCityIDByName(this.pickupGACity);
    // this.advanceTableForm.patchValue({pickupCity:this.pickupGACity});
  //}

   //------------DropOff Google Address -----------------
  InitDropOffGoogleAddress() {
    this.filteredDropOffGoogleAddressOptions = this.advanceTableForm.controls['dropOffAddress'].valueChanges.pipe(
      startWith(''),
      debounceTime(300),
      distinctUntilChanged(),
      switchMap((value) => {
        const term = (typeof value === 'string' ? value : '').trim();
        if (!term) {
          this.DropOffGoogleAddressList = [];
          return of([]);
        }
        return this._generalService.searchGoogleAddress(term).pipe(
          catchError(() => of([])),
          map((data) => {
            this.DropOffGoogleAddressList = data ?? [];
            return this.DropOffGoogleAddressList;
          })
        );
      })
    );
  }
  
  onDropGLSelected(selectedDGLName: string) {
    const selectedDGL = this.DropOffGoogleAddressList.find(
      data => data.geoSearchString === selectedDGLName
    );
  
    if (selectedDGL) {
      this.advanceTableForm.patchValue({ dropOffAddress: selectedDGL.geoSearchString });
      this.OnDropOffGeoLocationClick(selectedDGL);
    }
  }

  bindDropOffSpotTypeandSpot(option:any)
  {
    this.advanceTableForm.patchValue({dropOffSpotTypeID:option.spotTypeID});
    this.advanceTableForm.patchValue({dropOffSpotType:option.spotType});
    this.advanceTableForm.patchValue({dropOffSpotID:option.geoPointID});
    this.advanceTableForm.patchValue({dropOffSpot:option.spot});
    // this.advanceTableForm.controls["dropOffSpotType"].disable();
    // this.advanceTableForm.controls["dropOffSpot"].disable();
  }
  // getDropOffCity(dropOffCity:any)
  // {
  //   this.dropOffGACity=dropOffCity;
    // this.advanceTableForm.controls["dropOffCity"].disable();
    // this.getCityIDByNameForDropOff(this.dropOffGACity);
    // this.advanceTableForm.patchValue({dropOffCity:this.dropOffGACity});
  //}

  //------------ CustomerType -----------------
  InitCustomerType(){
    this._generalService.getCustomerType().subscribe(
      data=>
      {
        this.CustomerTypeList=data;
        this.filteredCustomerTypeOptions = this.advanceTableForm.controls['customerType'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterCT(value || ''))
        ) 
      });;
  }

  private _filterCT(value: string): any {
    const filterValue = value.toLowerCase();
    return this.CustomerTypeList?.filter(
      customer => 
      {
        return customer.customerType.toLowerCase().indexOf(filterValue)===0;
      }
    );
  }
  
  getTitles(customerTypeID: any, custopmerType:any) {
    this.customerTypeID=customerTypeID;
    this.advanceTableForm.patchValue({customerTypeID:this.customerTypeID});
    this.InitCustomerCustomerGroup();
    this.advanceTableForm.controls['customerCustomerGroup'].setValue('');
    this.selectedCustomerCategory = '';
  }

  // onCustomerInputChange(event: any) {
  //   if(event.target.value.length === 0) {
  //     this.advanceTableForm.controls['customerCustomerGroup'].setValue('');
      
  //   } 
  // }
   //------------ CustomerCustomerGroup -----------------
  InitCustomerCustomerGroup(){
      const customerTypeID = this.customerTypeID || this.advanceTableForm.value.customerTypeID;
      // Skip while no customer type is picked yet; otherwise the backend URL
      // path trails nothing and the request returns 400 on page load.
      if (!customerTypeID) { return; }
      this._generalService.getCustomerCustomerGroup(customerTypeID).subscribe(
        data=>
        {
          this.CustomerCustomerGroupList=data;
          this.filteredCustomerCustomerGroupOptions = this.advanceTableForm.controls['customerCustomerGroup'].valueChanges.pipe(
            startWith(""),
            map(value => this._filterCCG(value || ''))
          );
          this.syncBookerCreateAllowedFromCurrentCustomerId();
          this.syncCustomerCategoryFromCurrentCustomerId();
        });
    
  }

  private applyBookerCreateAllowedFromCustomerRow(
    row: CustomerCustomerGroupDropDown | undefined
  ): void {
    this.isBookerAllowedToBeCreatedFromReservation =
      row?.isBookerAllowedToBeCreatedFromReservation === true;
  }

  private syncBookerCreateAllowedFromCurrentCustomerId(): void {
    const id = this.customerID || this.advanceTableForm?.value?.customerID;
    if (!id || !this.CustomerCustomerGroupList?.length) {
      this.isBookerAllowedToBeCreatedFromReservation = false;
      return;
    }
    const row = this.CustomerCustomerGroupList.find((c) => c.customerID === id);
    this.applyBookerCreateAllowedFromCustomerRow(row);
  }

  private _filterCCG(value: string): any {
    const filterValue = value.toLowerCase();
    if(filterValue.length === 0) {
      return [];
    }
    return this.CustomerCustomerGroupList.filter(
      customer => 
      {
        return customer.customerName.toLowerCase().indexOf(filterValue)===0;
      }
    );
  }
  
  onCustomerCustomerGroupSelected(selectedCustomerCustomerGroup: string) {
    const CustomerCustomerGroup = this.CustomerCustomerGroupList.find(
      data => data.customerName + '-' + data.customerGroup === selectedCustomerCustomerGroup
    );
    if (CustomerCustomerGroup) 
    {
      this.applyBookerCreateAllowedFromCustomerRow(CustomerCustomerGroup);
      this.getCustomerCustomerGroupID(
        CustomerCustomerGroup.customerID,
        CustomerCustomerGroup.customerGroupID,
        CustomerCustomerGroup
      );
    }
  }
  
  getCustomerCustomerGroupID(customerID: any,customerGroupID:any, customer: any) {
    this.customerID=customerID;
    this.customerGroupID=customerGroupID;
    this.customerDetailData = customer;
    if (customer && typeof customer === 'object') {
      this.applyCustomerCategoryFromRow(customer);
    } else {
      this.syncCustomerCategoryFromCurrentCustomerId();
    }
    this.advanceTableForm.patchValue({customerID:this.customerID});
    this.advanceTableForm.patchValue({customerGroupID:this.customerGroupID});
    this.InitBooker();
    this.InitPassenger();
    this.InitProjectCode();
    this.InitCompanyForCustomer();
    this.GetReservationCapping(this.customerGroupID,this.customerID,this.pickupDate,this.cityID,this.packageTypeID,this.vehicleID);
    this.refreshReservationCustomerAlerts();
  }

  private resolveCustomerIdForAlerts(): any {
    const id =
      this.advanceTableForm?.getRawValue()?.customerID ||
      this.advanceTableForm?.value?.customerID ||
      this.customerID ||
      (this.advanceTable && this.advanceTable.customerID);
    if (id === null || id === undefined || id === '') {
      return null;
    }
    return id;
  }

  private getReservationCheckDate(): string {
    const pickupFromForm = this.advanceTableForm?.value?.pickupDate;
    if (pickupFromForm) {
      const pickupMoment = moment(pickupFromForm);
      if (pickupMoment.isValid()) {
        return pickupMoment.format('YYYY-MM-DD');
      }
    }
    if (this.pickupDate) {
      const labelMoment = moment(this.pickupDate, ['DD/MM/YYYY', 'DD/MM/yyyy'], true);
      if (labelMoment.isValid()) {
        return labelMoment.format('YYYY-MM-DD');
      }
    }
    const fromToDate = this.FromToDate || '';
    if (fromToDate.trim() !== '') {
      return moment(fromToDate).format('YYYY-MM-DD');
    }
    return moment().format('YYYY-MM-DD');
  }

  refreshReservationCustomerAlerts(): void {
    const customerID = this.resolveCustomerIdForAlerts();
    if (!customerID) {
      this.ReasonMessageShow = false;
      this.ReservationAlertShow = false;
      this.CustomerAlertMessageShow = false;
      this.SoldOutAlertShow = false;
      this.SoldOutAlertMessage = '';
      this.lastSoldOutPopupKey = '';
      return;
    }
    this.getStopReservationReason(customerID);
    this.getReservationAlertForCustomer(customerID);
    this.getAlerMessagetForCustomer(customerID);
    this.checkCustomerCategorySoldOutAlert(true);
  }

  checkCustomerCategorySoldOutAlert(showPopup: boolean = true): void {
    const customerID = this.resolveCustomerIdForAlerts();
    const cityID = Number(this.cityID || this.advanceTableForm?.value?.pickupCityID || 0);
    const packageTypeID = Number(this.packageTypeID || this.advanceTableForm?.value?.packageTypeID || 0);
    const vehicleID = Number(this.vehicleID || this.advanceTableForm?.value?.vehicleID || 0);
    const pickupDateTime = this.getReservationPickupDateTimeForSoldOut();

    if (!customerID || !cityID || !packageTypeID || !vehicleID || !pickupDateTime) {
      this.SoldOutAlertShow = false;
      this.SoldOutAlertMessage = '';
      this.lastSoldOutPopupKey = '';
      return;
    }

    this.rervationGroupService
      .checkCustomerCategorySoldOut(customerID, cityID, packageTypeID, vehicleID, pickupDateTime)
      .subscribe(
        (data: any) => {
          const isSoldOut = !!(data && (data.isSoldOut === true || data.IsSoldOut === true));
          const message =
            (data && (data.message || data.Message)) ||
            'This car is sold out for this customer category.';
          if (isSoldOut) {
            this.SoldOutAlertShow = true;
            this.SoldOutAlertMessage = message;
            const key =
              customerID +
              '|' +
              cityID +
              '|' +
              packageTypeID +
              '|' +
              vehicleID +
              '|' +
              pickupDateTime;
            if (showPopup && key !== this.lastSoldOutPopupKey) {
              this.lastSoldOutPopupKey = key;
              Swal.fire({
                title: 'Sold Out',
                text: message,
                icon: 'warning'
              });
            }
          } else {
            this.SoldOutAlertShow = false;
            this.SoldOutAlertMessage = '';
            this.lastSoldOutPopupKey = '';
          }
        },
        () => {
          this.SoldOutAlertShow = false;
          this.SoldOutAlertMessage = '';
        }
      );
  }

  private getReservationPickupDateTimeForSoldOut(): string {
    const formVal = this.advanceTableForm?.value || {};
    let datePart = '';
    const pickupFromForm = formVal.pickupDate || this.pickupDate;
    if (pickupFromForm) {
      const m = moment(
        pickupFromForm,
        ['DD/MM/YYYY', 'DD/MM/yyyy', 'YYYY-MM-DD', moment.ISO_8601],
        true
      );
      if (m.isValid()) {
        datePart = m.format('YYYY-MM-DD');
      } else {
        const m2 = moment(pickupFromForm);
        if (m2.isValid()) {
          datePart = m2.format('YYYY-MM-DD');
        }
      }
    }
    if (!datePart) {
      return '';
    }

    let timePart = '00:00';
    const pickupTime = formVal.pickupTime || this.advanceTable?.pickupTime;
    if (pickupTime) {
      if (typeof pickupTime === 'string' && pickupTime.indexOf(':') >= 0) {
        timePart = pickupTime.substring(0, 5);
      } else {
        const tm = moment(pickupTime);
        if (tm.isValid()) {
          timePart = tm.format('HH:mm');
        }
      }
    }
    return datePart + ' ' + timePart + ':00';
  }

  getStopReservationReason(customerID)
  {
    if (!customerID) {
      this.ReasonMessageShow = false;
      return;
    }
    const FromToDate = this.getReservationCheckDate();
    this.rervationGroupService.getReason(customerID, FromToDate).subscribe(
      (data: string[]) =>
      {
        if (data && data.length > 0) 
        {
          this.ReasonMessageShow = true;
          this.Reason = data.join(', ');
        }
        else
        {
          this.ReasonMessageShow = false;
        }      
      },
      (error: HttpErrorResponse) => {
        if (error?.status === 204) {
          this.ReasonMessageShow = false;
        }
      }
    );
  }

  getReservationAlertForCustomer(customerID)
  {
    if (!customerID) {
      this.ReservationAlertShow = false;
      return;
    }
    const FromToDate = this.getReservationCheckDate();
    this.rervationGroupService.getReservationAlertForCustomer(customerID, FromToDate).subscribe(
      (data: string[]) =>
      {
        if (data && data.length > 0) 
        {
          this.ReservationAlertShow = true;
          this.ReservationAlert = data.join(', ');
        }
        else
        {
          this.ReservationAlertShow = false;
        }      
      },
      (error: HttpErrorResponse) => {
        if (error?.status === 204) {
          this.ReservationAlertShow = false;
        }
      }
    );
  }

  getAlerMessagetForCustomer(customerID)
  {
    if (!customerID) {
      this.CustomerAlertMessageShow = false;
      return;
    }
    const FromToDate = this.getReservationCheckDate();
    this.rervationGroupService.getAlerMessagetForCustomer(customerID, FromToDate).subscribe(
      (data: string[]) =>
      {
        if (data && data.length > 0) 
        {
          this.CustomerAlertMessage = data.join(', ');
          this.CustomerAlertMessageShow = true;
        }
        else
        {
          this.CustomerAlertMessageShow = false;
        }      
      },
      (error: HttpErrorResponse) => {
        if (error?.status === 204) {
          this.CustomerAlertMessageShow = false;
        }
      }
    );
  }

  ViewKAM()
  {
    // customerID may live on the component property (set during edit init)
    // or on the form control. Fall back to both so the dialog opens even
    // when the form's customerID patch hasn't happened yet.
    const customerID = this.advanceTableForm.value.customerID || this.customerID;
    if (!customerID) {
      console.warn('[ViewKAM] No customerID available yet; aborting dialog open.');
      return;
    }
    const payload = { ...this.advanceTableForm.value, customerID };
    this.dialog.open(FormDialogComponent,
      {
        width: '60%',
        data:
          {
            advanceTable: payload,
          }
      });
  }
  
  //------------ Booker -----------------
  InitBooker(){
    this._generalService.GetCPForBooker(this.customerGroupID || this.advanceTableForm.value.customerGroupID).subscribe(
      data=>
      {
        this.BookerList=data;
        this.advanceTableForm.controls['booker'].setValidators([Validators.required,this.primaryBookerValidator(this.BookerList)]);
        this.advanceTableForm.controls['booker'].updateValueAndValidity();
        this.filteredBookerOptions = this.advanceTableForm.controls['booker'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterBooker(value || ''))
        ); 
      });
  }

  private _filterBooker(value: string): any {
  // if (!value || value.length < 3) {
  //   return []; 
  // }
  const filterValue = value.toLowerCase();

  return this.BookerList?.filter(customer =>
    customer.customerPersonName.toLowerCase().includes(filterValue) ||
    customer.gender.toLowerCase().includes(filterValue) ||
    customer.importance.toLowerCase().includes(filterValue) ||
    customer.phone.toLowerCase().includes(filterValue)
  );
}

  // private _filterBooker(value: string): any {
  //   const filterValue = value.toLowerCase();
  //   // if(filterValue.length === 0) {
  //   //   return [];
  //   // }
  //   return this.BookerList?.filter(
  //     customer => 
  //     {
  //       return customer.customerPersonName.toLowerCase().includes(filterValue) || customer.gender.toLowerCase().includes(filterValue) || customer.importance.toLowerCase().includes(filterValue)
  //       || customer.phone.toLowerCase().includes(filterValue);
  //     }
  //   );
  // }

  primaryBookerValidator(BookerList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value?.toLowerCase();
      const match = BookerList.some(option =>
        (option.customerPersonName + '-' + option.gender + '-' + option.importance + '-' + option.phone + '-' + option.customerDepartment + '-' + option.customerDesignation + '-' + option.customerName)?.toLowerCase() === value
      );
      return match ? null : { primaryBookerInvalid: true };
    };
  }


  onBookerSelected(selectedBookerName: string) {
    const selectedBooker = this.BookerList.find(
      data => data.customerPersonName +'-'+              
              data.gender +'-'+
              data.importance +'-'+
              data.phone +'-'+
              data.customerDepartment +'-'+
              data.customerDesignation +'-'+
               data.customerName === selectedBookerName
    );
  
    if (selectedBooker) {
      this.getBookerID(selectedBooker.customerPersonID);
    }
  }
  
  getBookerID(bookerID: any) {
    this.bookerID=bookerID;
    this.advanceTableForm.patchValue({primaryBookerID:this.bookerID});
  }

  //------------ Passenger -----------------
  InitPassenger(){
    this._generalService.GetCPForPassenger(this.advanceTableForm.value.customerGroupID).subscribe(
      data=>
      {
        this.PassengerList=data;
        this.advanceTableForm.controls['passenger'].setValidators([Validators.required,this.PassengerValidator(this.PassengerList)]);
        this.advanceTableForm.controls['passenger'].updateValueAndValidity({ emitEvent: false });

        const selectedPassenger = this.PassengerList.find(
          data => data.customerPersonID === this.advanceTableForm.value.primaryPassengerID
        );
        this.selectedPassengerData = selectedPassenger || null;
        
        this.filteredPassengerOptions = this.advanceTableForm.controls['passenger'].valueChanges.pipe(
          startWith(""),
          map(value => {
            const data = this._filterPassenger(value || '');
            return data
          })
        ); 
      });
  }

  private _filterPassenger(value: string): any {
  const filterValue = (value || '').toLowerCase();
  if (!filterValue || filterValue.length < 3) {
    return [];
  }
  return this.PassengerList.filter(customer =>
    customer?.customerPersonName?.toLowerCase().includes(filterValue) ||
    customer?.phone?.toLowerCase().includes(filterValue) ||
    customer?.importance?.toLowerCase().includes(filterValue) ||
    customer?.gender?.toLowerCase().includes(filterValue)
  );
}

  // private _filterPassenger(value: string): any {
  //   const filterValue = value.toLowerCase();
  //   if(filterValue.length === 0) {
  //     return [];
  //   }
  //   return this.PassengerList.filter(
  //     customer => 
  //     {
  //       return customer?.customerPersonName.toLowerCase().includes(filterValue) || customer?.phone.toLowerCase().includes(filterValue) || customer?.importance.toLowerCase().includes(filterValue)
  //       || customer?.gender.toLowerCase().includes(filterValue);
  //     }
  //   );
  // }
  // PassengerValidator(PassengerList: any[]): ValidatorFn {
  //   return (control: AbstractControl): ValidationErrors | null => {
  //     const value = String(control.value ?? '').toLowerCase().trim();
  //     const currentPassengerID = this.advanceTableForm?.value?.primaryPassengerID;

  //     // Prefer ID-based validation. Prefilled text can vary in formatting,
  //     // but selected/loaded passenger ID is the reliable key.
  //     if (currentPassengerID !== null && currentPassengerID !== undefined && currentPassengerID !== '') {
  //       const idMatch = PassengerList.some(
  //         data => String(data?.customerPersonID ?? '') === String(currentPassengerID)
  //       );
  //       if (idMatch) {
  //         return null;
  //       }
  //     }

  //     const match = PassengerList.some(data =>
  //       this.buildPassengerDisplay(data).toLowerCase().trim() === value
  //     );
  //     return match ? null : { passengerInvalid: true };
  //   };
  // }
 PassengerValidator(PassengerList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value?.toLowerCase();
      const match = PassengerList.some(option =>
        (option.customerPersonName + '-' + option.gender + '-' + option.importance + '-' + option.phone + '-' + option.customerName)?.toLowerCase() === value
      );
      return match ? null : { passengerInvalid: true };
    };
  }

  private buildPassengerDisplay(data: any): string {
    return [
      data?.customerPersonName ?? '',
      data?.gender ?? '',
      data?.importance ?? '',
      data?.phone ?? '',
      data?.customerName ?? ''
    ].join('-');
  }


  onPassengerSelected(selectedPassengerName: string) {
    const selectedPassenger = this.PassengerList.find(
      data => data.customerPersonName +'-'+
              data.gender +'-'+
              data.importance +'-'+
              data.phone +'-'+
               data.customerName === selectedPassengerName
    );
  
    if (selectedPassenger) {
      this.selectedPassengerData = selectedPassenger;
      this.getPassengerID(selectedPassenger.customerPersonID,selectedPassenger.customerPersonName);
    }
  }
  
  getPassengerID(passengerID: any,passengerName:any) {
    this.passengerID=passengerID;
    this.passengerName=passengerName
    this.advanceTableForm.patchValue({primaryPassengerID:this.passengerID});
  }

  openAddPassenger(viewValue: boolean)
  {
    const dialogRef = this.dialog.open(FormDialogRPComponent, 
      {
        width:'50%',
        data: 
          {
            reservationID:this.ReservationID,
            customerGroupID:this.customerGroupID,
            view: viewValue
          }
      });
      dialogRef.afterClosed().subscribe((res: any) => {
        this.passengerloadData();
      })
  }
  
  passengerloadData() {
    this.passengerDetailsService.getTableData(this.ReservationID, this.SearchActivationStatus, this.PageNumber).subscribe(
      (data: PassengerDetails) => {
        this.advanceTablePassenger = data;
      },
      (error: HttpErrorResponse) => {
        this.advanceTablePassenger = null;
      }
    );
  }
  
  newDataAdded(msg: boolean) {
    this.newDataAddedEvent.emit(msg);
  }

  //------------Pickup City -----------------
  InitCity(PackageType:string)
  {
    if(PackageType === "Local Rate")
      {
        this._generalService.GetPickupAndDropOffCities(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
          data=>
          {
            this.CityList=data;
            this.advanceTableForm.controls['pickupCity'].setValidators([Validators.required,this.PCValidator(this.CityList)]);
            this.filteredCityOptions = this.advanceTableForm.controls['pickupCity'].valueChanges.pipe(
              startWith(""),
              map(value => this._filterCity(value || ''))
            ); 
          });
      }
    else if(PackageType === "Local Lumpsum Rate")
    {
      this._generalService.GetPickupAndDropOffCitiesForLocalLumpsum(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
        data=>
        {
          this.CityList=data;
          this.advanceTableForm.controls['pickupCity'].setValidators([Validators.required,this.PCValidator(this.CityList)]);
          this.filteredCityOptions = this.advanceTableForm.controls['pickupCity'].valueChanges.pipe(
            startWith(""),
            map(value => this._filterCity(value || ''))
          ); 
        });
    }

    else if(PackageType === "Local On Demand Rate")
    {
      this._generalService.GetPickupAndDropOffCitiesForLocalOnDemand(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
      data=>
      {
        this.CityList=data;
        this.advanceTableForm.controls['pickupCity'].setValidators([Validators.required,this.PCValidator(this.CityList)]);
        this.filteredCityOptions = this.advanceTableForm.controls['pickupCity'].valueChanges.pipe(
        startWith(""),
        map(value => this._filterCity(value || ''))
        ); 
      });
    }

    else if(PackageType === "Local Transfer Rate")
    {
      this._generalService.GetPickupAndDropOffCitiesForLocalTransfer(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
      data=>
      {
        this.CityList=data;
        this.advanceTableForm.controls['pickupCity'].setValidators([Validators.required,this.PCValidator(this.CityList)]);
        this.filteredCityOptions = this.advanceTableForm.controls['pickupCity'].valueChanges.pipe(
        startWith(""),
        map(value => this._filterCity(value || ''))
        ); 
      });
    }

    else if(PackageType === "Long Term Rental Rate")
    {
      this._generalService.GetPickupAndDropOffCitiesForLongTermRental(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
      data=>
      {
        this.CityList=data;
        this.advanceTableForm.controls['pickupCity'].setValidators([Validators.required,this.PCValidator(this.CityList)]);
        this.filteredCityOptions = this.advanceTableForm.controls['pickupCity'].valueChanges.pipe(
        startWith(""),
        map(value => this._filterCity(value || ''))
        ); 
      });
    }

    else if(PackageType === "Outstation Lumpsum Rate")
    {
      this._generalService.GetPickupAndDropOffCitiesForOutStationLumpsum(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
      data=>
      {
        this.CityList=data;
        this.advanceTableForm.controls['pickupCity'].setValidators([Validators.required,this.PCValidator(this.CityList)]);
        this.filteredCityOptions = this.advanceTableForm.controls['pickupCity'].valueChanges.pipe(
        startWith(""),
        map(value => this._filterCity(value || ''))
        ); 
      });
    }

    else if(PackageType === "Outstation OneWay Trip Rate")
    {
      this._generalService.GetPickupAndDropOffCitiesForOutStationOneWayTrip(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
      data=>
      {
        this.CityList=data;
        this.advanceTableForm.controls['pickupCity'].setValidators([Validators.required,this.PCValidator(this.CityList)]);
        this.filteredCityOptions = this.advanceTableForm.controls['pickupCity'].valueChanges.pipe(
        startWith(""),
        map(value => this._filterCity(value || ''))
        ); 
      });
    }

    else if(PackageType === "Outstation Round Trip Rate")
    {
      this._generalService.GetPickupAndDropOffCitiesForOutStationRoundTrip(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
      data=>
      {
        this.CityList=data;
        this.advanceTableForm.controls['pickupCity'].setValidators([Validators.required,this.PCValidator(this.CityList)]);
        this.filteredCityOptions = this.advanceTableForm.controls['pickupCity'].valueChanges.pipe(
        startWith(""),
        map(value => this._filterCity(value || ''))
        ); 
      });
    }
}

  private _filterCity(value: string): any {
    const filterValue = value.toLowerCase();
  //   if (!value || value.length < 3) {
  //   return [];   
  // }
    return this.CityList?.filter(
      customer => 
      {
        return customer.geoPointName.toLowerCase().includes(filterValue);
      }
    );
  }
  
  PCValidator(CityList: any[]): ValidatorFn {
      return (control: AbstractControl): ValidationErrors | null => {
        const value = control.value?.toLowerCase();
        const match = CityList.some(data =>(data.geoPointName.toLowerCase()) === value);
        return match ? null : { pickupCityInvalid: true };
      };
    }

  onCitySelected(selectedCityName: string) {
    const selectedCity = this.CityList.find(
      data => data.geoPointName === selectedCityName
    );
  
    if (selectedCity) {
      this.getCityID(selectedCity.geoPointID);
    }
  }

  getCityID(cityID: any) {
    const currentCityId = this.advanceTableForm?.value?.pickupCityID || this.cityID;
    const cityChanged = currentCityId != null && currentCityId !== '' && String(currentCityId) !== String(cityID);
    const keptLocation = cityChanged
      ? {
          name: this.advanceTableForm?.value?.serviceLocation,
          id: this.advanceTableForm?.value?.serviceLocationID
        }
      : null;
    this.cityID=cityID;
    this.advanceTableForm.patchValue({pickupCityID:this.cityID});
    if (cityChanged) {
      this.serviceLocationID = null;
      this.advanceTableForm.patchValue({
        serviceLocation: '',
        serviceLocationID: '',
        transferedLocationID: ''
      });
    }
    //this.InitGoogleAddress();
    //this.InitServiceLocation();
    this.InitServiceLocationBasedOnCity(keptLocation);
    this.pickupCitySet(this.cityID,this.packageType);
    //this.InitReservationInvoiceGSTDetails( this.customerID);
    //this.InitResrvationGSTForCityID(this.customerID,this.cityID);
    this.GetReservationCapping(this.customerGroupID,this.customerID,this.pickupDate,this.cityID,this.packageTypeID,this.vehicleID);
    // Recalculate drop-off time in case the user picked the city last; the
    // guard inside getETRDropOffTime skips the API call until every required
    // input is populated, so this is safe to call unconditionally.
    this.getETRDropOffTime();
    this.checkCustomerCategorySoldOutAlert(true);
  }

   //------------DropOff City -----------------
   InitDropOffCity(PackageType:string)
   {
    if(PackageType === 'Local Rate')
      {
        this._generalService.GetPickupAndDropOffCities(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
          data=>
          {
            this.DropOffCityList=data;
             this.advanceTableForm.controls['dropOffCity'].setValidators([this.DropCityValidator(this.DropOffCityList)]);
        this.filteredDropOffCityOptions = this.advanceTableForm.controls['dropOffCity'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterDropOffCity(value || ''))
        ); 
      });
      }
    else if(PackageType === 'Local Lumpsum Rate')
    {
      this._generalService.GetPickupAndDropOffCitiesForLocalLumpsum(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
        data=>
        {
          this.DropOffCityList=data;
           this.advanceTableForm.controls['dropOffCity'].setValidators([this.DropCityValidator(this.DropOffCityList)]);
        this.filteredDropOffCityOptions = this.advanceTableForm.controls['dropOffCity'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterDropOffCity(value || ''))
        ); 
      });
    }

    else if(PackageType === 'Local On Demand Rate')
    {
      this._generalService.GetPickupAndDropOffCitiesForLocalOnDemand(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
      data=>
      {
        this.DropOffCityList=data;
         this.advanceTableForm.controls['dropOffCity'].setValidators([this.DropCityValidator(this.DropOffCityList)]);
        this.filteredDropOffCityOptions = this.advanceTableForm.controls['dropOffCity'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterDropOffCity(value || ''))
        ); 
      });
    }

    else if(PackageType === 'Local Transfer Rate')
    {
      this._generalService.GetPickupAndDropOffCitiesForLocalTransfer(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
      data=>
      {
        this.DropOffCityList=data;
         this.advanceTableForm.controls['dropOffCity'].setValidators([this.DropCityValidator(this.DropOffCityList)]);
        this.filteredDropOffCityOptions = this.advanceTableForm.controls['dropOffCity'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterDropOffCity(value || ''))
        ); 
      });
    }

    else if(PackageType === 'Long Term Rental Rate')
    {
      this._generalService.GetPickupAndDropOffCitiesForLongTermRental(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
      data=>
      {
        this.DropOffCityList=data;
         this.advanceTableForm.controls['dropOffCity'].setValidators([this.DropCityValidator(this.DropOffCityList)]);
        this.filteredDropOffCityOptions = this.advanceTableForm.controls['dropOffCity'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterDropOffCity(value || ''))
        ); 
      });
    }

    else if(PackageType === 'Outstation Lumpsum Rate')
    {
      this._generalService.GetPickupAndDropOffCitiesForOutStationLumpsum(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
      data=>
      {
        this.DropOffCityList=data;
         this.advanceTableForm.controls['dropOffCity'].setValidators([this.DropCityValidator(this.DropOffCityList)]);
        this.filteredDropOffCityOptions = this.advanceTableForm.controls['dropOffCity'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterDropOffCity(value || ''))
        ); 
      });
    }

    else if(PackageType === 'Outstation OneWay Trip Rate')
    {
      this._generalService.GetPickupAndDropOffCitiesForOutStationOneWayTrip(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
      data=>
      {
        this.DropOffCityList=data;
         this.advanceTableForm.controls['dropOffCity'].setValidators([this.DropCityValidator(this.DropOffCityList)]);
        this.filteredDropOffCityOptions = this.advanceTableForm.controls['dropOffCity'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterDropOffCity(value || ''))
        ); 
      });
    }

    else if(PackageType === 'Outstation Round Trip Rate')
    {
      this._generalService.GetPickupAndDropOffCitiesForOutStationRoundTrip(this.contractID,this.packageID ||this.advanceTableForm.value.packageID).subscribe(
      data=>
      {
        this.DropOffCityList=data;
        this.advanceTableForm.controls['dropOffCity'].setValidators([this.DropCityValidator(this.DropOffCityList)]);
        this.filteredDropOffCityOptions = this.advanceTableForm.controls['dropOffCity'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterDropOffCity(value || ''))
        ); 
      });
    }
  }

  private _filterDropOffCity(value: string): any {
    const filterValue = value.toLowerCase();
  //   if (!value || value.length < 3) {
  //   return [];   
  // }
    return this.DropOffCityList?.filter(
      customer => 
      {
        return customer.geoPointName.toLowerCase().includes(filterValue);
      }
    );
  }

  DropCityValidator(DropOffCityList: any[]): ValidatorFn {
      return (control: AbstractControl): ValidationErrors | null => {
        if (!control.value) {
          return null; // No value to validate, return null (no error)
        }
        const value = control.value?.toLowerCase();
        const match = DropOffCityList.some(group => group.geoPointName.toLowerCase() === value);
        return match ? null : { dropOffCityInvalid: true };
      };
    }

  onDropCitySelected(selectedDropCityName: string) {
    const selectedDropCity = this.DropOffCityList.find(
      data => data.geoPointName === selectedDropCityName
    );
  
    if (selectedDropCity) {
      this.getDropOffCityID(selectedDropCity.geoPointID);
    }
  }
  
  getDropOffCityID(dropOffCityID: any) {
    this.dropOffCityID=dropOffCityID;
    this.advanceTableForm.patchValue({dropOffCityID:this.dropOffCityID});
    //this.InitDropOffGoogleAddress();
  }

  //------------ Vehicle -----------------
  InitVehicle(PackageType)
  {
    if (!this.contractID) {
      return;
    }

    const packageID = this.packageID || this.advanceTableForm.value.packageID;
    if (!packageID) {
      return;
    }

    if(PackageType === 'Local Rate')
      {
        this._generalService.GetVehicleBasedOnContractID(this.contractID, packageID).subscribe(
        data=>
        {
          this.applyVehicleList(data);
        });
      }

    else if(PackageType === 'Local Lumpsum Rate')
    {
      this._generalService.GetVehicleBasedOnContractIDForLocalLumpsum(this.contractID, packageID).subscribe(
      data=>
      {
        this.applyVehicleList(data);
      });
    }

    else if(PackageType === 'Local On Demand Rate')
    {
      this._generalService.GetVehicleBasedOnContractIDForLocalOnDemand(this.contractID, packageID).subscribe(
      data=>
      {
        this.applyVehicleList(data);
      });
    }

    else if(PackageType === 'Local Transfer Rate')
    {
      this._generalService.GetVehicleBasedOnContractIDForLocalTransfer(this.contractID, packageID).subscribe(
      data=>
      {
        this.applyVehicleList(data);
      });
    }

    else if(PackageType === 'Long Term Rental Rate')
    {
      this._generalService.GetVehicleBasedOnContractIDForLongTermRental(this.contractID, packageID).subscribe(
      data=>
      {
        this.applyVehicleList(data);
      });
    }

    else if(PackageType === 'Outstation Lumpsum Rate')
    {
      this._generalService.GetVehicleBasedOnContractIDForOutStationLumpsum(this.contractID, packageID).subscribe(
      data=>
      {
        this.applyVehicleList(data);
      });
    }

  else if(PackageType === 'Outstation OneWay Trip Rate')
  {
    this._generalService.GetVehicleBasedOnContractIDForOutStationOneWayTrip(this.contractID, packageID).subscribe(
    data=>
    {
      this.applyVehicleList(data);
    });
  }

  else if(PackageType === 'Outstation Round Trip Rate')
  {
    this._generalService.GetVehicleBasedOnContractIDForOutStationRoundTrip(this.contractID, packageID).subscribe(
    data=>
    {
      this.applyVehicleList(data);
    });
  }
}

  private applyVehicleList(data: any): void {
    this.VehicleList = this.toArray(data);
    const vehicleControl = this.advanceTableForm.controls['vehicle'];
    vehicleControl.setValidators([Validators.required, this.CValidator(this.VehicleList)]);
    this.filteredVehicleOptions = vehicleControl.valueChanges.pipe(
      startWith(vehicleControl.value || ''),
      map(value => this._filterVehicle(value || ''))
    );

    // Rematch saved vehicle to dropdown option labels (same pattern as package type).
    // Without this, edit mode shows the old label but CValidator marks it invalid.
    if (this.shouldUseEditPrefill() || this.getCurrentReservationID()) {
      this.normalizeLoadedVehicleLabel();
    }
    vehicleControl.updateValueAndValidity({ emitEvent: false });
  }

  private normalizeLoadedVehicleLabel(): void {
    if (!Array.isArray(this.VehicleList) || this.VehicleList.length === 0) {
      return;
    }

    const formValue = this.advanceTableForm.getRawValue() as Record<string, unknown>;
    const currentVehicleID = formValue['vehicleID'] ?? this.advanceTable?.vehicleID ?? this.vehicleID;
    const currentVehicleLabel = String(formValue['vehicle'] ?? this.advanceTable?.vehicle ?? '').trim();
    let matchedVehicle: any = null;

    if (!this.isEmptyId(currentVehicleID)) {
      matchedVehicle = this.VehicleList.find(
        (item: any) => String(item?.vehicleID) === String(currentVehicleID)
      );
    }

    if (!matchedVehicle && currentVehicleLabel) {
      const normalizedCurrentLabel = currentVehicleLabel.toLowerCase();
      matchedVehicle = this.VehicleList.find(
        (item: any) => String(item?.vehicle ?? '').trim().toLowerCase() === normalizedCurrentLabel
      );
    }

    if (!matchedVehicle && currentVehicleLabel) {
      const normalizedCurrentLabel = currentVehicleLabel.toLowerCase();
      matchedVehicle = this.VehicleList.find((item: any) => {
        const optionLabel = String(item?.vehicle ?? '').trim().toLowerCase();
        return optionLabel.includes(normalizedCurrentLabel) || normalizedCurrentLabel.includes(optionLabel);
      });
    }

    if (!matchedVehicle || this.isEmptyText(matchedVehicle.vehicle)) {
      return;
    }

    this.vehicleID = matchedVehicle.vehicleID;
    this.vehicleCategoryID = matchedVehicle.vehicleCategoryID;
    if (this.advanceTable) {
      this.advanceTable.vehicle = matchedVehicle.vehicle;
      this.advanceTable.vehicleID = matchedVehicle.vehicleID;
      this.advanceTable.vehicleCategoryID = matchedVehicle.vehicleCategoryID;
    }
    this.advanceTableForm.patchValue({
      vehicleID: matchedVehicle.vehicleID,
      vehicle: matchedVehicle.vehicle,
      vehicleCategoryID: matchedVehicle.vehicleCategoryID,
    }, { emitEvent: false });
  }

  private _filterVehicle(value: string): any {
    const filterValue = String(value ?? '').toLowerCase();
    return this.toArray(this.VehicleList).filter(
      (customer: any) => String(customer?.vehicle ?? '').toLowerCase().includes(filterValue)
    );
  }

  CValidator(VehicleList: any[]): ValidatorFn {
      return (control: AbstractControl): ValidationErrors | null => {
        const list = this.toArray(VehicleList);
        // While the car list is still loading, don't mark the saved edit value invalid.
        if (!list.length) {
          return null;
        }
        const value = String(control.value ?? '').trim().toLowerCase();
        if (!value) {
          return null;
        }
        const match = list.some(data =>
          String(data?.vehicle ?? '').trim().toLowerCase() === value
        );
        return match ? null : { vehicleInvalid: true };
      };
    }
  
  onCarSelected(selectedCarName: string) {
    const selectedCar = this.toArray(this.VehicleList).find(
      (data: any) => data.vehicle === selectedCarName
    );
  
    if (selectedCar) {
      this.getVehicleID(selectedCar.vehicleID, selectedCar.vehicleCategoryID, selectedCar.vehicle);
    }
  }

  getVehicleID(vehicleID: any, vehicleCategoryID: any, vehicleName?: string) {
    this.vehicleID = vehicleID;
    this.vehicleCategoryID = vehicleCategoryID;
    const resolvedVehicleName =
      vehicleName
      ?? this.toArray(this.VehicleList).find((v: any) => String(v?.vehicleID) === String(vehicleID))?.vehicle
      ?? '';
    this.advanceTableForm.patchValue({
      vehicleID: this.vehicleID,
      vehicleCategoryID: this.vehicleCategoryID,
      vehicle: resolvedVehicleName || this.advanceTableForm.get('vehicle')?.value,
    });
    this.getETRDropOffTime();
    this.GetReservationCapping(this.customerGroupID, this.customerID, this.pickupDate, this.cityID, this.packageTypeID, this.vehicleID);
    this.checkCustomerCategorySoldOutAlert(true);
  }

  //------------ Type -----------------
  InitPackageType(afterInit?: () => void){
    // Skip until a contract is known; otherwise the URL ends in "undefined"
    // and the backend returns 400 on page load.
    if (!this.contractID) { return; }
    this._generalService.getPackageTypeByContractID(this.contractID).subscribe(
      data=>
      {
        this.PackageTypeList=data;
         this.advanceTableForm.controls['packageType'].setValidators([Validators.required,this.DTValidator(this.PackageTypeList)]);
        this.filteredPackageTypeOptions = this.advanceTableForm.controls['packageType'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterPackageType(value || ''))
        );
        if (this.shouldUseEditPrefill()) {
          this.normalizeLoadedPackageTypeLabel();
        }
        if (afterInit) {
          afterInit();
        }
      });
  }

  private normalizeLoadedPackageTypeLabel(): void {
    if (!Array.isArray(this.PackageTypeList) || this.PackageTypeList.length === 0) {
      return;
    }

    const formValue = this.advanceTableForm.getRawValue() as Record<string, unknown>;
    const currentPackageTypeID = formValue['packageTypeID'] ?? this.advanceTable?.packageTypeID;
    const currentPackageTypeLabel = String(formValue['packageType'] ?? this.advanceTable?.packageType ?? '').trim();
    let matchedPackageType: any = null;

    if (!this.isEmptyId(currentPackageTypeID)) {
      matchedPackageType = this.PackageTypeList.find(
        (item: any) => String(item?.packageTypeID) === String(currentPackageTypeID)
      );
    }

    if (!matchedPackageType && currentPackageTypeLabel) {
      const normalizedCurrentLabel = currentPackageTypeLabel.toLowerCase();
      matchedPackageType = this.PackageTypeList.find(
        (item: any) => String(item?.packageType ?? '').trim().toLowerCase() === normalizedCurrentLabel
      );
    }

    if (!matchedPackageType && currentPackageTypeLabel) {
      const normalizedCurrentLabel = currentPackageTypeLabel.toLowerCase();
      matchedPackageType = this.PackageTypeList.find((item: any) => {
        const optionLabel = String(item?.packageType ?? '').trim().toLowerCase();
        return optionLabel.includes(normalizedCurrentLabel) || normalizedCurrentLabel.includes(optionLabel);
      });
    }

    if (!matchedPackageType || this.isEmptyText(matchedPackageType.packageType)) {
      return;
    }

    this.packageTypeID = matchedPackageType.packageTypeID;
    this.packageType = matchedPackageType.packageType;
    if (this.advanceTable) {
      this.advanceTable.packageType = matchedPackageType.packageType;
    }
    this.advanceTableForm.patchValue({
      packageTypeID: matchedPackageType.packageTypeID,
      packageType: matchedPackageType.packageType
    });
  }

//   private _filterPackageType(value: string): any {

//   const filterValue = (value || '').toLowerCase();
//   if (!filterValue || filterValue.length < 3) {
//     return [];
//   }
//   return this.PackageTypeList?.filter(customer =>
//     customer.packageType.toLowerCase().includes(filterValue)
//   );
// }

DTValidator(PackageTypeList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = String(control.value ?? '').toLowerCase();
      const match = (PackageTypeList || []).some(data =>
        String(data?.packageType ?? '').toLowerCase() === value
      );
      return match ? null : { packageTypeInvalid: true };
    };
  }

  private _filterPackageType(value: string): any {
    const filterValue = value.toLowerCase();
    return this.PackageTypeList?.filter(
      customer => 
      {
        return customer.packageType.toLowerCase().includes(filterValue);
      }
    );
  }
  
  onDTSelected(selectedDTName: string) {
    this.resetOtherFields();
    const selectedDT = this.PackageTypeList.find(
      data => data.packageType === selectedDTName
    );
  
    if (selectedDT) {
      this.getPackageTypeID(selectedDT.packageTypeID,selectedDT.packageType);
    }
  }
  
  getPackageTypeID(packageTypeID: any,packageType:any) {
    this.markDropOffScheduleForAutoRecalc();
    this.packageTypeID=packageTypeID;
    this.packageType=packageType;
    this.advanceTableForm.patchValue({packageTypeID:this.packageTypeID});
    this.InitPackage();
    this.ETRDropoffDateSet(packageType);
    this.changeDropOffDate(packageType);
    this.GetReservationCapping(this.customerGroupID,this.customerID,this.pickupDate,this.cityID,this.packageTypeID,this.vehicleID);
    this.checkCustomerCategorySoldOutAlert(true);
  }
  //----------DropOFFDate-------------

  changeDropOffDate(PackageType:any): void {
    if (this.shouldPreservePersistedDropOffOnAutoCalc()) {
      this.reapplyPersistedDropOffFromServerIfNeeded();
      return;
    }
    if (PackageType !== 'Local Rate') {
      this.advanceTableForm.controls['dropOffDate']?.setValue('');

    }
  }

  //------------ Package -----------------
  InitPackage()
  {   
    this._generalService.GetPackagesForReservation(this.packageTypeID || this.advanceTableForm.value.packageTypeID,this.advanceTableForm.value.packageType,this.contractID).subscribe(
      data=>
      {
        this.PackageList=data;
        this.advanceTableForm.controls['package'].setValidators([Validators.required,this.PValidator(this.PackageList)]);
        this.filteredPackageOptions = this.advanceTableForm.controls['package'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterPackage(value || ''))
        ); 
      });
  }
//   private _filterPackage(value: string): any {

//   const filterValue = (value || '').toLowerCase();

//   if (!filterValue || filterValue.length < 3) {
//     return [];
//   }
//   return this.PackageList?.filter(customer =>
//     customer.package.toLowerCase().includes(filterValue)
//   );
// }


  PValidator(PackageList: any[]): ValidatorFn {
      return (control: AbstractControl): ValidationErrors | null => {
        const value = String(control.value ?? '').toLowerCase();
        const match = (PackageList || []).some(data => String(data?.package ?? '').toLowerCase() === value);
        return match ? null : { packageInvalid: true };
      };
    }
  private _filterPackage(value: string): any {
    const filterValue = value.toLowerCase();
    return this.PackageList?.filter(
      customer => 
      {
        return customer.package.toLowerCase().includes(filterValue);
      }
    );
  }

  onPackageSelected(selectedPackageName: string) {
    const selectedPackage = this.PackageList.find(
      data => data.package === selectedPackageName
    );
  
    if (selectedPackage) {
      this.getPackageID(selectedPackage.packageID);
    }
  }
  
  getPackageID(packageID: any) {
    this.markDropOffScheduleForAutoRecalc();
    this.packageID=packageID;
    this.advanceTableForm.patchValue({packageID:this.packageID});
    // `this.advanceTable` is undefined in new-reservation mode; guard every
    // access so a missing record doesn't throw and abort the rest of this
    // function (which would leave downstream form state half-initialised).
    const fallbackPackageType = this.packageType || (this.advanceTable && this.advanceTable.packageType) || '';
    this.InitCity(fallbackPackageType);
    this.InitDropOffCity(fallbackPackageType);
    this.InitVehicle(this.packageType);
    // Re-enabled so Drop-off Time / ETR binds as soon as a Package is picked.
    // Previously only getVehicleID() triggered this, which meant the field
    // stayed blank until a vehicle was also selected.
    this.getETRDropOffTime();
  }

  //------------ PickupSpotType -----------------
  InitPickupSpotType(){
    this._generalService.GetGeoPointTypeForReservation().subscribe(
      data=>
      {
        this.PickupSpotTypeList=data;
        this.filteredPSTOptions = this.advanceTableForm.controls['pickupSpotType'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterPST(value || ''))
        ); 
      });
  }

  private _filterPST(value: string): any {
    const filterValue = value.toLowerCase();
    return this.PickupSpotTypeList?.filter(
      customer => 
      {
        return customer.geoPointType.toLowerCase().includes(filterValue);
      }
    );
  }

  onPSTSelected(selectedPSTName: string) {
    const selectedPST = this.PickupSpotTypeList.find(
      data => data.geoPointType === selectedPSTName
    );
  
    if (selectedPST) {
      this.getPSTID(selectedPST.geoPointTypeID,selectedPST.geoPointType);
    }
  }
  
  getPSTID(pickupSpotTypeID: any,pickupSpotType:any) {
    this.pickupSpotTypeID=pickupSpotTypeID;
    this.pickupSpotType=pickupSpotType;
    this.advanceTableForm.patchValue({pickupSpotTypeID:this.pickupSpotTypeID});
    this.InitPickupSpot();
  }

   //------------ PickupSpot -----------------
  InitPickupSpot(){
    // Skip until a pickup-spot type is selected; otherwise the URL ends in
    // "undefined" and the backend returns 400 on page load.
    if (!this.pickupSpotTypeID) { return; }
    this._generalService.GetPickupSpotForReservation(this.pickupSpotTypeID).subscribe(
      data=>
      {
        this.PickupSpotList = this.selectedCity
        ? data.filter(spot => spot.geoPointName.toLowerCase().includes(this.selectedCity.toLowerCase()))
        : data;
        this.filteredPSOptions = this.advanceTableForm.controls['pickupSpot'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterPSpot(value || ''))
        ); 
      });
  }

  private _filterPSpot(value: string): any {
    const filterValue = value.toLowerCase();
    return this.PickupSpotList?.filter(
      customer => 
      {
        return customer.geoPointName.toLowerCase().includes(filterValue);
      }
    );
  }

  onPSSelected(selectedPSName: string) {
    const selectedPS = this.PickupSpotList.find(
      data => data.geoPointName === selectedPSName
    );
  
    if (selectedPS) {
      this.getPSpotID(selectedPS.geoPointID);
    }
  }
  
  getPSpotID(pickupSpotID: any) {
    this.pickupSpotID=pickupSpotID;
    this.advanceTableForm.patchValue({pickupSpotID:this.pickupSpotID});
  }

  //------------ Service Location -----------------
  InitServiceLocationBasedOnCity(keptLocation?: { name: string; id: any } | null)
  { 
    if (!this.cityID) { return; }
    const requestedCityId = this.cityID;
    this._generalService.GetLocationBasedOnCity(this.cityID).subscribe(
      data=>
      {
        if (String(this.cityID) !== String(requestedCityId)) {
          return;
        }
        this.ServiceLocationList=data;
        if (keptLocation && (keptLocation.name || keptLocation.id)) {
          const match = (data || []).find((item) =>
            (keptLocation.id && Number(item.organizationalEntityID) === Number(keptLocation.id))
            || (keptLocation.name && String(item.organizationalEntityName || '').toLowerCase() === String(keptLocation.name).toLowerCase())
          );
          if (match) {
            this.serviceLocationID = match.organizationalEntityID;
            this.advanceTableForm.patchValue({
              serviceLocation: match.organizationalEntityName,
              serviceLocationID: match.organizationalEntityID,
              transferedLocationID: match.organizationalEntityID
            });
          }
        }
        this.advanceTableForm.controls['serviceLocation'].setValidators([Validators.required,this.SLValidator(this.ServiceLocationList)]);
        this.advanceTableForm.controls['serviceLocation'].updateValueAndValidity();
        this.filteredServiceLocationOptions = this.advanceTableForm.controls['serviceLocation'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterServiceLocationBasedOnCity(value || ''))
        ); 
      });
  }

  private _filterServiceLocationBasedOnCity(value: string): any {
    const filterValue = value.toLowerCase();
  //    if (!value || value.length < 3) {
  //   return [];   
  // }
    return this.ServiceLocationList?.filter(
      customer => 
      {
        return customer.organizationalEntityName.toLowerCase().includes(filterValue);
      }
    );
  }

  SLValidator(ServiceLocationList: any[]): ValidatorFn {
      return (control: AbstractControl): ValidationErrors | null => {
        const value = control.value?.toLowerCase();
        const match = ServiceLocationList?.some(data => (data.organizationalEntityName.toLowerCase()) === value);
        return match ? null : { serviceLocationeInvalid: true };
      };
    }
  
  onSLSelectedBasedOnCity(selectedSLName: string) {
    const selectedSL = this.ServiceLocationList.find(
      data => data.organizationalEntityName === selectedSLName
    );
  
    if (selectedSL) {
      this.getServiceLocationIDBasedOnCity(selectedSL.organizationalEntityID);
    }
  }

  getServiceLocationIDBasedOnCity(serviceLocationID: any) {
    this.serviceLocationID=serviceLocationID;
    this.advanceTableForm.patchValue({serviceLocationID:this.serviceLocationID});
    this.advanceTableForm.patchValue({transferedLocationID:this.serviceLocationID});
  }

  InitServiceLocation(){ 
    this._generalService.GetLocation().subscribe(
      data=>
      {
        this.ServiceLocationList=data;
        this.advanceTableForm.controls['serviceLocation'].setValidators([Validators.required,this.SLValidator(this.ServiceLocationList)]);
        this.filteredServiceLocationOptions = this.advanceTableForm.controls['serviceLocation'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterServiceLocation(value || ''))
        ); 
      });
  }

  private _filterServiceLocation(value: string): any {
    const filterValue = value.toLowerCase();
  //    if (!value || value.length < 3) {
  //   return [];   
  // }
    return this.ServiceLocationList?.filter(
      customer => 
      {
        return customer.organizationalEntityName.toLowerCase().includes(filterValue);
      }
    );
  }
  
  onSLSelected(selectedSLName: string) {
    const selectedSL = this.ServiceLocationList.find(
      data => data.organizationalEntityName === selectedSLName
    );
  
    if (selectedSL) {
      this.getServiceLocationID(selectedSL.organizationalEntityID);
    }
  }

  getServiceLocationID(serviceLocationID: any) {
    this.serviceLocationID=serviceLocationID;
    this.advanceTableForm.patchValue({serviceLocationID:this.serviceLocationID});
    this.advanceTableForm.patchValue({transferedLocationID:this.serviceLocationID});
  }

  valueSwitchForLoaction()
  {  

    if(this.advanceTableForm.value.serviceLocationBasedOnCity===true)
    {
      this.ifBlockService=false;
      this.advanceTableForm.controls["serviceLocation"].setValue('');
      this.InitServiceLocation();
    }
    if(this.advanceTableForm.value.serviceLocationBasedOnCity===false)
    {
      this.ifBlockService=true;
      this.advanceTableForm.controls["serviceLocation"].setValue('');
      this.InitServiceLocationBasedOnCity();
    }
  }

  GetServiceLocation(){ 
    this.reservationService.GetServiceLocation(this.reservationID).subscribe(
      data=>
      {
        this.ServiceLocationData=data;
        this.advanceTableForm.patchValue({serviceLocationID:this.ServiceLocationData.transferedLocationID});
        this.advanceTableForm.patchValue({serviceLocation:this.ServiceLocationData.transferedLocation});
      });
       
  }

  //------------ DropOffSpotType -----------------
  InitDropOffSpotType(){
    this._generalService.GetGeoPointTypeForReservation().subscribe(
      data=>
      {
        this.DropOffSpotTypeList=data;
        this.filteredDSTOptions = this.advanceTableForm.controls['dropOffSpotType'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterDST(value || ''))
        ); 
      });
  }

  private _filterDST(value: string): any {
    const filterValue = value.toLowerCase();
    return this.DropOffSpotTypeList?.filter(
      customer => 
      {
        return customer.geoPointType.toLowerCase().includes(filterValue);
      }
    );
  }

  onDropSTSelected(selectedDSTName: string) {
    const selectedDST = this.DropOffSpotTypeList.find(
      data => data.geoPointType === selectedDSTName
    );
  
    if (selectedDST) {
      this.getDSTID(selectedDST.geoPointTypeID,selectedDST.geoPointType);
    }
  }
  
  getDSTID(dropOffSpotTypeID: any,dropOffSpotType:any) {
    this.dropOffSpotTypeID=dropOffSpotTypeID;
    this.dropOffSpotType=dropOffSpotType;
    this.advanceTableForm.patchValue({dropOffSpotTypeID:this.dropOffSpotTypeID});
    this.InitDropOffSpot();
  }

   //------------ DropOffSpot -----------------
  InitDropOffSpot(){
    // Skip until a drop-off-spot type is selected; otherwise the URL ends
    // in "undefined" and the backend returns 400 on page load.
    if (!this.dropOffSpotTypeID) { return; }
    this._generalService.GetPickupSpotForReservation(this.dropOffSpotTypeID).subscribe(
      data=>
      {
        this.DropOffSpotList= this.selectedCity
        ? data.filter(spot => spot.geoPointName.toLowerCase().includes(this.selectedCity.toLowerCase()))
        : data;
        this.filteredDSOptions = this.advanceTableForm.controls['dropOffSpot'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterDSpot(value || ''))
        ); 
      });
  }

  private _filterDSpot(value: string): any {
    const filterValue = value.toLowerCase();
    return this.DropOffSpotList?.filter(
      customer => 
      {
        return customer.geoPointName.toLowerCase().includes(filterValue);
      }
    );
  }
  
  onDropSpotSelected(selectedDSName: string) {
    const selectedDS = this.DropOffSpotList.find(
      data => data.geoPointName === selectedDSName
    );
  
    if (selectedDS) {
      this.getDSpotID(selectedDS.geoPointID);
    }
  }

  getDSpotID(dropOffSpotID: any) {
    this.dropOffSpotID=dropOffSpotID;
    this.advanceTableForm.patchValue({dropOffSpotID:this.dropOffSpotID});
  }

   //------------ ReservationSource -----------------
   private readonly lockedReservationSources = [
     'CDP',
     'B2B Customer App',
     'B2B App',
     'B2C APP',
     'B2C App'
   ];

   get isLockedReservationSource(): boolean {
     return this.isReservationSourceLockedValue(
       this.advanceTableForm?.getRawValue()?.reservationSource
         ?? this.advanceTable?.reservationSource,
       this.advanceTableForm?.getRawValue()?.reservationSourceID
         ?? this.advanceTable?.reservationSourceID
     );
   }

   private isReservationSourceLockedValue(source: unknown, sourceId: unknown): boolean {
     const name = String(source ?? '').trim().toLowerCase();
     if (this.lockedReservationSources.some(item => item.toLowerCase() === name)) {
       return true;
     }
     return String(sourceId ?? '') === '26';
   }

   private applyLockedReservationSource(): void {
     const control = this.advanceTableForm?.get('reservationSource');
     if (!control) {
       return;
     }
     if (this.isLockedReservationSource) {
       control.disable({ emitEvent: false });
     } else {
       control.enable({ emitEvent: false });
     }
   }

   InitReservationSource(){
    this._generalService.GetReservationSource().subscribe(
      data=>
      {
        this.ReservationSourceList=data;
        this.filteredReservationSourceOptions = this.advanceTableForm.controls['reservationSource'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterReservationSource(value || ''))
        );
        this.applyLockedReservationSource();
      });
  }

  private _filterReservationSource(value: string): any {
    const filterValue = value.toLowerCase();
    return this.ReservationSourceList?.filter(
      customer => 
      {
        return customer.reservationSource.toLowerCase().includes(filterValue);
      }
    );
  }
  
  onRSSelected(selectedRSName: string) {
    if (this.isLockedReservationSource) {
      return;
    }
    const selectedRS = this.ReservationSourceList.find(
      data => data.reservationSource === selectedRSName
    );
  
    if (selectedRS) {
      this.getReservationSourceID(selectedRS.reservationSourceID);
    }
  }

  getReservationSourceID(reservationSourceID: any) {
    if (this.isLockedReservationSource) {
      return;
    }
    this.reservationSourceID=reservationSourceID;
    this.advanceTableForm.patchValue({reservationSourceID:this.reservationSourceID});
  }

public PostGoogleAddress(): void
{
  this.googlePlacesForm.patchValue({geoLocation:this.googlePlacesForm.value.latitude
    +
     ',' +
     this.googlePlacesForm.value.longitude
 });
  this.reservationService.addGoogleAddress(this.googlePlacesForm.value)  
  .subscribe(
  response => 
  {
    
  },
  error =>
  {
   
      }
)
}

private validateSecurityGuardSection(form: Record<string, unknown>): boolean {
  if (!form.securityGuardInfoNotReceived && this.isEmptyId(form.securityGuardID)) {
    Swal.fire({ title: '', text: 'Select a security guard or check Security Guard Info Not Received.', icon: 'warning' });
    return false;
  }
  if (!form.securityGuardPickupInfoNotReceived) {
    if (this.isEmptyId(form.securityGuardPickupCityID)) {
      Swal.fire({ title: '', text: 'Security guard pickup city is required.', icon: 'warning' });
      return false;
    }
    if (!form.securityGuardPickupIsTimeNotConfirmed && this.isEmptyValue(form.securityGuardPickupTime)) {
      Swal.fire({ title: '', text: 'Security guard pickup time is required (or select TNC).', icon: 'warning' });
      return false;
    }
    if (this.isEmptyText(form.securityGuardPickupAddress)) {
      Swal.fire({ title: '', text: 'Security guard pickup address is required.', icon: 'warning' });
      return false;
    }
    if (!this.isValidLatLong(form.securityGuardPickupAddressLatLong)) {
      Swal.fire({ title: '', text: 'Select a valid security guard pickup address from the list.', icon: 'warning' });
      return false;
    }
  }
  if (!form.securityGuardDropOffInfoNotReceived) {
    if (this.isEmptyId(form.securityGuardDropOffCityID)) {
      Swal.fire({ title: '', text: 'Security guard drop-off city is required.', icon: 'warning' });
      return false;
    }
    if (!form.securityGuardDropOffIsTimeNotConfirmed && this.isEmptyValue(form.securityGuardDropOffTime)) {
      Swal.fire({ title: '', text: 'Security guard drop-off time is required (or select TNC).', icon: 'warning' });
      return false;
    }
    if (this.isEmptyText(form.securityGuardDropOffAddress)) {
      Swal.fire({ title: '', text: 'Security guard drop-off address is required.', icon: 'warning' });
      return false;
    }
    if (!this.isValidLatLong(form.securityGuardDropOffAddressLatLong)) {
      Swal.fire({ title: '', text: 'Select a valid security guard drop-off address from the list.', icon: 'warning' });
      return false;
    }
  }
  return true;
}

private setupSecurityGuardFieldValidators(): void {
  const guardControl = this.advanceTableForm.get('doesThisReservationContainSecurityGuard');
  const detailsControl = this.advanceTableForm.get('securityGuardDetails');
  if (!guardControl) {
    return;
  }
  if (detailsControl) {
    detailsControl.setValidators([Validators.maxLength(500)]);
    detailsControl.updateValueAndValidity({ emitEvent: false });
  }
  const syncDetailsEnabled = (contains: unknown) => {
    if (!detailsControl) {
      return;
    }
    const yes = this.toReservationBool(contains);
    if (yes) {
      detailsControl.enable({ emitEvent: false });
    } else {
      detailsControl.setValue(null, { emitEvent: false });
      detailsControl.disable({ emitEvent: false });
    }
  };
  syncDetailsEnabled(guardControl.value);
  guardControl.valueChanges.subscribe((value) => syncDetailsEnabled(value));
  this.setupLocationOutAnchorWatchers();
}

/** Recalc location-out when security guard pickup (or guard on/off) changes. */
private setupLocationOutAnchorWatchers(): void {
  const keys = [
    'doesThisReservationContainSecurityGuard',
    'securityGuardPickupDate',
    'securityGuardPickupTime',
    'securityGuardPickupInfoNotReceived',
    'securityGuardPickupIsTimeNotConfirmed',
  ];
  keys.forEach((key) => {
    this.advanceTableForm.get(key)?.valueChanges.subscribe(() => {
      if (this.isLoadingdata) {
        return;
      }
      this.recalculateLocationOutFromPickupAnchor();
    });
  });
}

/**
 * Location out = anchor pickup datetime minus customer interval (or 90 min).
 * Anchor: SG pickup date + time when guard is on and pickup info is received; else guest pickup.
 */
private resolveLocationOutAnchorDateTime(fallbackGuestTime?: unknown): Date | null {
  const raw = this.advanceTableForm.getRawValue() as Record<string, unknown>;

  const pickupInr = this.toReservationBool(raw.securityGuardPickupInfoNotReceived);
  if (this.isSecurityGuardEnabled() && !pickupInr && !this.isEmptyValue(raw.securityGuardPickupDate)) {
    const sgTnc = this.toReservationBool(raw.securityGuardPickupIsTimeNotConfirmed);
    const sgTime = sgTnc ? null : raw.securityGuardPickupTime;
    if (sgTnc || !this.isEmptyValue(sgTime)) {
      const sgAnchor = this.combinePassengerDateAndTime(raw.securityGuardPickupDate, sgTime);
      if (sgAnchor) {
        return sgAnchor;
      }
    }
  }

  let guestTime = raw.pickupTime;
  if (this.isEmptyValue(guestTime) && fallbackGuestTime != null && fallbackGuestTime !== '') {
    guestTime = fallbackGuestTime;
  }
  return this.combinePassengerDateAndTime(raw.pickupDate, guestTime);
}

recalculateLocationOutFromPickupAnchor(fallbackGuestTime?: unknown): void {
  if (!this.isLoadingdata) {
    this.markDropOffScheduleForAutoRecalc();
  }
  const anchor = this.resolveLocationOutAnchorDateTime(fallbackGuestTime);
  if (!anchor || Number.isNaN(anchor.getTime())) {
    return;
  }
  const intervalMinutes =
    this.locationOutIntervalInMinutes !== 0 && this.locationOutIntervalInMinutes != null
      ? this.locationOutIntervalInMinutes
      : 90;
  const locOutDateTime = new Date(anchor);
  locOutDateTime.setMinutes(locOutDateTime.getMinutes() - intervalMinutes);
  this.advanceTableForm.patchValue({
    locationOutDate: locOutDateTime,
    locationOutTime: locOutDateTime,
  }, { emitEvent: false });
  if (!this.shouldPreservePersistedDropOffOnAutoCalc()) {
    this.getETRDropOffTime();
  } else {
    this.reapplyPersistedDropOffFromServerIfNeeded();
  }
}

private applyCustomerCategoryFromRow(row: CustomerCustomerGroupDropDown | undefined): void {
  this.selectedCustomerCategory = (row?.customerCategory || '').trim();
}

private syncCustomerCategoryFromCurrentCustomerId(): void {
  const id = this.customerID || this.advanceTableForm?.value?.customerID;
  if (!id || !this.CustomerCustomerGroupList?.length) {
    return;
  }
  const row = this.CustomerCustomerGroupList.find((c) => c.customerID === id);
  this.applyCustomerCategoryFromRow(row);
}

private applyStaticRequiredValidators(): void {
  ['tripType', 'pickupDate', 'pickupAddressDetails', 'pickupAddress'].forEach((name) => {
    const control = this.advanceTableForm.get(name);
    if (control) {
      control.addValidators(Validators.required);
      control.updateValueAndValidity({ emitEvent: false });
    }
  });
  if (!this.isTNCSelected) {
    const pickupTimeControl = this.advanceTableForm.get('pickupTime');
    pickupTimeControl?.addValidators(Validators.required);
    pickupTimeControl?.updateValueAndValidity({ emitEvent: false });
  }
}

private reservationFormValue(): Record<string, unknown> {
  return this.advanceTableForm.getRawValue() as Record<string, unknown>;
}

private resolveCustomerFieldControlKey(fieldName: string): string | undefined {
  const targetFieldName = String(fieldName ?? '').trim();
  if (!targetFieldName) {
    return undefined;
  }

  if (this.advanceTableForm.controls[targetFieldName]) {
    return targetFieldName;
  }

  const normalizedTarget = targetFieldName.toLowerCase();
  return Object.keys(this.advanceTableForm.controls).find(
    key => key.trim().toLowerCase() === normalizedTarget
  );
}

private getCustomerFieldValue(fieldName: string): unknown {
  const controlKey = this.resolveCustomerFieldControlKey(fieldName);
  if (controlKey) {
    return this.advanceTableForm.controls[controlKey]?.value;
  }

  const targetFieldName = String(fieldName ?? '').trim();
  if (!targetFieldName) {
    return undefined;
  }

  const formValue = this.reservationFormValue();
  if (Object.prototype.hasOwnProperty.call(formValue, targetFieldName)) {
    return formValue[targetFieldName];
  }

  const normalizedTarget = targetFieldName.toLowerCase();
  const rawKey = Object.keys(formValue).find(
    key => key.trim().toLowerCase() === normalizedTarget
  );
  return rawKey ? formValue[rawKey] : undefined;
}

private setCustomerFieldValue(fieldName: string, value: unknown): void {
  const controlKey = this.resolveCustomerFieldControlKey(fieldName);
  if (controlKey) {
    this.advanceTableForm.controls[controlKey].setValue(value ?? '');
  }
}

private isEmptyId(value: unknown): boolean {
  return value === null || value === undefined || value === '' || value === 0 || value === '0';
}

private isEmptyText(value: unknown): boolean {
  return value === null || value === undefined || String(value).trim() === '';
}

private isEmptyValue(value: unknown): boolean {
  return this.isEmptyId(value);
}

private isValidLatLong(value: unknown): boolean {
  const text = String(value ?? '').trim().replace(/[()]/g, '');
  if (!text) {
    return false;
  }
  const parts = text.split(',').map((part) => part.trim());
  if (parts.length < 2) {
    return false;
  }
  const lat = Number(parts[0]);
  const lng = Number(parts[1]);
  return Number.isFinite(lat) && Number.isFinite(lng)
    && lat >= -90 && lat <= 90
    && lng >= -180 && lng <= 180;
}

private formatLatLongFromApi(raw: unknown): string {
  return this.normalizeSavedAddressLatLong(raw) || '';
}

private toReservationBool(value: unknown): boolean {
  return value === true || value === 1 || value === '1' || value === 'true';
}

private coerceApiDate(value: unknown): Date | null {
  if (value == null || value === '') {
    return null;
  }
  const parsed = moment(value);
  return parsed.isValid() ? parsed.toDate() : null;
}

private coerceApiDateTime(value: unknown): Date | null {
  if (value == null || value === '') {
    return null;
  }
  const parsed = moment(value);
  return parsed.isValid() ? parsed.toDate() : null;
}

/** Drop-off time from API is often separate date + time columns; merge for the datetime picker. */
private coerceReservationDropOffDateTime(dropOffDate: unknown, dropOffTime: unknown): Date | null {
  const combined = this.combinePassengerDateAndTime(dropOffDate, dropOffTime);
  if (combined) {
    return combined;
  }
  return this.coerceApiDateTime(dropOffTime) ?? this.coerceApiDate(dropOffDate);
}

/** Security guard stores date and time in separate DB columns; merge for pickers on reopen. */
private coerceSecurityGuardScheduleDateTime(stopDate: unknown, stopTime: unknown): Date | null {
  const combined = this.combinePassengerDateAndTime(stopDate, stopTime);
  if (combined) {
    return combined;
  }
  return this.coerceApiDateTime(stopTime) ?? this.coerceApiDate(stopDate);
}

private normalizeSavedAddressLatLong(raw: unknown): string | null {
  const text = String(raw ?? '').trim();
  if (!text) {
    return null;
  }

  if (text.includes(',') && !text.toUpperCase().includes('POINT')) {
    const parts = text.split(',').map((part) => part.trim());
    if (parts.length >= 2) {
      const normalized = `${parts[0]},${parts[1]}`;
      if (this.isValidLatLong(normalized)) {
        return normalized;
      }
    }
  }

  const cleaned = text.replace(/[()]/g, '').trim();
  const pointParts = cleaned.split(/\s+/).filter(Boolean);
  if (pointParts.length >= 3 && pointParts[0].toUpperCase() === 'POINT') {
    const lng = pointParts[1];
    const lat = pointParts[2];
    const normalized = `${lat},${lng}`;
    if (this.isValidLatLong(normalized)) {
      return normalized;
    }
  }

  return null;
}

private isGstForBillingUnset(value: unknown): boolean {
  const text = String(value ?? '').trim();
  return text === '' || text.toLowerCase() === '--select--';
}

public validateReservationForm(): boolean {
  if (this.isPickupCorrectionView()) {
    const isValid = this.validatePickupCorrectionOnly();
    if (!isValid) {
      this.advanceTableForm.markAllAsTouched();
    }
    return isValid;
  }
  const isValid = this.CustomerDetails()
    && this.PickupDetails()
    && this.OtherDetails()
    && this.validateCustomerSpecificFields();
  if (!isValid) {
    this.advanceTableForm.markAllAsTouched();
    return false;
  }
  if (this.advanceTableForm.invalid) {
    this.advanceTableForm.markAllAsTouched();
    Swal.fire({
      title: '',
      text: 'Please complete all required fields correctly before saving.',
      icon: 'warning',
    });
    return false;
  }
  return true;
}

public OtherDetails(): boolean {
  const form = this.reservationFormValue();
  if (this.isEmptyText(form.ticketNumber)) {
    Swal.fire({
      title: '',
      text: 'Please Select Ticket Number.',
      icon: 'warning',
    });
    return false;
  }
  if (this.isEmptyText(form.reservationSource)) {
    Swal.fire({
      title: '',
      text: 'Please Select Reservation Source.',
      icon: 'warning',
    });
    return false;
  }

  if (this.isEmptyText(form.modeOfPayment)) {
    Swal.fire({
      title: '',
      text: 'Please Select Payment Mode.',
      icon: 'warning',
    });
    return false;
  }
  // if (this.advanceTableForm.value.reservationSourceDetail == "") {
  //   Swal.fire({
  //     title: '',
  //     text: 'Please Select Reservation Source Detail.',
  //     icon: 'warning',
  //   });
  //   return false;
  // }
  // if (this.advanceTableForm.value.referenceNumber == "") {
  //   Swal.fire({
  //     title: '',
  //     text: 'Please Select Reference Number.',
  //     icon: 'warning',
  //   });
  //   return false;
  // }
  return true;
}
public PickupDetails(): boolean {
  const form = this.reservationFormValue();

  if (this.isEmptyValue(form.pickupDate)) {
    Swal.fire({
      title: '',
      text: 'Please Select Pickup Date.',
      icon: 'warning',
    });
    return false;
  }
  if (!this.isTNCSelected && this.isEmptyValue(form.pickupTime)) {
    Swal.fire({
      title: '',
      text: 'Please Select Pickup Time.',
      icon: 'warning',
    });
    return false;
  }
  if (this.isEmptyId(form.packageTypeID) || this.isEmptyText(form.packageType)) {
    Swal.fire({
      title: '',
      text: 'Please Select Duty Type.',
      icon: 'warning',
    });
    return false;
  }
  if (this.isEmptyId(form.packageID) || this.isEmptyText(form.package)) {
    Swal.fire({
      title: '',
      text: 'Please Select Package.',
      icon: 'warning',
    });
    return false;
  }

  if (this.isEmptyId(form.pickupCityID) || this.isEmptyText(form.pickupCity)) {
    Swal.fire({
      title: '',
      text: 'Please Select Pickup City.',
      icon: 'warning',
    });
    return false;
  }
  if (this.isEmptyId(form.vehicleID) || this.isEmptyText(form.vehicle)) {
    Swal.fire({
      title: '',
      text: 'Please Select Vehicle.',
      icon: 'warning',
    });
    return false;
  }
  if (this.isEmptyText(form.pickupAddress)) {
    Swal.fire({
      title: '',
      text: 'Please Select Pickup Address.',
      icon: 'warning',
    });
    return false;
  }
  if (!this.isValidLatLong(form.pickupAddressLatLong)) {
    Swal.fire({
      title: '',
      text: 'Pickup Geo Location is mandatory. Please select a valid address from the list so latitude and longitude are set.',
      icon: 'warning',
    });
    return false;
  }
  if (this.isEmptyText(form.pickupAddressDetails)) {
    Swal.fire({
      title: '',
      text: 'Pickup Address Details i.e Street/Flat No./Flight No./Train No. is mandatory.',
      icon: 'warning',
    });
    return false;
  }
  if (this.isEmptyId(form.serviceLocationID) || this.isEmptyText(form.serviceLocation)) {
    Swal.fire({
      title: '',
      text: 'Please Select Service Location.',
      icon: 'warning',
    });
    return false;
  }
  if (form.doesThisReservationContainSecurityGuard === true && !this.validateSecurityGuardSection(form)) {
    return false;
  }
  if (this.isEmptyText(form.tripType)) {
    Swal.fire({
      title: '',
      text: 'Please Select Trip Type.',
      icon: 'warning',
    });
    return false;
  }
  if (this.hideLocationOutDateTime) {
    if (this.isEmptyValue(form.locationOutDate)) {
      Swal.fire({
        title: '',
        text: 'Please Select Location Out Date.',
        icon: 'warning',
      });
      return false;
    }
    if (this.isEmptyValue(form.locationOutTime)) {
      Swal.fire({
        title: '',
        text: 'Please Select Location Out Time.',
        icon: 'warning',
      });
      return false;
    }
  }
  // if (this.advanceTableForm.value.pickupPriorityOrder === 0) {
  //   Swal.fire({
  //     title: '',
  //     text: 'Please Select Pickup Priority Order.',
  //     icon: 'warning',
  //   });
  //   return false;
  // }
  return true;
}
public CustomerDetails(): boolean {
  const form = this.reservationFormValue();
  if (this.isEmptyId(form.customerTypeID)) {
    Swal.fire({
      title: '',
      text: 'Please Select Customer Type.',
      icon: 'warning',
    });
    return false;
  }
  if (this.isEmptyId(form.customerID)) {
    Swal.fire({
      title: '',
      text: 'Please Select Customer Customer Group.',
      icon: 'warning',
    });
    return false;
  }
  if (this.isEmptyId(form.primaryBookerID) || this.isEmptyText(form.booker)) {
    Swal.fire({
      title: '',
      text: 'Please Select Booker.',
      icon: 'warning',
    });
    return false;
  }
  if (this.isEmptyId(form.primaryPassengerID) || this.isEmptyText(form.passenger)) {
    Swal.fire({
      title: '',
      text: 'Please Select Passenger.',
      icon: 'warning',
    });
    return false;
  }
  if (!this.dropOffDateIsOnOrAfterPickup(form)) {
    Swal.fire({
      title: '',
      text: 'Drop-off date cannot be earlier than the pickup date.',
      icon: 'warning',
    });
    return false;
  }
  return true;
}

public validateCustomerSpecificFields(): boolean {
  for (const field of this.toArray<CustomerReservationFields>(this.CustomerExtraFieldList)) {
    if (field?.isMandatory) 
    {
      const value = this.getCustomerFieldValue(field.fieldName);
      if (this.isEmptyText(value)) {
        Swal.fire({
          title: '',
          text: `Please fill in ${field.fieldName}.`,
          icon: 'warning',
        });
        return false;
      }
    }
  }
  return true;
}
  navigateToControlPanel(reservationID?: number) {
    const queryParams = reservationID
      ? { reservationID: this._generalService.encrypt(String(reservationID)) }
      : undefined;
    this.router.navigate(['/controlPanelDesign'], { queryParams });
    Swal.close();
  }

  public Put(): void
  {
    const csfPayload = this.buildCustomerSpecificFieldsPayload();
    this.applyCustomerSpecificFieldsToForm(csfPayload);
    const raw = this.advanceTableForm.getRawValue();
    this.advanceTableForm.patchValue({isTimeNotConfirmed:this.isTNCSelected});
    if(!raw.dropOffPriorityOrder)
        {
          this.advanceTableForm.patchValue({dropOffPriorityOrder:0});
        }
    if(raw.customerConfigurationInvoicingID !== 0)
    {
      this.advanceTableForm.patchValue({customerConfigurationInvoicingID:this.customerConfigurationInvoicingID});
    }
    else
    {
      this.advanceTableForm.patchValue({customerConfigurationInvoicingID:0});
    }
    const saveBody = this.buildReservationSaveBody(csfPayload);
    this.reservationService.update(saveBody)  
    .pipe(
      switchMap((response) =>
        this.persistCustomerSpecificFields(response?.reservationID).pipe(
          map(() => response),
          catchError((err) => this.testBookingMode ? of(response) : throwError(() => err))
        )
      )
    )
    .subscribe(
    response => 
    {
      this.showNotification(
        'snackbar-success',
        'Reservation Updated...!!!',
        'bottom',
        'center'
      );
      this.reservationNo=response.reservationID
      if (this.testBookingMode) {
        this.testBookingSaved.emit(this.reservationNo);
        this.resolveSoftCapSaveHooks();
        return;
      }
      this.resolveSoftCapSaveHooks();
      Swal.fire({
        title: '',
        text: 'Reservation - '+ this.reservationNo+' updated. You can add further details from booking details section.',
        icon: 'warning',
        showCancelButton: true,
        showConfirmButton: true,
        showDenyButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        denyButtonColor: '#6c757d',
        confirmButtonText: 'Add Details',
        cancelButtonText:'Reservation List',
        denyButtonText: 'Control Panel'
      // footer: '<button color="primary" (click)="takeMeOnBookingDetails()">Add Details</button><button tabindex="-1"  (click)="takeMeOnDashboard()">Reservation List</button>'
      }).then((result) => {
        if (result.isConfirmed) 
        {
          this.takeMeToReservationEditForm(response.customerGroupID,response.reservationID,response.reservationGroupID);
        }
        else if (result.isDenied) 
        {
          this.navigateToControlPanel(response.reservationID ?? this.reservationNo);
        } 
        else if (result.isDismissed) 
        {
          this.takeMeToReservationList(response);
        }
      });

      // this.advanceTableForm.reset();
      // this.ImagePath='';
      // window.location.reload();
       //this._generalService.sendUpdate('QualificationCreate:QualificationView:Success');//To Send Updates  
    
    },
    error =>
    {
      this.rejectSoftCapSaveHooks(error);
      // The API now reports partial saves (e.g. stops/passenger rows rolled
      // back) as a structured error - show its message when available.
      this.showNotification(
        'snackbar-danger',
        this.extractReservationSaveError(error),
        'bottom',
        'center'
      );
      // this._generalService.sendUpdate('QualificationAll:QualificationView:Failure');//To Send Updates  
    }
  )
  }

  private extractReservationSaveError(error: any): string {
    const body = error?.error;
    if (body?.message) {
      const message = String(body.message).replace(/^Failure:\s*/i, '').trim();
      return message || String(body.message);
    }
    if (body?.title && body?.detail) {
      return `${body.title}: ${body.detail}`;
    }
    if (body?.title) {
      return String(body.title);
    }
  if (body?.errors && typeof body.errors === 'object') {
      const parts = Object.keys(body.errors)
        .map((key) => {
          const val = body.errors[key];
          return Array.isArray(val) ? val.join(' ') : String(val);
        })
        .filter((p) => p.trim());
      if (parts.length) {
        return parts.join(' ');
      }
    }
    if (typeof body === 'string' && body.trim()) {
      return body.trim();
    }
  if (error?.message) {
      return String(error.message);
    }
    return 'Operation Failed.....!!!';
  }

  public PutForReservationEdit(): void
  { 
    const csfPayload = this.buildCustomerSpecificFieldsPayload();
    this.applyCustomerSpecificFieldsToForm(csfPayload);
    this.advanceTableForm.patchValue({isTimeNotConfirmed:this.isTNCSelected});
    if(!this.advanceTableForm.value.dropOffPriorityOrder)
          {
            this.advanceTableForm.patchValue({dropOffPriorityOrder:0});
          }
    if(this.advanceTableForm.value.customerConfigurationInvoicingID !== 0)
    {
      this.advanceTableForm.patchValue({customerConfigurationInvoicingID:this.customerConfigurationInvoicingID});
    }
    else
    {
      this.advanceTableForm.patchValue({customerConfigurationInvoicingID:0});
    }
    const saveBody = this.buildReservationSaveBody(csfPayload);
    this.reservationService.updateReservationEdit(saveBody)  
    .pipe(
      switchMap((response) => {
        const reservationID = response?.reservationID
          ?? this.advanceTableForm.value.reservationID
          ?? this.ReservationID;
        // Save CSF via direct SQL endpoint AFTER booking update so ReservationProc
        // cannot wipe/overwrite CustomerSpecificFields.
        return this.persistCustomerSpecificFields(reservationID).pipe(map(() => response));
      })
    )
    .subscribe(
    response => 
    {
      //this.dialogRef.close();
      this.showNotification(
        'snackbar-success',
        'Reservation Updated...!!!',
        'bottom',
        'center'
      );
      const reservationID = response?.reservationID ?? this.advanceTableForm.value.reservationID ?? this.ReservationID;
      const reservationGroupID = response?.reservationGroupID ?? this.advanceTableForm.value.reservationGroupID ?? this.reservationGroupID;
      const customerGroupID = response?.customerGroupID ?? this.advanceTableForm.value.customerGroupID ?? this.customerGroupID;

      this.reservationNo = reservationID;
      this.resolveSoftCapSaveHooks();
      Swal.fire({
        title: '',
        text: 'Reservation - ' + this.reservationNo + ' updated. You can add further details from booking details section.',
        icon: 'warning',
        showCancelButton: true,
        showConfirmButton: true,
        showDenyButton: true,
        confirmButtonColor: '#3085d6',
        cancelButtonColor: '#d33',
        denyButtonColor: '#6c757d',
        confirmButtonText: 'Add Details',
        cancelButtonText: 'Reservation List',
        denyButtonText: 'Control Panel'
      }).then((result) => {
        if (result.isConfirmed) {
          this.takeMeToReservationEditForm(customerGroupID, reservationID, reservationGroupID);
        } else if (result.isDenied) {
          this.navigateToControlPanel(reservationID);
        } else if (result.isDismissed) {
          this.takeMeToReservationList({ reservationGroupID });
        }
      });
    },
    error =>
    {
      this.rejectSoftCapSaveHooks(error);
      this.showNotification(
        'snackbar-danger',
        this.extractReservationSaveError(error),
        'bottom',
        'center'
      );
      // this._generalService.sendUpdate('QualificationAll:QualificationView:Failure');//To Send Updates  
    }
  )
  }

  public Post(): void
  {
    this.reservationService.update(this.advanceTableForm.getRawValue())  
    .subscribe(
    response => 
    {
      this.dialogRef.close();
      this.showNotification(
        'snackbar-success',
        'Reservation Updated...!!!',
        'bottom',
        'center'
      );       
    },
    error =>
    {
      this.showNotification(
        'snackbar-danger',
        'Operation Failed...!!!',
        'bottom',
        'center'
      );
     //this._generalService.sendUpdate('PaymentCycleAll:PaymentCycleView:Failure');//To Send Updates  
    }
  )
  }

  takeMeToReservationList(response:any)
  {
    // this.router.navigate(['/controlPanelDesign']);
    const encryptedReservationGroupID = encodeURIComponent(this._generalService.encrypt(response.reservationGroupID.toString()));
    this.router.navigate(['/reservationGroupDetails'],{ queryParams: {
      reservationGroupID: encryptedReservationGroupID,
      // reservationGroupID:response.reservationGroupID,
      // formName:'fromControlPanel',
      // customerID:response.customerID,
      // customerName:response.customerName,
      // customerGroupID:response.customerGroupID,
      // customerTypeID:response.customerTypeID,
      // customerType:response.customerType,
      // primaryBookerID:response.primaryBookerID,
      // primaryBooker:response.primaryBooker,
      // gender:response.gender,
      // importance:response.importance,
      // phone:response.phone,
      // customerDepartment:response.customerDepartment,
      // customerDesignation:response.customerDesignation,
      // customerForBooker:response.customerForBooker
      type:'edit',
    }});
  }

  takeMeToReservationEditForm(customerGroupID:any,reservationID:any,reservationGroupID:any)
  {
    const encryptedReservationGroupID = encodeURIComponent(this._generalService.encrypt(reservationGroupID.toString()));
    const encryptedReservationID = encodeURIComponent(this._generalService.encrypt(reservationID.toString()));
    const encryptedCustomerGroupID = encodeURIComponent(this._generalService.encrypt(customerGroupID.toString()));
    this.router.navigate(['/newForm'], { queryParams: {
      
      reservationID:encryptedReservationID,     
      reservationGroupID: encryptedReservationGroupID ,
      customerGroupID:encryptedCustomerGroupID                 
    } });
    //window.open(this._generalService.FormURL+ url, '_blank');
  }

  onFormSubmit(event: Event): void {
    event.preventDefault();
  }

  navigateToNewForms() {
    // Guard against the silent-failure case: if the reservation hasn't been
    // saved yet (or route params didn't populate), these three ids are
    // undefined and calling `.toString()` on undefined throws a TypeError
    // that Angular swallows -> button click appears to do nothing.
    const reservationId = this.ReservationID;
    const reservationGroupId = this.reservationGroupID;
    const customerGroupId = this.customerGroupID;

    if (
      reservationId === null || reservationId === undefined || reservationId === '' ||
      reservationGroupId === null || reservationGroupId === undefined || reservationGroupId === '' ||
      customerGroupId === null || customerGroupId === undefined || customerGroupId === ''
    ) {
      this.showNotification(
        'snackbar-warning',
        'Please save the reservation first before adding details.',
        'bottom',
        'center'
      );
      return;
    }

    const encryptedReservationGroupID = encodeURIComponent(this._generalService.encrypt(String(reservationGroupId)));
    const encryptedReservationID = encodeURIComponent(this._generalService.encrypt(String(reservationId)));
    const encryptedCustomerGroupID = encodeURIComponent(this._generalService.encrypt(String(customerGroupId)));
    const url = this.router.serializeUrl(this.router.createUrlTree(['/newForm'], {
      queryParams: {
        reservationID: encryptedReservationID,
        reservationGroupID: encryptedReservationGroupID,
        customerGroupID: encryptedCustomerGroupID,
        type: 'edit',
      }
    }));

    const formUrl = this._generalService.FormURL || '';
    const fullUrl = formUrl + url;
    const opened = window.open(fullUrl, '_blank');

    // Modern browsers block window.open when a popup blocker is active or the
    // call is not treated as user-activated. If that happens, fall back to
    // same-tab navigation so the user isn't stuck.
    if (!opened) {
      this.router.navigate(['/newForm'], {
        queryParams: {
          reservationID: encryptedReservationID,
          reservationGroupID: encryptedReservationGroupID,
          customerGroupID: encryptedCustomerGroupID,
          type: 'edit',
        }
      });
    }
  }
  // navigateToNewForms()
  // {
  //   const url= this.router.serializeUrl(this.router.createUrlTree(['/newForm'],{ queryParams: {
  //     reservationID:this.ReservationID,
  //     customerGroupID:this.customerGroupID,
  //     reservationGroupID:this.reservationGroupID
  //   }}));
  //   window.open(this._generalService.FormURL+ url, '_blank');
  // }

  showNotification(colorName, text, placementFrom, placementAlign) {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName
    });
  }

  onContextMenu(event: MouseEvent, item: Reservation) {
    event.preventDefault();
    this.contextMenuPosition.x = event.clientX + 'px';
    this.contextMenuPosition.y = event.clientY + 'px';
    this.contextMenu.menuData = { item: item };
    this.contextMenu.menu.focusFirstItem('mouse');
    this.contextMenu.openMenu();
  }

/////////////////for Image Upload////////////////////////////
  public response: { dbPath: '' };
  public ImagePath: string;
  public uploadFinished = (event) => {
  this.response = event;
  this.ImagePath = this.normalizeAttachmentPath(this._generalService.getImageURL() + this.response.dbPath);
  this.advanceTableForm.patchValue({attachment:this.ImagePath})
  }

  normalizeAttachmentPath(path: any): string {
    const value = (path ?? '').toString().trim();
    if (!value) {
      return '';
    }
    const normalized = value.toLowerCase().replace(/\\/g, '/');
    if (
      normalized.endsWith('/images') ||
      normalized.endsWith('/images/') ||
      normalized === 'images' ||
      normalized === 'images/'
    ) {
      return '';
    }
    return value;
  }

  hasPreviewImage(path: any): boolean {
    return this.normalizeAttachmentPath(path).length > 0;
  }
/////////////////for Image Upload ends////////////////////////////

  /////////////////To Recieve Updates Start////////////////////////////
  messageReceived: string;
  MessageArray:string[]=[];
  private subscriptionName: Subscription; //important to create a subscription

  SubscribeUpdateService()
  {
    this.subscriptionName=this._generalService.getUpdate().subscribe
    (
      message => 
      { 
        //message contains the data sent from service
        this.messageReceived = message.text;
        this.MessageArray=this.messageReceived.split(":");
        if(this.MessageArray.length==3)
        {
          if(this.MessageArray[0]=="ReservationCreate")
          {
            if(this.MessageArray[1]=="ReservationView")
            {
              if(this.MessageArray[2]=="Success")
              {
                
                this.showNotification(
                'snackbar-success',
                'Reservation Created Successfully...!!!',
                'bottom',
                'center'
              );
              }
            }
          }
          else if(this.MessageArray[0]=="ReservationUpdate")
          {
            if(this.MessageArray[1]=="ReservationView")
            {
              if(this.MessageArray[2]=="Success")
              {
               
               this.showNotification(
                'snackbar-success',
                'Reservation Updated Successfully...!!!',
                'bottom',
                'center'
              );
              }
            }
          }
          else if(this.MessageArray[0]=="ReservationDelete")
          {
            if(this.MessageArray[1]=="ReservationView")
            {
              if(this.MessageArray[2]=="Success")
              {
               
               this.showNotification(
                'snackbar-success',
                'Deleted Successfully...!!!',
                'bottom',
                'center'
              );
              }
            }
          }
          else if(this.MessageArray[0]=="ReservationAll")
          {
            if(this.MessageArray[1]=="ReservationView")
            {
              if(this.MessageArray[2]=="Failure")
              {
               
               this.showNotification(
                'snackbar-danger',
                'Operation Failed.....!!!',
                'bottom',
                'center'
              );
              }
            }
          }
          else if(this.MessageArray[0]=="DataNotFound")
          {
            if(this.MessageArray[1]=="DuplicacyError")
            {
              if(this.MessageArray[2]=="Failure")
              {
               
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

  customerShort()
  {
    const dialogRef = this.dialog.open(FormDialogCustomerShortComponent, 
      {
        data: 
          {
            advanceTable: this.customerDetailData,
            action: 'add',
            customerID: this.advanceTableForm.value.customerID,
            customerGroupID: this.advanceTableForm.value.customerGroupID,
            
          }
      });
      dialogRef.afterClosed().subscribe(res => {
        // received data from dialog-component
        this.InitCustomerCustomerGroup();
        
      })
  }

  personShort()
  {
    if(this.action==='edit')
    {
      // let customer=this.advanceTableForm.value.customerCustomerGroup?.split('-')[0];
      // let customerGroup=this.advanceTableForm.value.customerCustomerGroup?.split('-')[1];
      let customerGroup=this.advanceTableForm.controls['customerCustomerGroup'].value.split('-')[1];
      this.customerDetailData={customerGroup:customerGroup,customerGroupID:this.advanceTableForm.value.customerGroupID,
        // customerID:this.advanceTableForm.value.customerID,customerName:this.customerName}
        customerID:this.customerID,customerName:this.customerName}
      if(this.customerDetailData)
      {
      const dialogRef = this.dialog.open(FormDialogComponentCustomerPerson, 
        {
          ...this.customerPersonQuickAddDialog,
          data: 
            {
              advanceTable: this.customerDetailData,
              action: 'add',
              forCP:'CP',
              reservationID: this.getCurrentReservationID(),
              // forCP:'368807',
              CustomerGroupID:this.customerDetailData.customerGroupID,
              CustomerGroupName:this.customerDetailData.customerGroup
            }
        });
        dialogRef.afterClosed().subscribe(res => {
          // received data from dialog-component
          this.InitBooker();
          this.InitPassenger();
        })
      }
    }
    else
    {
      if(this.customerDetailData)
    {
    const dialogRef = this.dialog.open(FormDialogComponentCustomerPerson, 
      {
        ...this.customerPersonQuickAddDialog,
        data: 
          {
            advanceTable: this.customerDetailData,
            action: 'add',
            forCP:'CP',
            reservationID: this.getCurrentReservationID(),
            CustomerGroupID:this.customerDetailData.customerGroupID,
            CustomerGroupName:this.customerDetailData.customerGroup
          }
      });
      dialogRef.afterClosed().subscribe(res => {
        // received data from dialog-component
        this.InitBooker();
        this.InitPassenger();
      })
    }
    }
    
  }

  editPassenger() {
    if(this.action===undefined)
   {
     this.action = 'edit';
    }
   
    if(this.action==='edit')
    {
      this.rememberAuditReservationId();
      let customerGroup=this.advanceTableForm.controls['customerCustomerGroup'].value.split('-')[1];
      this.customerDetailData={customerGroup:customerGroup,customerGroupID:this.advanceTableForm.value.customerGroupID, customerID:this.customerID,customerName:this.customerName}
      if(this.customerDetailData)
      {
      const dialogRef = this.dialog.open(FormDialogComponentCustomerPerson, 
        {
          data: 
            {
              advanceTable: this.selectedPassengerData,
              action: 'edit',
              reservationID: this.getCurrentReservationID(),
              CustomerGroupID:this.customerDetailData.customerGroupID,
              CustomerGroupName:this.customerDetailData.customerGroup
            }
        });
        dialogRef.afterClosed().subscribe(res => {
          // received data from dialog-component
          this.InitBooker();
          this.InitPassenger();
        })
      }
    }
  }

  /** Opens the same customer-person popup as New Passenger; save sets IsBooker = Yes. */
  createNewBooker() {
    if (!this.isBookerAllowedToBeCreatedFromReservation) {
      return;
    }
    if (this.action === 'edit') {
      const customerGroup = this.advanceTableForm.controls['customerCustomerGroup'].value.split('-')[1];
      this.customerDetailData = {
        customerGroup: customerGroup,
        customerGroupID: this.advanceTableForm.value.customerGroupID,
        customerID: this.customerID,
        customerName: this.customerName
      };
    }
    if (!this.customerDetailData) {
      return;
    }
    const dialogRef = this.dialog.open(FormDialogComponentCustomerPerson, {
      ...this.customerPersonQuickAddDialog,
      data: {
        advanceTable: this.customerDetailData,
        action: 'add',
        forCP: 'CB',
        reservationID: this.getCurrentReservationID(),
        CustomerGroupID: this.customerDetailData.customerGroupID,
        CustomerGroupName: this.customerDetailData.customerGroup
      }
    });
    dialogRef.afterClosed().subscribe(() => {
      this.InitBooker();
      this.InitPassenger();
    });
  }

  personShortBooker() {
    this.createNewBooker();
  }

  AddSpots()
  {
    const dialogRef = this.dialog.open(FormDialogComponent, 
      {
        data: 
          {           
            action: 'add'
          }
      });
      dialogRef.afterClosed().subscribe(res => {
          this.InitPickupSpot();
      })
  }

  clearCitySelection() {
    this.selectedCity = null;
    this.advanceTableForm.controls["pickupSpot"].setValue('');
    this.advanceTableForm.controls["pickupSpotID"].setValue(0);  
    this.InitPickupSpot();     
  }

  clearCitySelectionForDropOff() {
    this.selectedCity = null;
    this.advanceTableForm.controls["dropOffSpot"].setValue('');
    this.advanceTableForm.controls["dropOffSpotID"].setValue(0);  
    this.InitDropOffSpot();     
  }

  CityBasedSpots()
  {
    const dialogRef = this.dialog.open(CityBasedSpotsComponent, 
      {
        data: 
          {           
            
          }
      });
      dialogRef.afterClosed().subscribe(res => {
          this.selectedCity=res;
          this.InitPickupSpot();
      })
  }

  CityBasedSpotsForDropOff()
  {
    const dialogRef = this.dialog.open(CityBasedSpotsComponent, 
      {
        data: 
          {           
            
          }
      });
      dialogRef.afterClosed().subscribe(res => {
          this.selectedCity=res;
          this.InitDropOffSpot();
      })
  }

  AddDropOffSpots()
  {
    const dialogRef = this.dialog.open(FormDialogComponent, 
      {
        data: 
          {
            action: 'add'
          }
      });
      dialogRef.afterClosed().subscribe(res => {
          this.InitDropOffSpot();
      })
  }

  addPassengers()
  {
    const dialogRef = this.dialog.open(FormDialogAddPassengersComponent, 
      {
        data: 
          {
            // advanceTable: this.advanceTable,
            // action: 'add'
          }
      });
  }
  dropOffSavedAddress()
  {
    if(this.action==='edit')
    {
      let passenger=this.advanceTableForm.value.passenger.split('-')[0];
      if(this.passengerID || this.advanceTableForm.value.primaryPassengerID){
        const dialogRef = this.dialog.open(SavedAddressComponent, 
          {
            width: '760px',
            maxWidth: '96vw',
            panelClass: 'saved-address-dialog-panel',
            autoFocus: false,
            data: 
              {
                // advanceTable: this.advanceTable,
                // action: 'add'
                PassengerID:this.passengerID || this.advanceTableForm.value.primaryPassengerID,
                PassengerName:this.passengerName || passenger
              }
          });
          dialogRef.afterClosed().subscribe(res => {
            // received data from dialog-component
            if(res!==undefined)
            {
            this.patchDropOffAddress(res);
            }
          })
        }
    }
    else
    {
      if(this.passengerID){
        const dialogRef = this.dialog.open(SavedAddressComponent, 
          {
            width: '760px',
            maxWidth: '96vw',
            panelClass: 'saved-address-dialog-panel',
            autoFocus: false,
            data: 
              {
                // advanceTable: this.advanceTable,
                // action: 'add'
                PassengerID:this.passengerID,
                PassengerName:this.passengerName
              }
          });
          dialogRef.afterClosed().subscribe(res => {
            // received data from dialog-component
            if(res!==undefined)
            {
            this.patchDropOffAddress(res);
            }
          })
        }
    }
  }
  getReservationIdForHistory(): number {
    const fromForm = this.advanceTableForm?.getRawValue?.()?.reservationID;
    const fromRoute = this.ReservationID;
    const id = fromForm || fromRoute;
    const parsed = Number(id);
    return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
  }

  openKamPickupAddressCorrectionHistory(): void {
    const reservationID = this.getReservationIdForHistory();
    if (!reservationID) {
      this.showNotification(
        'snackbar-warning',
        'Save the reservation first to view pickup address correction history.',
        'bottom',
        'center'
      );
      return;
    }

    this.dialog.open(KamPickupAddressHistoryDialogComponent, {
      width: '760px',
      maxWidth: '96vw',
      autoFocus: false,
      panelClass: ['kam-pickup-address-history-dialog-panel', 'dbe-dialog-centered'],
      data: { reservationID }
    });
  }

  savedAddress()
  {
    if(this.action==='edit')
    {
      let passenger=this.advanceTableForm.value.passenger.split('-')[0];
      if(this.passengerID || this.advanceTableForm.value.primaryPassengerID){
        const dialogRef = this.dialog.open(SavedAddressComponent, 
          {
            width: '760px',
            maxWidth: '96vw',
            panelClass: 'saved-address-dialog-panel',
            autoFocus: false,
            data: 
              {
                // advanceTable: this.advanceTable,
                // action: 'add'
    
                PassengerID:this.passengerID || this.advanceTableForm.value.primaryPassengerID,
                PassengerName:this.passengerName || passenger
              }
          });
          dialogRef.afterClosed().subscribe(res => {
            // received data from dialog-component
          
            if(res!==undefined)
            {
          const selectedCity = res.data.city;
          const savedCity = this.advanceTableForm.value.pickupCity;
            if (savedCity  !== selectedCity) {
            Swal.fire({
              title: 'Pickup City Mismatch',
              html: `Saved City: <b>${savedCity}</b> <br/> Selected City: <b>${selectedCity}</b> <br/><br/>Do you want to continue?`,
              icon: 'warning',
              showCancelButton: true,
              confirmButtonText: 'Yes, continue',
              cancelButtonText: 'No, cancel'
            }).then(result => {
              if (result.isConfirmed) {
                this.patchPickupAddress(res);
              }
            });
          } else {
            this.patchPickupAddress(res)
          }
           
            // this.advanceTableForm.patchValue({pickupAddressDetails:res.data.address});
            // this.advanceTableForm.patchValue({pickupCity:res.data.city});
            // this.advanceTableForm.patchValue({pickupCityID:res.data.cityID});
            // this.advanceTableForm.controls["pickupSpotType"].setValue('');
            // this.advanceTableForm.controls["pickupSpotTypeID"].setValue(0);
            // this.advanceTableForm.controls["pickupSpotID"].setValue(0);
            // this.advanceTableForm.controls["pickupSpot"].setValue('');
            }
    
          })
        }
    }
    else
    {
      if(this.passengerID){
        const dialogRef = this.dialog.open(SavedAddressComponent, 
          {
            width: '760px',
            maxWidth: '96vw',
            panelClass: 'saved-address-dialog-panel',
            autoFocus: false,
            data: 
              {
                // advanceTable: this.advanceTable,
                // action: 'add'
    
                PassengerID:this.passengerID,
                PassengerName:this.passengerName
              }
          });
          dialogRef.afterClosed().subscribe(res => {
            // received data from dialog-component
            if(res!==undefined)
            {
          const selectedCity = res.data.city;
          const savedCity = this.advanceTableForm.value.pickupCity;
            if (savedCity  !== selectedCity) {
            Swal.fire({
              title: 'Pickup City Mismatch',
              html: `Saved City: <b>${savedCity}</b> <br/> Selected City: <b>${selectedCity}</b> <br/><br/>Do you want to continue?`,
              icon: 'warning',
              showCancelButton: true,
              confirmButtonText: 'Yes, continue',
              cancelButtonText: 'No, cancel'
            }).then(result => {
              if (result.isConfirmed) {
                this.patchPickupAddress(res);
              }
            });
          } else {
            this.patchPickupAddress(res)
          }
           
            // this.advanceTableForm.patchValue({pickupAddress:res.data.addressStringForMap});
            // this.advanceTableForm.patchValue({pickupAddressDetails:res.data.address});
            // this.advanceTableForm.patchValue({pickupCity:res.data.city});
            // this.advanceTableForm.patchValue({pickupCityID:res.data.cityID});
            // this.advanceTableForm.controls["pickupSpotType"].setValue('');
            // this.advanceTableForm.controls["pickupSpotTypeID"].setValue(0);
            // this.advanceTableForm.controls["pickupSpotID"].setValue(0);
            // this.advanceTableForm.controls["pickupSpot"].setValue('');
            }
    
          })
        }
    }
    
  }
private buildSavedAddressDetails(data: any): string {
  if (!data) {
    return '';
  }
  const parts: string[] = [];
  if (data.address) {
    parts.push(data.address);
  }
  const landmark = data.landmark || data.landMark;
  if (landmark) {
    parts.push(landmark);
  }
  if (data.city) {
    parts.push(data.city);
  }
  if (data.state) {
    parts.push(data.state);
  }
  if (data.country) {
    parts.push(data.country);
  }
  return parts.join(', ');
}

private patchPickupAddress(res: any) {
  const data = res?.data;
  const pickupAddressLatLong = this.normalizeSavedAddressLatLong(data?.latLong);
  this.advanceTableForm.patchValue({
    pickupAddress: data?.addressStringForMap,
    pickupAddressDetails: this.buildSavedAddressDetails(data),
    pickupCity: data?.city,
    pickupCityID: data?.cityID,
    pickupAddressLatLong: pickupAddressLatLong
  });
  this.advanceTableForm.controls['pickupSpotType'].setValue('');
  this.advanceTableForm.controls['pickupSpotTypeID'].setValue(0);
  this.advanceTableForm.controls['pickupSpotID'].setValue(0);
  this.advanceTableForm.controls['pickupSpot'].setValue('');
}

private patchDropOffAddress(res: any) {
  const data = res?.data;
  const dropOffAddressLatLong = this.normalizeSavedAddressLatLong(data?.latLong);
  this.advanceTableForm.patchValue({
    dropOffAddress: data?.addressStringForMap,
    dropOffAddressDetails: this.buildSavedAddressDetails(data),
    dropOffCity: data?.city,
    dropOffCityID: data?.cityID,
    dropOffAddressLatLong: dropOffAddressLatLong
  });
  this.advanceTableForm.controls['dropOffSpotType'].setValue('');
  this.advanceTableForm.controls['dropOffSpotTypeID'].setValue(0);
  this.advanceTableForm.controls['dropOffSpotID'].setValue(0);
  this.advanceTableForm.controls['dropOffSpot'].setValue('');
}
  onPickupDateChangeAndLocationTimeSet(event: any) 
  {
    this.onPickupDateChange(event);
    this.locationTimeSet(event);
    //this.SetDropOffDate();
  }

  GetIntervalMin() 
  {
    this.reservationService.getIntervalMin(this.customerID).subscribe(
      (data) => {
        this.locationOutIntervalInMinutes = data;        
      },
      (error: HttpErrorResponse) => {
        this.locationOutIntervalInMinutes = null;
      }
    );
  }

  locationTimeSet(event)
  {
    this.recalculateLocationOutFromPickupAnchor(event);
  }

  private shiftOutstationDropOffWithPickup(previousPickupLabel: any, nextPickupLabel: any): void {
    const packageType = String(
      this.advanceTableForm?.value?.packageType || this.packageType || ''
    );
    if (!/outstation/i.test(packageType)) {
      return;
    }
    const previousPickup = this.parseFlexibleDate(previousPickupLabel);
    const nextPickup = this.parseFlexibleDate(nextPickupLabel);
    if (!previousPickup || !nextPickup) {
      return;
    }
    const dayDelta = nextPickup.clone().startOf('day').diff(previousPickup.clone().startOf('day'), 'days');
    if (!dayDelta) {
      return;
    }
    this.shiftDateControlByDays('dropOffDate', dayDelta);
    this.shiftDateControlByDays('etrDate', dayDelta);
  }

  private shiftDateControlByDays(controlName: string, dayDelta: number): void {
    const current = this.parseFlexibleDate(this.advanceTableForm?.get(controlName)?.value);
    if (!current) {
      return;
    }
    this.advanceTableForm.get(controlName)?.setValue(current.clone().add(dayDelta, 'days').toDate());
  }

  private dropOffDateIsOnOrAfterPickup(form: any): boolean {
    const pickup = this.parseFlexibleDate(form?.pickupDate);
    const dropOff = this.parseFlexibleDate(form?.dropOffDate);
    if (!pickup || !dropOff) {
      return true;
    }
    return !dropOff.clone().startOf('day').isBefore(pickup.clone().startOf('day'));
  }

  SetDropOffDate()
  {
    const pickupDate = new Date(this.advanceTableForm.value.pickupDate);
    const combinedDropOffDate = new Date(pickupDate.getFullYear(), pickupDate.getMonth(), pickupDate.getDate());
    const dropOffDate=new Date(combinedDropOffDate);
    this.advanceTableForm.patchValue({dropOffDate:dropOffDate});
    this.advanceTableForm.patchValue({etrDate:dropOffDate});
  }

  ETRDropoffDateSet(packageType:any)
  {
    if (this.shouldPreservePersistedDropOffOnAutoCalc()) {
      this.reapplyPersistedDropOffFromServerIfNeeded();
      return;
    }
    if(packageType === 'Outstation Lumpsum Rate' || packageType === 'Outstation OneWay Trip Rate' || packageType === 'Outstation Round Trip Rate')
    {
      this.advanceTableForm.controls['dropOffDate'].setValue('');
      this.advanceTableForm.controls['etrDate'].setValue('');
      this.advanceTableForm.controls['dropOffTime'].setValue('');
      this.advanceTableForm.controls['etrTime'].setValue('');
    }
    else
    {
      const pickupDate = new Date(this.advanceTableForm.value.pickupDate);
      const combinedDropOffDate = new Date(pickupDate.getFullYear(), pickupDate.getMonth(), pickupDate.getDate());
      const dropOffDate=new Date(combinedDropOffDate);
      this.advanceTableForm.patchValue({dropOffDate:dropOffDate});
      this.advanceTableForm.patchValue({etrDate:dropOffDate});
    }
  }

  pickupCitySet(cityID:number,packageType:string)
  {  
    if(packageType === 'Local Rate') 
      {
        if(this.action==='edit')
          {
            const pickupCity = this.advanceTableForm.value.pickupCity;
            const pickupCityID = this.advanceTableForm.value.pickupCityID;
            this.advanceTableForm.patchValue({dropOffCityID:pickupCityID});
            this.advanceTableForm.patchValue({dropOffCity:pickupCity});
          }
          else
          {
            const pickupCity = this.advanceTableForm.value.pickupCity;
            //const pickupCityID = this.advanceTableForm.value.pickupCityID;
            this.advanceTableForm.patchValue({dropOffCityID:cityID});
            this.advanceTableForm.patchValue({dropOffCity:pickupCity});
          } 
      }  
  }

  getCityIDByName(name: string) {
    let data = this._generalService.GetCityID(name);
    //this.cityID = data.cityID;
    this.cityID=parseInt(data.cityID)
    this.advanceTableForm.patchValue({pickupCityID:this.cityID})
    this.advanceTableForm.patchValue({dropOffCityID:this.cityID})
  }

  getCityIDByNameForDropOff(name: string) {
    let data = this._generalService.GetCityID(name);
    this.dropOffcityID = parseInt(data.cityID);
    this.advanceTableForm.patchValue({dropOffCityID:this.dropOffcityID})
  }
  
  valueSwitch(){  
       
    if(this.advanceTableForm.value.googleAddresses===true)
    {
      this.ifBlock=false;
      this.advanceTableForm.controls["pickupAddress"].setValue('');
      // this.advanceTableForm.controls["pickupSpotType"].setValue('');
      //   this.advanceTableForm.controls["pickupSpotTypeID"].setValue(0);
      //   this.advanceTableForm.controls["pickupSpotID"].setValue(0);
      //   this.advanceTableForm.controls["pickupSpot"].setValue('');
    }
    if(this.advanceTableForm.value.googleAddresses===false)
    {
      this.ifBlock=true;
      this.advanceTableForm.controls["pickupAddress"].setValue('');
      // this.advanceTableForm.controls["pickupSpotType"].setValue('');
      //   this.advanceTableForm.controls["pickupSpotTypeID"].setValue(0);
      //   this.advanceTableForm.controls["pickupSpotID"].setValue(0);
      //   this.advanceTableForm.controls["pickupSpot"].setValue('');
    }
  }

  dropOffControlSwitch(){
    if(this.advanceTableForm.value.googleAdressesDropOff===true)
    {
      this.dropOffifBlock=false;
      this.advanceTableForm.controls["dropOffAddress"].setValue('');
      // this.advanceTableForm.controls["dropOffSpotType"].setValue('');
      // this.advanceTableForm.controls["dropOffSpotTypeID"].setValue(0);
      // this.advanceTableForm.controls["dropOffSpotID"].setValue(0);
      // this.advanceTableForm.controls["dropOffSpot"].setValue('');
    }
    if(this.advanceTableForm.value.googleAdressesDropOff===false)
    {
      this.dropOffifBlock=true;
      this.advanceTableForm.controls["dropOffAddress"].setValue('');
      // this.advanceTableForm.controls["dropOffSpotType"].setValue('');
      // this.advanceTableForm.controls["dropOffSpotTypeID"].setValue(0);
      // this.advanceTableForm.controls["dropOffSpotID"].setValue(0);
      // this.advanceTableForm.controls["dropOffSpot"].setValue('');
    }

  }


  emailInfo() 
  {
    this.dialog.open(EmailInfoComponent, {
    data: {
        reservationID: this.ReservationID
      }
    });
  }

  // onPickupDateChange(event)
  // {
  //   var endDate=moment(event).format('yyyy-MM-DD');
  //   if(this.action==='edit')
  //   {
  //     this._generalService.GetContractIDBasedOnDate(this.advanceTable.customerID,endDate).subscribe(
  //       data=>
  //       {
  //         this.contractID=data;
  //         this.InitPackage();
  //          this.InitCity();
  //          this.InitDropOffCity();
  //          this.InitVehicle();
  //       }
  //     );
  //   }
  //   else
  //   {
  //     this._generalService.GetContractIDBasedOnDate(this.customerID,endDate).subscribe(
  //       data=>
  //       {
  //         this.contractID=data;
  //         // this.InitCity();
  //         // this.InitDropOffCity();
  //       }
  //     );
  //   }

  // }

  onPickupDateChange(event: any) {
    const previousPickupLabel = this.pickupDate;
    var date = event.split('/');
    var endDate = date[2] + '-' + date[1] + '-' + date[0];
    this.pickupDate = event;
    if (!this.isLoadingdata) {
      this.markDropOffScheduleForAutoRecalc();
      this.shiftOutstationDropOffWithPickup(previousPickupLabel, event);
    }
    this.refreshReservationCustomerAlerts();
    // if (this.action === 'edit') {
    //   this._generalService.GetContractIDBasedOnDate(this.advanceTable.customerID, endDate).subscribe(
    //     data => {
    //       if (data) {
    //         this.contractID = data;
    //         this.noReservationMessage = false;
    //         this.InitPackageType();
    //         this.InitPackage();
    //         this.InitDropOffCity(this.packageType);
    //         this.InitVehicle(this.packageType);
    //       } 
    //       else
    //       {
    //         this.noReservationMessage = true;
    //         this.advanceTableForm.controls['packageTypeID'].setValue(0);
    //         this.advanceTableForm.controls['packageType'].setValue('');
    //         this.advanceTableForm.controls['packageID'].setValue(0);
    //         this.advanceTableForm.controls['package'].setValue('');
    //         this.advanceTableForm.controls['pickupCityID'].setValue(0);
    //         this.advanceTableForm.controls['pickupCity'].setValue('');
    //         this.advanceTableForm.controls['vehicleCategoryID'].setValue(0);
    //         this.advanceTableForm.controls['vehicle'].setValue('');
    //         this.advanceTableForm.controls['pickupAddress'].setValue('');
    //         this.advanceTableForm.controls['googleAddresses'].setValue('');
    //         this.advanceTableForm.controls['pickupAddressDetails'].setValue('');
    //         this.advanceTableForm.controls['pickupSpotTypeID'].setValue(0);
    //         this.advanceTableForm.controls['pickupSpotType'].setValue('');
    //         this.advanceTableForm.controls['pickupSpotID'].setValue(0);
    //         this.advanceTableForm.controls['pickupSpot'].setValue('');
    //         this.advanceTableForm.controls['locationOutDate'].setValue('');
    //         this.advanceTableForm.controls['locationOutTime'].setValue('');
    //         this.advanceTableForm.controls['serviceLocationID'].setValue(0);
    //         this.advanceTableForm.controls['serviceLocation'].setValue('');
    //         this.advanceTableForm.controls['dropOffDate'].setValue('');
    //         this.advanceTableForm.controls['dropOffTime'].setValue('');
    //         this.advanceTableForm.controls['etrDate'].setValue('');
    //         this.advanceTableForm.controls['etrTime'].setValue('');
    //         this.advanceTableForm.controls['dropOffCityID'].setValue(0);
    //         this.advanceTableForm.controls['dropOffCity'].setValue('');
    //         this.advanceTableForm.controls['dropOffAddress'].setValue('');
    //         this.advanceTableForm.controls['googleAdressesDropOff'].setValue('');
    //         this.advanceTableForm.controls['dropOffAddressDetails'].setValue('');
    //         this.advanceTableForm.controls['dropOffSpotTypeID'].setValue(0);
    //         this.advanceTableForm.controls['dropOffSpotType'].setValue('');
    //         this.advanceTableForm.controls['dropOffSpotID'].setValue(0);
    //         this.advanceTableForm.controls['dropOffSpot'].setValue('');
    //         this.advanceTableForm.controls['ticketNumber'].setValue('');
    //         this.advanceTableForm.controls['emailLink'].setValue('');
    //         this.advanceTableForm.controls['reservationSourceID'].setValue(0);
    //         this.advanceTableForm.controls['reservationSource'].setValue('');
    //         this.advanceTableForm.controls['reservationSourceDetail'].setValue('');
    //         this.advanceTableForm.controls['referenceNumber'].setValue('');
    //         this.advanceTableForm.controls['reservationStatus'].setValue('');
    //         this.advanceTableForm.controls['reservationStatusText'].setValue('');
    //         this.advanceTableForm.controls['reservationStatusDetails'].setValue('');
    //         this.advanceTableForm.controls['attachment'].setValue('');
    //         this.advanceTableForm.controls['projectCode'].setValue('');
    //         this.advanceTableForm.controls['modeOfPaymentID'].setValue(0);
    //         this.advanceTableForm.controls['modeOfPayment'].setValue('');
    //       }
    //     });
    // } 
    // else 
    // {
      this._generalService.GetContractIDBasedOnDate(this.advanceTableForm.value.customerID, endDate).subscribe(
        data => {
          if (data) 
          {
            this.contractID = data;
            this.noReservationMessage = false;
            this.InitPackageType(() => {
              // normalizeLoadedPackageTypeLabel() may update form values; prefer
              // latest form state and fall back to component/record values.
              const normalizedPackageType =
                this.advanceTableForm.value.packageType ||
                this.packageType ||
                (this.advanceTable && this.advanceTable.packageType) ||
                '';
              const normalizedPackageTypeID =
                this.advanceTableForm.value.packageTypeID ||
                this.packageTypeID ||
                (this.advanceTable && this.advanceTable.packageTypeID) ||
                0;

              this.packageType = normalizedPackageType;
              this.packageTypeID = normalizedPackageTypeID;

              this.InitPackage();
              this.InitCity(normalizedPackageType);
              this.InitDropOffCity(normalizedPackageType);
              this.InitVehicle(normalizedPackageType);
              this.InitPaymentMode();
              // Retry Drop-off Time calculation now that contractID is known.
              // In edit mode getETRDropOffTime() runs synchronously during
              // loadData() before this async contract lookup completes, so
              // the original call is aborted by the guard; trigger it again
              // here once all the inputs are finally available (not on edit reopen with saved drop-off).
              if (!this.shouldPreservePersistedDropOffOnAutoCalc()) {
                this.getETRDropOffTime();
              }
            });
          } 
          else
          {
            this.noReservationMessage = true;
            if (this.action === 'edit') {
              // For edit flow keep loaded package values; avoid wiping update payload.
              return;
            }
            this.advanceTableForm.controls['packageTypeID'].setValue(0);
            this.advanceTableForm.controls['packageType'].setValue('');
            this.advanceTableForm.controls['packageID'].setValue(0);
            this.advanceTableForm.controls['package'].setValue('');
            this.advanceTableForm.controls['pickupCityID'].setValue(0);
            this.advanceTableForm.controls['pickupCity'].setValue('');
            this.advanceTableForm.controls['vehicleCategoryID'].setValue(0);
            this.advanceTableForm.controls['vehicle'].setValue('');
            this.advanceTableForm.controls['pickupAddress'].setValue('');
            this.advanceTableForm.controls['googleAddresses'].setValue('');
            this.advanceTableForm.controls['serviceLocationBasedOnCity'].setValue('');
            this.advanceTableForm.controls['pickupAddressDetails'].setValue('');
            this.advanceTableForm.controls['pickupSpotTypeID'].setValue(0);
            this.advanceTableForm.controls['pickupSpotType'].setValue('');
            this.advanceTableForm.controls['pickupSpotID'].setValue(0);
            this.advanceTableForm.controls['pickupSpot'].setValue('');
            this.advanceTableForm.controls['locationOutDate'].setValue('');
            this.advanceTableForm.controls['locationOutTime'].setValue('');
            this.advanceTableForm.controls['serviceLocationID'].setValue(0);
            this.advanceTableForm.controls['serviceLocation'].setValue('');
            this.advanceTableForm.controls['dropOffDate'].setValue('');
            this.advanceTableForm.controls['dropOffTime'].setValue('');
            this.advanceTableForm.controls['etrDate'].setValue('');
            this.advanceTableForm.controls['etrTime'].setValue('');
            this.advanceTableForm.controls['dropOffCityID'].setValue(0);
            this.advanceTableForm.controls['dropOffCity'].setValue('');
            this.advanceTableForm.controls['dropOffAddress'].setValue('');
            this.advanceTableForm.controls['googleAdressesDropOff'].setValue('');
            this.advanceTableForm.controls['dropOffAddressDetails'].setValue('');
            this.advanceTableForm.controls['dropOffSpotTypeID'].setValue(0);
            this.advanceTableForm.controls['dropOffSpotType'].setValue('');
            this.advanceTableForm.controls['dropOffSpotID'].setValue(0);
            this.advanceTableForm.controls['dropOffSpot'].setValue('');
            this.advanceTableForm.controls['ticketNumber'].setValue('');
            this.advanceTableForm.controls['emailLink'].setValue('');
            this.advanceTableForm.controls['reservationSourceID'].setValue(0);
            this.advanceTableForm.controls['reservationSource'].setValue('');
            this.advanceTableForm.controls['reservationSourceDetail'].setValue('');
            this.advanceTableForm.controls['referenceNumber'].setValue('');
            this.advanceTableForm.controls['reservationStatus'].setValue('');
            this.advanceTableForm.controls['reservationStatusText'].setValue('');
            this.advanceTableForm.controls['reservationStatusDetails'].setValue('');
            this.advanceTableForm.controls['attachment'].setValue('');
            this.advanceTableForm.controls['projectCode'].setValue('');
            this.advanceTableForm.controls['modeOfPaymentID'].setValue(0);
            this.advanceTableForm.controls['modeOfPayment'].setValue('');
          }
        });
    
  }

  resetOtherFields() {
  this.advanceTableForm.patchValue({
    packageID: '',  
    package:'',
    pickupCityID: '',
    pickupCity: '',
    vehicleID: '',
    vehicle: '',
  });
}

  onPackageTypeChanges(event:any)
  {
    this.resetOtherFields();
    if(event.keyCode===8)
    {
      this.advanceTableForm.controls['packageID'].setValue('');
      this.advanceTableForm.controls['package'].setValue('');
      this.advanceTableForm.controls['pickupCityID'].setValue('');
      this.advanceTableForm.controls['pickupCity'].setValue('');
      this.advanceTableForm.controls['vehicleID'].setValue('');
      this.advanceTableForm.controls['vehicle'].setValue('');
      this.advanceTableForm.controls['dropOffCityID'].setValue('');
      this.advanceTableForm.controls['dropOffCity'].setValue('');
    }
  }

  onPackageChanges(event:any)
  {
    if(event.keyCode===8)
    {
      this.advanceTableForm.controls['pickupCityID'].setValue('');
      this.advanceTableForm.controls['pickupCity'].setValue('');
      this.advanceTableForm.controls['vehicle'].setValue('');
      this.advanceTableForm.controls['vehicleID'].setValue('');
    }
  }
 
  onKeyUp(event) {
    if (event.keyCode === 8) {
      this.advanceTableForm.controls['customerGroupID'].setValue('');
      this.advanceTableForm.controls['customerID'].setValue('');
      this.advanceTableForm.controls['customerCustomerGroup'].setValue('');
      this.advanceTableForm.controls['primaryBookerID'].setValue('');
      this.advanceTableForm.controls['booker'].setValue('');
      this.advanceTableForm.controls['primaryPassengerID'].setValue('');
      this.advanceTableForm.controls['passenger'].setValue('');
    }
  }

  onSpotTypeKeyUp(event) {
    if (event.keyCode === 8) {
      this.advanceTableForm.controls['pickupSpotTypeID'].setValue('');
      this.advanceTableForm.controls['pickupSpotID'].setValue('');
      this.advanceTableForm.controls['pickupSpotType'].setValue('');
      this.advanceTableForm.controls['pickupSpot'].setValue('');
    }
  }

  onCustomerTypeKeyUp(event) {
    if (event.keyCode === 8) {
      this.advanceTableForm.controls['customerTypeID'].setValue('');
      this.advanceTableForm.controls['customerType'].setValue('');
      this.advanceTableForm.controls['customerGroupID'].setValue('');
      this.advanceTableForm.controls['customerID'].setValue('');
      this.advanceTableForm.controls['customerCustomerGroup'].setValue('');
      this.advanceTableForm.controls['primaryBookerID'].setValue('');
      this.advanceTableForm.controls['booker'].setValue('');
      this.advanceTableForm.controls['primaryPassengerID'].setValue('');
      this.advanceTableForm.controls['passenger'].setValue('');
    }
  }
  onPickupAddressKeyUp(event) {
    if (event.keyCode === 8) {
      this.advanceTableForm.controls['pickupAddressDetails'].setValue('');
      this.advanceTableForm.controls['serviceLocationID'].setValue('');
      this.advanceTableForm.controls['serviceLocation'].setValue('');
    }
  }
  onDroffKeyUp(event) {
    if (event.keyCode === 8) {
      this.advanceTableForm.controls['dropOffAddress'].setValue('');
      this.advanceTableForm.controls['dropOffAddressDetails'].setValue('');
      this.advanceTableForm.controls['dropOffSpotTypeID'].setValue('');
      this.advanceTableForm.controls['dropOffSpotID'].setValue('');
      this.advanceTableForm.controls['dropOffSpotType'].setValue('');
      this.advanceTableForm.controls['dropOffSpot'].setValue('');
    }
  }
  onPickupCityKeyUp(event) {
    if (event.keyCode === 8) {
      this.advanceTableForm.controls['pickupCityID'].setValue('');
      this.advanceTableForm.controls['pickupCity'].setValue('');
      this.advanceTableForm.controls['vehicleID'].setValue('');
      this.advanceTableForm.controls['vehicle'].setValue('');
      this.advanceTableForm.controls['serviceLocationID'].setValue('');
      this.advanceTableForm.controls['serviceLocation'].setValue('');
    }
  }

  onCustomerConfigurationInvoicingKeyUp(event) {
    if (event.keyCode === 8) {
      this.advanceTableForm.controls['customerConfigurationInvoicingID'].setValue('');
    }
  }

  public saveFromTestPage(): void {
    this.buttonDisabled = false;
    this.confirmAdd();
  }

  public showTestBookingSavePopup(extraText?: string): void {
    const suffix = extraText ? ' ' + extraText : '';
    Swal.fire({
      title: '',
      text: 'Reservation - ' + this.reservationNo + ' updated.' + suffix,
      icon: 'warning',
      showConfirmButton: true,
      showCancelButton: false,
      showDenyButton: false,
      confirmButtonText: 'OK',
    });
  }

  public applyTestBookingDefaults(): Promise<string | null> {
    if (!this.testBookingMode) {
      return Promise.resolve('Test booking mode is not active.');
    }
    return this.runTestBookingDefaults();
  }

  private async runTestBookingDefaults(): Promise<string | null> {
    const missing: string[] = [];
    try {
      await this.waitUntil(
        () => !!(this.customerID || this.advanceTableForm?.getRawValue()?.customerID),
        20000
      );
    } catch {
      return 'Customer was not loaded on the booking form.';
    }

    const formStart = this.advanceTableForm.getRawValue();
    const customerID = formStart.customerID || this.customerID;
    const customerGroupID = formStart.customerGroupID || this.customerGroupID;
    this.advanceTableForm.patchValue({
      customerID,
      customerGroupID,
      ticketNumber: '111111111111',
      tripType: 'Local',
    });

    try {
      await this.waitUntil(() => this.toArray(this.CustomerTypeList).length > 0, 8000);
    } catch {
      try {
        this.CustomerTypeList = this.toArray(
          await this.toPromise(this._generalService.getCustomerType())
        );
      } catch { /* handled below */ }
    }
    const corporateType = this.findByTestName(this.CustomerTypeList, 'Corporate', ['customerType']);
    if (!corporateType) {
      missing.push('Customer Type "Corporate"');
    } else {
      this.customerTypeID = corporateType.customerTypeID;
      this.customerType = corporateType.customerType;
      this.advanceTableForm.controls['customerTypeID']?.setValue(
        corporateType.customerTypeID,
        { emitEvent: false }
      );
      this.advanceTableForm.controls['customerType']?.setValue(
        corporateType.customerType,
        { emitEvent: false }
      );
    }

    const today = moment().startOf('day').toDate();
    const pickupDateLabel = moment(today).format('DD/MM/YYYY');
    const pickupTime = moment().seconds(0).milliseconds(0).toDate();
    this.pickupDate = pickupDateLabel;
    this.advanceTableForm.patchValue({
      pickupDate: today,
      pickupTime,
    });
    this.GetIntervalMin();

    const contractDate = moment(today).format('YYYY-MM-DD');
    let contractID: any = null;
    try {
      contractID = await this.toPromise(
        this._generalService.GetContractIDBasedOnDate(customerID, contractDate)
      );
    } catch {
      return 'Could not load a contract for JAJ Technologies on today\'s date.';
    }
    if (!contractID) {
      this.noReservationMessage = true;
      return 'There is no contract on this date for JAJ Technologies.';
    }
    if (Array.isArray(contractID)) {
      contractID = contractID[0];
    }
    if (contractID && typeof contractID === 'object') {
      contractID = contractID.contractID || contractID.customerContractID || contractID.id || null;
    }
    if (!contractID) {
      this.noReservationMessage = true;
      return 'There is no contract on this date for JAJ Technologies.';
    }
    this.contractID = contractID;
    this.noReservationMessage = false;

    this.InitPackageType();
    try {
      await this.waitUntil(() => this.toArray(this.PackageTypeList).length > 0, 20000);
    } catch {
      return 'Could not load duty types for the contract.';
    }

    const dutyType = this.findByTestName(this.PackageTypeList, 'Local Rate', ['packageType']);
    if (!dutyType) {
      missing.push('Duty Type "Local Rate"');
    } else {
      this.advanceTableForm.patchValue({
        packageTypeID: dutyType.packageTypeID,
        packageType: dutyType.packageType,
      });
      this.getPackageTypeID(dutyType.packageTypeID, dutyType.packageType);
    }

    try {
      await this.waitUntil(() => this.toArray(this.PackageList).length > 0, 20000);
    } catch {
      if (!dutyType) {
        return missing.join(', ') + ' was not found.';
      }
      return 'Could not load packages for the selected duty type.';
    }

    const pkg = this.findByTestName(this.PackageList, '4 Hrs 40 Kms', ['package'])
      || this.findByTestName(this.PackageList, '4/40', ['package']);
    if (!pkg) {
      missing.push('Package "4 Hrs 40 Kms"');
    } else {
      this.advanceTableForm.patchValue({ package: pkg.package });
      this.getPackageID(pkg.packageID);
    }

    const rateTypeForLists = this.resolveTestBookingRateType();
    this.InitCity(rateTypeForLists);
    this.InitDropOffCity(rateTypeForLists);
    this.InitVehicle(rateTypeForLists);
    this.InitPaymentMode();

    try {
      await this.waitUntil(() => this.toArray(this.VehicleList).length > 0, 20000);
    } catch {
      missing.push('Vehicle list');
    }
    const vehicle = this.findByTestName(this.VehicleList, 'Maruti Dzire', ['vehicle', 'vehicleName']);
    if (!vehicle) {
      missing.push('Vehicle "Maruti Dzire"');
    } else {
      this.advanceTableForm.patchValue({ vehicle: vehicle.vehicle });
      this.getVehicleID(vehicle.vehicleID, vehicle.vehicleCategoryID);
    }

    try {
      await this.waitUntil(() => this.toArray(this.CityList).length > 0, 20000);
    } catch {
      missing.push('Pickup city list');
    }
    if (this.toArray(this.CityList).length > 0) {
      const city = this.toArray(this.CityList)[0];
      this.advanceTableForm.patchValue({ pickupCity: city.geoPointName });
      this.getCityID(city.geoPointID);
    }

    try {
      await this.waitUntil(() => this.toArray(this.PaymentModeList).length > 0, 20000);
    } catch {
      missing.push('Payment mode list');
    }
    const payment = this.findByTestName(this.PaymentModeList, 'BTC', ['modeOfPayment']);
    if (!payment) {
      missing.push('Payment "BTC"');
    } else {
      this.advanceTableForm.patchValue({ modeOfPayment: payment.modeOfPayment });
      this.getPaymentModeID(payment.modeOfPaymentID);
    }

    try {
      await this.waitUntil(() => this.toArray(this.ServiceLocationList).length > 0, 15000);
    } catch {
      this.InitServiceLocation();
      try {
        await this.waitUntil(() => this.toArray(this.ServiceLocationList).length > 0, 15000);
      } catch { /* reported below */ }
    }
    let headOffice = this.findByTestName(
      this.ServiceLocationList,
      'Head Office',
      ['organizationalEntityName']
    );
    if (!headOffice) {
      this.InitServiceLocation();
      try {
        await this.waitUntil(() =>
          !!this.findByTestName(this.ServiceLocationList, 'Head Office', ['organizationalEntityName']),
          15000
        );
      } catch { /* reported below */ }
      headOffice = this.findByTestName(
        this.ServiceLocationList,
        'Head Office',
        ['organizationalEntityName']
      );
    }
    if (!headOffice) {
      missing.push('Service Location "Head Office"');
    } else {
      this.advanceTableForm.patchValue({ serviceLocation: headOffice.organizationalEntityName });
      this.getServiceLocationIDBasedOnCity(headOffice.organizationalEntityID);
    }

    await this.applyTestBookingBookerAndGuest(customerID, customerGroupID, missing);

    const raw = this.advanceTableForm.getRawValue();
    if (!raw.tripType) {
      this.advanceTableForm.patchValue({ tripType: 'Local' });
    }
    if (!raw.reservationSource) {
      this.advanceTableForm.patchValue({ reservationSourceID: 20, reservationSource: 'Email' });
    }

    this.locationTimeSet(pickupTime);
    await this.applyTestBookingRefAndRequestNumbers(missing);
    this.disableTestBookingFields();

    if (missing.length) {
      return 'Could not find: ' + missing.join(', ') + '. Save is blocked until these exist.';
    }
    return null;
  }

  private async applyTestBookingBookerAndGuest(customerID: any, customerGroupID: any, missing: string[]): Promise<void> {
    try {
      await this.waitUntil(() => this.toArray(this.BookerList).length > 0, 12000);
    } catch { /* try prefix lookup */ }
    let booker = this.findByTestName(this.BookerList, 'Mayank Mishra', ['customerPersonName']);
    if (!booker && customerID) {
      try {
        const prefixList = this.toArray(await this.toPromise(
          this._generalService.getCustomerPersonPrefix(customerID, 'Mayank')
        ));
        booker = this.findByTestName(prefixList, 'Mayank Mishra', ['customerPersonName']);
        if (booker) {
          this.BookerList = [...(this.BookerList || []), booker];
          this.advanceTableForm.controls['booker'].setValidators([
            Validators.required,
            this.primaryBookerValidator(this.BookerList),
          ]);
          this.advanceTableForm.controls['booker'].updateValueAndValidity({ emitEvent: false });
        }
      } catch { /* keep missing */ }
    }
    if (!booker) {
      missing.push('Booker "Mayank Mishra"');
    } else {
      const bookerLabel = [
        booker.customerPersonName,
        booker.gender,
        booker.importance,
        booker.phone,
        booker.customerDepartment,
        booker.customerDesignation,
        booker.customerName,
      ].join('-');
      this.advanceTableForm.patchValue({ booker: bookerLabel });
      this.getBookerID(booker.customerPersonID);
    }

    try {
      await this.waitUntil(() => this.toArray(this.PassengerList).length > 0, 12000);
    } catch { /* try prefix lookup */ }
    let guest = this.findByTestName(this.PassengerList, 'Anand Awasthy', ['customerPersonName']);
    if (!guest && customerID) {
      try {
        const prefixList = this.toArray(await this.toPromise(
          this._generalService.getCustomerPersonPrefix(customerID, 'Anand')
        ));
        guest = this.findByTestName(prefixList, 'Anand Awasthy', ['customerPersonName']);
        if (guest) {
          this.PassengerList = [...(this.PassengerList || []), guest];
          this.advanceTableForm.controls['passenger'].setValidators([
            Validators.required,
            this.PassengerValidator(this.PassengerList),
          ]);
          this.advanceTableForm.controls['passenger'].updateValueAndValidity({ emitEvent: false });
        }
      } catch { /* keep missing */ }
    }
    if (!guest) {
      missing.push('Guest "Anand Awasthy"');
    } else {
      this.advanceTableForm.patchValue({ passenger: this.buildPassengerDisplay(guest) });
      this.getPassengerID(guest.customerPersonID, guest.customerPersonName);
    }
  }

  private async applyTestBookingRefAndRequestNumbers(missing: string[]): Promise<void> {
    const value = '1234';
    this.advanceTableForm.controls['referenceNumber']?.setValue(value, { emitEvent: false });

    const customerID = this.advanceTableForm.getRawValue()?.customerID || this.customerID;
    await this.ensureTestBookingCustomerFields(customerID);

    const fields = this.toArray(this.CustomerExtraFieldList);
    const refField = this.findTestBookingCsfField(fields, ['refno', 'referencenumber'], true);
    const requestField = this.findTestBookingCsfField(fields, ['requestno', 'requestnumber'], false);

    if (refField?.fieldName) {
      this.setTestBookingCsfValue(refField.fieldName, value);
    } else {
      missing.push('Ref No');
    }

    if (requestField?.fieldName) {
      this.setTestBookingCsfValue(requestField.fieldName, value);
    } else {
      missing.push('Request No');
    }

    this.getFieldValues();
  }

  private async ensureTestBookingCustomerFields(customerID: any): Promise<void> {
    const controlsReady = () => {
      const fields = this.toArray(this.CustomerExtraFieldList);
      return fields.length > 0 && fields.every((field) =>
        !!this.resolveCustomerFieldControlKey(field?.fieldName)
      );
    };

    if (controlsReady()) {
      return;
    }

    if (customerID) {
      try {
        const data = await this.toPromise(
          this._generalService.GetCustomerRentNetFieldsBasedOnCustomerID(customerID)
        );
        this.applyTestBookingCustomerFieldControls(this.toArray(data));
      } catch {
        this.InitProjectCode();
      }
    } else {
      this.InitProjectCode();
    }

    try {
      await this.waitUntil(controlsReady, 15000);
    } catch { /* missing fields reported by caller */ }
  }

  private applyTestBookingCustomerFieldControls(incomingFields: any[]): void {
    incomingFields.forEach((ele) => {
      const fieldName = String(ele?.fieldName ?? '').trim();
      if (!fieldName) {
        return;
      }
      const isMandatory = ele.isMandatory ? [Validators.required] : [];
      const existingControl = this.advanceTableForm.controls[fieldName];
      if (existingControl) {
        existingControl.setValidators(isMandatory);
        existingControl.updateValueAndValidity({ emitEvent: false });
      } else {
        this.advanceTableForm.addControl(fieldName, new FormControl('', isMandatory));
      }
      if (!this.arr1.includes(ele.customerReservationFieldID)) {
        this.arr1.push(ele.customerReservationFieldID);
      }
      if (!this.arr2.includes(fieldName)) {
        this.arr2.push(fieldName);
      }
    });
    this.CustomerExtraFieldList = incomingFields;
    this.advanceTableForm.patchValue({
      customerReservationFieldID: this.arr1,
      fieldName: this.arr2,
    });
  }

  private findTestBookingCsfField(fields: any[], compactNeedles: string[], excludeRequest: boolean): any {
    return fields.find((field) => {
      const compact = String(field?.fieldName ?? '').toLowerCase().replace(/[^a-z0-9]/g, '');
      if (!compact) {
        return false;
      }
      if (excludeRequest && compact.includes('request')) {
        return false;
      }
      return compactNeedles.some((needle) => compact === needle || compact.includes(needle));
    }) || null;
  }

  private setTestBookingCsfValue(fieldName: string, value: string): void {
    this.setCustomerFieldValue(fieldName, value);
    const controlKey = this.resolveCustomerFieldControlKey(fieldName);
    const control = controlKey ? this.advanceTableForm.controls[controlKey] : this.advanceTableForm.get(fieldName);
    if (control) {
      control.setValue(value, { emitEvent: false });
      if (!control.disabled) {
        control.disable({ emitEvent: false });
      }
    }
  }

  private resolveTestBookingRateType(): string {
    const packageType = String(this.packageType || this.advanceTableForm?.getRawValue()?.packageType || '').trim();
    if (/rate$/i.test(packageType)) {
      return packageType;
    }
    return 'Local Rate';
  }

  private disableTestBookingFields(): void {
    [
      'customerCustomerGroup',
      'customerType',
      'packageType',
      'package',
      'passenger',
      'booker',
      'pickupDate',
      'ticketNumber',
      'vehicle',
      'modeOfPayment',
      'referenceNumber',
    ].forEach((name) => {
      const control = this.advanceTableForm?.get(name);
      if (control && !control.disabled) {
        control.disable({ emitEvent: false });
      }
    });
  }

  private findByTestName(list: any[], wanted: string, keys: string[], preferExact = false): any {
    const rows = this.toArray(list);
    if (!wanted || !rows.length) {
      return null;
    }
    const wantedNorm = this.normalizeTestLabel(wanted);
    const read = (row: any) => keys.map((key) => String(row?.[key] ?? '')).join(' ');
    const exact = rows.find((row) => this.normalizeTestLabel(read(row)) === wantedNorm);
    if (exact) {
      return exact;
    }
    if (preferExact) {
      const exactWord = rows.find((row) => this.normalizeTestLabel(read(row)) === wantedNorm);
      if (exactWord) {
        return exactWord;
      }
    }
    return rows.find((row) => {
      const actual = this.normalizeTestLabel(read(row));
      return actual.includes(wantedNorm) || wantedNorm.includes(actual);
    }) || null;
  }

  private normalizeTestLabel(value: any): string {
    return String(value ?? '').trim().toLowerCase().replace(/\s+/g, '');
  }

  private toPromise<T>(obs: Observable<T>): Promise<T> {
    return new Promise((resolve, reject) => {
      obs.subscribe({
        next: (value) => resolve(value),
        error: (err) => reject(err),
      });
    });
  }

  /** Resolves/rejects when save finishes after soft-capping bypass dialog Continue. */
  private softCapSaveHooks: { resolve: () => void; reject: (err: any) => void } | null = null;

  private resolveSoftCapSaveHooks(): void {
    const hooks = this.softCapSaveHooks;
    this.softCapSaveHooks = null;
    hooks?.resolve();
  }

  private rejectSoftCapSaveHooks(err: any): void {
    const hooks = this.softCapSaveHooks;
    this.softCapSaveHooks = null;
    hooks?.reject(err);
  }

  private saveReservationAfterSoftCappingBypass(payload: {
    softCappingByPassReason: string;
    softCappingByPassDetails: string;
    softCappingByPassApproverID: number;
  }): Promise<void> {
    return new Promise((resolve, reject) => {
      this.applySoftCappingBypassPayload(payload);
      this.softCapSaveHooks = { resolve, reject };
      try {
        if (this.action === 'edit') {
          this.PutForReservationEdit();
        } else {
          this.CheckValidationForSameReservation();
        }
      } catch (err) {
        this.rejectSoftCapSaveHooks(err);
      }
    });
  }

  private waitUntil(check: () => boolean, timeoutMs = 15000, intervalMs = 200): Promise<void> {
    return new Promise((resolve, reject) => {
      const started = Date.now();
      const tick = () => {
        if (check()) {
          resolve();
          return;
        }
        if (Date.now() - started > timeoutMs) {
          reject(new Error('timeout'));
          return;
        }
        setTimeout(tick, intervalMs);
      };
      tick();
    });
  }

  public confirmAdd(): void 
  {
    if (this.buttonDisabled && !this.testBookingMode) {
      return;
    }
    // Sync CSF arrays from live controls before validation/save.
    this.applyCustomerSpecificFieldsToForm(this.buildCustomerSpecificFieldsPayload());
    if (!this.validateReservationForm()) {
      return;
    }
    this.checkReservationCappingForSave().then((gate) => {
      if (gate === 'abort' || gate === 'done') {
        return;
      }
      if (this.action === 'edit') 
      {
        this.PutForReservationEdit();
      } 
      else 
      {
        this.CheckValidationForSameReservation();
      }
    });
  }

  InitCompanyForCustomer()
  {
    this._generalService.GetCompanyIDBasedOnCustomer(this.advanceTableForm.value.customerID || this.advanceTable.customerID).subscribe(
      data=>
        {
          this.ecoCompanyID=data;
          this.advanceTableForm.patchValue({ecoCompanyID:this.ecoCompanyID});
        }
    );
  }

  getReservationStatusLog()
  {
    this.reservationService.getReservationStatusLog(this.ReservationID).subscribe(
      data=>
        {
          this.advanceTableRSL=data;
          this.advanceTableForm.patchValue({reservationStatusText:this.advanceTableRSL.reservationStatusText});
          this.advanceTableForm.patchValue({reservationStatusDetails:this.advanceTableRSL.reservationStatusDetails});
          this.advanceTableForm.patchValue({reservationStatusChangedByID:this.advanceTableRSL.reservationStatusChangedByID});

        }
    );
  }

  // Parses a date value coming from the form in one of the many shapes
  // the page hands us (Date, ISO string, "DD/MM/YYYY", "DD-MM-YYYY",
  // "YYYY-MM-DD", etc.). Returns a moment or null if none match.
  private parseFlexibleDate(value: any): moment.Moment | null {
    if (value === null || value === undefined || value === '') { return null; }
    if (value instanceof Date) {
      const m = moment(value);
      return m.isValid() ? m : null;
    }
    const candidates = [
      moment.ISO_8601,
      'YYYY-MM-DDTHH:mm:ss',
      'YYYY-MM-DDTHH:mm:ss.SSSZ',
      'YYYY-MM-DD',
      'DD/MM/YYYY',
      'DD-MM-YYYY',
      'MM/DD/YYYY',
    ];
    const m = moment(value, candidates as any, true);
    if (m.isValid()) { return m; }
    const loose = moment(value);
    return loose.isValid() ? loose : null;
  }

  // Parses a time value in any shape we've seen on the page (Date, ISO
  // datetime, "HH:mm", "HH:mm:ss", "h:mm A"). Returns a moment or null.
  private parseFlexibleTime(value: any): moment.Moment | null {
    if (value === null || value === undefined || value === '') { return null; }
    if (value instanceof Date) {
      const m = moment(value);
      return m.isValid() ? m : null;
    }
    const candidates = [
      moment.ISO_8601,
      'YYYY-MM-DDTHH:mm:ss',
      'YYYY-MM-DDTHH:mm:ss.SSSZ',
      'HH:mm',
      'HH:mm:ss',
      'h:mm A',
      'hh:mm A',
    ];
    const m = moment(value, candidates as any, true);
    if (m.isValid()) { return m; }
    const loose = moment(value);
    return loose.isValid() ? loose : null;
  }

  // Best-effort client-side drop-off computation. Reads the selected
  // package label (e.g. "4 Hrs /40 Kms", "8 Hrs 80 Kms", "12 hr") and,
  // if it contains a usable hour count, sets Drop-off Date / Drop-off
  // Time / ETR Time = Pickup + hours. No-op when any required piece is
  // missing so we never stamp garbage into the form.
  private capturePersistedDropOffFromServer(): void {
    if (!this.shouldUseEditPrefill() || !this.advanceTable) {
      this.persistedDropOffFromServer = null;
      this.dropOffAutoCalcAllowed = true;
      return;
    }
    this.persistedDropOffFromServer = {
      dropOffDate: this.advanceTable.dropOffDate,
      dropOffTime: this.advanceTable.dropOffTime,
      etrDate: this.advanceTable.etrDate,
      etrTime: this.advanceTable.etrTime,
    };
    // On reopen, always prefer DB drop-off until the user changes pickup/package/time.
    this.dropOffAutoCalcAllowed = false;
  }

  private shouldPreservePersistedDropOffOnAutoCalc(): boolean {
    return this.shouldUseEditPrefill() && !this.dropOffAutoCalcAllowed;
  }

  private markDropOffScheduleForAutoRecalc(): void {
    this.dropOffAutoCalcAllowed = true;
  }

  private reapplyPersistedDropOffFromServerIfNeeded(): void {
    if (!this.shouldPreservePersistedDropOffOnAutoCalc() || !this.persistedDropOffFromServer) {
      return;
    }
    const persisted = this.persistedDropOffFromServer;
    this.advanceTableForm.patchValue({
      dropOffDate: this.coerceApiDate(persisted.dropOffDate),
      dropOffTime: this.coerceReservationDropOffDateTime(persisted.dropOffDate, persisted.dropOffTime),
      etrDate: this.coerceApiDate(persisted.etrDate),
      etrTime: this.coerceReservationDropOffDateTime(persisted.etrDate, persisted.etrTime)
        ?? this.coerceApiDateTime(persisted.etrTime),
    }, { emitEvent: false });
  }

  private applyLocalPackageDropOff(pickupDateMoment: moment.Moment | null, pickupTimeMoment: moment.Moment | null): void {
    if (this.shouldPreservePersistedDropOffOnAutoCalc()) {
      return;
    }
    if (!pickupDateMoment || !pickupDateMoment.isValid()) { return; }
    if (!pickupTimeMoment || !pickupTimeMoment.isValid()) { return; }

    const packageLabel: string = this.advanceTableForm.value.package
      || (this.advanceTable && (this.advanceTable as any).package)
      || '';
    const hours = this.extractPackageHours(packageLabel);
    if (!hours) { return; }

    // Some package types (on-demand / long-term / outstation variants)
    // deliberately leave drop-off blank on the server side. Respect that
    // if we can detect it locally from the packageType label.
    const packageType: string = this.advanceTableForm.value.packageType
      || (this.advanceTable && (this.advanceTable as any).packageType)
      || '';
    const blankTypes = ['Local On Demand', 'Long Term Rental', 'Outstation Lumpsum', 'Outstation OneWay Trip', 'Outstation Round Trip'];
    if (blankTypes.some(t => packageType.toLowerCase().includes(t.toLowerCase()))) {
      return;
    }

    const combined = moment({
      year: pickupDateMoment.year(),
      month: pickupDateMoment.month(),
      day: pickupDateMoment.date(),
      hour: pickupTimeMoment.hour(),
      minute: pickupTimeMoment.minute(),
    });
    if (!combined.isValid()) { return; }

    const dropOff = combined.clone().add(hours, 'hours');
    const dropOffDateStr = dropOff.format('YYYY-MM-DD');

    this.advanceTableForm.patchValue(
      { dropOffDate: dropOffDateStr, dropOffTime: dropOff.toDate(), etrTime: dropOff.toDate() },
      { emitEvent: false }
    );
  }

  // Extracts the hour count from a package label. Handles shapes like
  // "4 Hrs /40 Kms", "8 Hrs", "12hr", "24 Hours" - returns null if none.
  private extractPackageHours(label: string): number | null {
    if (!label) { return null; }
    const match = label.match(/(\d+(?:\.\d+)?)\s*(?:hrs?|hours?|h)\b/i);
    if (!match) { return null; }
    const hours = parseFloat(match[1]);
    return isNaN(hours) || hours <= 0 ? null : hours;
  }

  getETRDropOffTime()
  {
    if (this.shouldPreservePersistedDropOffOnAutoCalc()) {
      this.reapplyPersistedDropOffFromServerIfNeeded();
      return;
    }

    // Prefer live form values, then local state, then the loaded reservation
    // record (edit mode). This lets the call succeed whether the user is
    // editing an existing reservation or filling a fresh one, in any order.
    const av: any = this.advanceTable || {};
    var packageID = this.advanceTableForm.value.packageID || this.packageID || av.packageID;
    var contractID = this.advanceTableForm.value.contractID || this.contractID || av.contractID;
    var vehicleID = this.advanceTableForm.value.vehicleID || this.vehicleID || av.vehicleID;
    var cityID = this.advanceTableForm.value.pickupCityID || this.cityID || av.pickupCityID;

    // `pickupDate` / `pickupTime` can arrive as Date objects (from the Owl
    // date-time picker), ISO strings, "DD/MM/YYYY" strings, or "HH:mm"
    // strings depending on edit vs. new flow. moment(...) with no format
    // silently returns "Invalid date" for anything non-ISO, which would
    // still satisfy a truthy check -> the URL gets "Invalid%20date" in a
    // path segment and the backend returns 400. Parse safely instead.
    const rawPickupDate = this.advanceTableForm.value.pickupDate ?? av.pickupDate;
    const rawPickupTime = this.advanceTableForm.value.pickupTime ?? av.pickupTime;

    const pickupDateMoment = this.parseFlexibleDate(rawPickupDate);
    const pickupTimeMoment = this.parseFlexibleTime(rawPickupTime);

    const pickupDate = pickupDateMoment && pickupDateMoment.isValid()
      ? pickupDateMoment.format('DD-MM-YYYY')
      : null;
    const pickupTime = pickupTimeMoment && pickupTimeMoment.isValid()
      ? pickupTimeMoment.format('HH:mm')
      : null;

    // Guard: the backend URL is a path-parameter style, so any undefined /
    // empty value would be serialised as the literal string "undefined" and
    // cause the request to fail silently, leaving the Drop-off Time field
    // blank. If the server call isn't possible yet, fall back to a purely
    // client-side "pickup + package duration" computation so the field
    // isn't left empty while the user is still filling the form.
    if (!packageID || !contractID || !vehicleID || !cityID || !pickupTime || !pickupDate) {
      this.applyLocalPackageDropOff(pickupDateMoment, pickupTimeMoment);
      return;
    }

    // Pre-fill drop-off locally from the package hours so the field is never
    // empty while waiting for the API, and to cover the case where the API
    // itself returns nothing meaningful for this combo.
    this.applyLocalPackageDropOff(pickupDateMoment, pickupTimeMoment);

    this.reservationService.getTimeForDropoffTime(packageID,pickupTime,pickupDate,contractID,vehicleID,cityID).subscribe(
    (data:any)=>
    {
      if (this.shouldPreservePersistedDropOffOnAutoCalc()) {
        this.reapplyPersistedDropOffFromServerIfNeeded();
        return;
      }
      if (!data) { return; }
      if(data.packageType === 'Local On Demand' || data.packageType === 'Long Term Rental' || data.packageType === 'Outstation Lumpsum' || data.packageType === 'Outstation OneWay Trip' || data.packageType === 'Outstation Round Trip')
      {
        this.advanceTableForm.controls['dropOffTime'].setValue('', { emitEvent: false });
        this.advanceTableForm.controls['etrTime'].setValue('', { emitEvent: false });
      }
      else
      {
        var timeBasedOnPackage = data.dropOffTime;
        var DropOffDate = data.dropOffDate;
        const etrPatch: Record<string, unknown> = {};
        if (DropOffDate) {
          etrPatch.dropOffDate = DropOffDate;
        }
        if (timeBasedOnPackage) {
          const parsed = moment(timeBasedOnPackage, 'HH:mm');
          if (parsed.isValid()) {
            etrPatch.dropOffTime = parsed.toDate();
          }
        }
        var etrTime = data.etrTime;
        if (etrTime) {
          const parsedEtr = moment(etrTime, 'HH:mm');
          if (parsedEtr.isValid()) {
            etrPatch.etrTime = parsedEtr.toDate();
          }
        }
        if (Object.keys(etrPatch).length > 0) {
          this.advanceTableForm.patchValue(etrPatch, { emitEvent: false });
        }
      }
    },
    (err: any) => {
      console.warn('[reservation] getETRDropOffTime failed', err);
    });
  }

  openAddStops()
 {
   const dialogRef = this.dialog.open(FormDialogReservationStopDetailsComponent, 
    {
      width:'50%',
      data: 
        {
          advanceTable: this.advanceTable,
          action: 'add',
          reservationID:this.ReservationID,
        }
    });
    dialogRef.afterClosed().subscribe((res: any) => {
      this.emitEventToChild();
    });
 }

 emitEventToChild() 
  {
    this.eventsSubject.next(true);
  }

ShowDataForStops()
 {
  if(this.action === 'edit')
  {
    const dialogRef = this.dialog.open(StopDetailsShowComponent, 
      {
        width:'50%',
        data: 
          {
            reservationID:this.ReservationID,
          }
      });
      dialogRef.afterClosed().subscribe((res: any) => {
        this.emitEventToChild();
      });
   }
   else
   {
    const dialogRef = this.dialog.open(StopDetailsShowComponent, 
      {
        width:'50%',
        data: 
          {
            reservationID:this.reservationID,
          }
      });
      dialogRef.afterClosed().subscribe((res: any) => {
        this.emitEventToChild();
      });
    }
   }

   onDatepickerChange(event: any): void {
    const inputElement = event.targetElement;
    if (inputElement) {
      this.onBlurUpdateDate({ target: inputElement});
    }
  }

   onBlurUpdateDate(event: any): void {
     //let value= this._generalService.resetDateiflessthan12(event.target.value);
     let value = event.target.value;
  
  const validDate = moment(value, 'DD/MM/YYYY', true).isValid();
  if (validDate) {
    const selectedDate = moment(value, 'DD/MM/YYYY').startOf('day');
    const today = moment().startOf('day');
    if (selectedDate.isBefore(today) && !this.canThisRoleCreateBackDateBooking()) {
      Swal.fire({
        title: '',
        text: 'You are not allowed to create back date booking',
        icon: 'warning'
      });
      this.advanceTableForm.get('pickupDate')?.setValue('');
      this.pickupDate = '';
      if (event?.target) {
        event.target.value = '';
      }
      return;
    }
    const formattedDate = moment(value, 'DD/MM/YYYY').toDate();
      this.advanceTableForm.get('pickupDate')?.setValue(formattedDate);    
  } else {
    this.advanceTableForm.get('pickupDate')?.setErrors({ invalidDate: true });
  }
  if (this.isValidPickupDateInput(value)) {
    this.onPickupDateChangeAndLocationTimeSet(value);
  }
  this.pickupDate = value;
  this.GetReservationCapping(this.customerGroupID,this.customerID,this.pickupDate,this.cityID,this.packageTypeID,this.vehicleID);
}

private isValidPickupDateInput(value: string): boolean {
  const trimmedValue = (value || '').trim();
  if (!trimmedValue) {
    return false;
  }

  // Time-only parsing can yield epoch-based strings; ignore those here.
  if (trimmedValue.includes('1970')) {
    return false;
  }

  return moment(trimmedValue, 'DD/MM/YYYY', true).isValid();
}

onBlurUpdateDateEdit(value: string): void {  
  const validDate = moment(value, 'DD/MM/YYYY', true).isValid();
  if (validDate) {
    const formattedDate = moment(value, 'DD/MM/YYYY').toDate();
    if(this.action==='edit')
    {
      this.advanceTable.pickupDate=formattedDate
    }
    else{
      this.advanceTableForm.get('pickupDate')?.setValue(formattedDate);
    }
    
  } else {
    this.advanceTableForm.get('pickupDate')?.setErrors({ invalidDate: true });
  }
}

onTimeInput(event: any): void {
  const inputValue = event.target.value;
  const parsedTime = new Date(`1970-01-01T${inputValue}`);
  if (!isNaN(parsedTime.getTime())) {
      this.advanceTableForm.get('pickupTime').setValue(parsedTime);
  }
  this.locationTimeSet(this.advanceTableForm.value.pickupTime);
}

private canThisRoleCreateBackDateBooking(): boolean {
  const rawValue = localStorage.getItem('canThisRoleCreateBackDateBooking');
  if (rawValue == null) {
    return false;
  }
  const normalized = rawValue.toString().trim().toLowerCase();
  return normalized === 'true' || normalized === '1';
}

  getDataForReservation()
  {
    this.reservationService.getDataForReservation(this.reservationID).subscribe(
      data=>
        {
          this.dataForReservationList=data;
          this.customerGroupID=this.dataForReservationList.customerGroupID;
          this.customerGroup=this.dataForReservationList.customerGroup;
          this.customerID=this.dataForReservationList.customerID;
          this.refreshReservationCustomerAlerts();
          this.customer=this.dataForReservationList.customerName;
          this.customerTypeID=this.dataForReservationList.customerTypeID;
          this.customerType=this.dataForReservationList.customerType;
          this.primaryBookerID=this.dataForReservationList.primaryBookerID;
          this.primaryBooker=this.dataForReservationList.primaryBooker;
          this.gender=this.dataForReservationList.gender;
          this.importance=this.dataForReservationList.importance;
          this.phone=this.dataForReservationList.phone;
          this.customerDepartment=this.dataForReservationList.customerDepartment;
          this.customerDesignation=this.dataForReservationList.customerDesignation;
          this.customerForBooker=this.dataForReservationList.customerForBooker;
          this.customerDetailData={customerGroup:this.customerGroup,customerGroupID:this.customerGroupID,
            customerID:this.customerID,customerName:this.customer}
          this.advanceTableForm.patchValue({customerTypeID:this.customerTypeID});
          this.advanceTableForm.patchValue({customerType:this.customerType});
          this.advanceTableForm.patchValue({customerID:this.customerID});
          this.advanceTableForm.patchValue({customerGroupID:this.customerGroupID});
          this.advanceTableForm.patchValue({customerCustomerGroup:this.customer+'-'+this.customerGroup});
          this.advanceTableForm.patchValue({primaryBookerID:this.primaryBookerID});
          this.advanceTableForm.patchValue({booker:this.primaryBooker+'-'+this.gender+'-'+this.importance+'-'+this.phone+'-'+this.customerDepartment+'-'+this.customerDesignation+'-'+this.customerForBooker});
          this.InitCompanyForCustomer();
          this.InitBooker();
          this.InitPassenger();
          this.InitProjectCode();
          this.GetIsGSTMandatoryWithResrvation(this.customerGroupID);
          this.InitReservationInvoiceGSTDetails( this.customerID);
          this.InitCustomerCustomerGroup();
          this.GetReservationCapping(this.customerGroupID,this.customerID,this.pickupDate,this.cityID,this.packageTypeID,this.vehicleID);
          this.getETRDropOffTime();
        },
      (error: HttpErrorResponse) => {
        this.dataForReservationList = null;
      }
    );
  }

  private getCurrentReservationID(): any {
    return this.ReservationID
      || this.reservationID
      || this.advanceTableForm?.getRawValue()?.reservationID
      || this.advanceTable?.reservationID;
  }

  private rememberAuditReservationId(id?: any): void {
    const reservationId = id ?? this.getCurrentReservationID();
    if (!reservationId) {
      return;
    }
    try {
      sessionStorage.setItem('audit_reservationId', String(reservationId));
    } catch {}
  }

  ngOnDestroy(): void {
    try {
      sessionStorage.removeItem('audit_reservationId');
    } catch {}
  }

  private shouldUseEditPrefill(): boolean {
    const normalizedAction = (this.action || '').toString().trim().toLowerCase();
    return normalizedAction === 'edit';
  }

  isAllotmentLockedForEdit(): boolean {
    const allotment = String(this.allotmentStatus ?? '').trim().toLowerCase();
    const allotmentType = String(this.allotmentType ?? '').trim().toLowerCase();
    const status = String(this.status ?? '').trim().toLowerCase();
    return allotment === 'alloted' && allotmentType === 'hard' && !status.includes('changes allow');
  }

  showError(controlName: string): boolean {
    const control = this.advanceTableForm.get(controlName);
    return control?.hasError('required') && (control.touched || control.dirty);
  }

  //---------- Reservation Capping ----------
  /** Hard/soft capping applies only while creating a new booking, not when revisiting to edit an existing reservation. */
  private shouldSkipReservationCapping(): boolean {
    if (this.shouldUseEditPrefill()) {
      return true;
    }
    const loadedReservationId = this.advanceTable?.reservationID;
    if (
      !this.isEmptyId(loadedReservationId)
      && !this.isEmptyId(this.advanceTable?.vehicleID)
      && !this.isEmptyId(this.advanceTable?.pickupCityID)
      && this.advanceTable?.pickupDate
    ) {
      return true;
    }
    return false;
  }

  private getCustomerGroupDisplayName(): string {
    if (this.customerGroup) {
      return this.customerGroup;
    }
    const customerCustomerGroup = this.advanceTableForm?.get('customerCustomerGroup')?.value;
    if (customerCustomerGroup && typeof customerCustomerGroup === 'string') {
      const separatorIndex = customerCustomerGroup.indexOf('-');
      if (separatorIndex >= 0) {
        return customerCustomerGroup.substring(separatorIndex + 1).trim();
      }
      return customerCustomerGroup.trim();
    }
    return '';
  }

  private clearVehicleAfterCappingBlock(): void {
    this.vehicleID = null;
    this.vehicleCategoryID = null;
    this.advanceTableForm.patchValue({
      vehicle: '',
      vehicleID: '',
      vehicleCategoryID: '',
    }, { emitEvent: false });
  }

  private getVehicleDisplayName(vehicleId?: any): string {
    const fromForm = String(this.advanceTableForm?.get('vehicle')?.value ?? '').trim();
    if (fromForm) {
      return fromForm;
    }
    const id = vehicleId ?? this.vehicleID ?? this.advanceTableForm?.get('vehicleID')?.value;
    if (id != null && id !== '') {
      const match = this.toArray(this.VehicleList).find((v: any) => String(v?.vehicleID) === String(id));
      if (match?.vehicle) {
        return String(match.vehicle).trim();
      }
    }
    return String(this.advanceTable?.vehicle ?? '').trim();
  }

  /** Contract dropdown label is often "Vehicle -- Category -- Category"; message needs vehicle name only. */
  private getVehicleNameOnly(vehicleId?: any): string {
    const label = this.getVehicleDisplayName(vehicleId);
    if (!label) {
      return '';
    }
    const parts = label.split(/\s+--\s+/);
    return parts[0].trim();
  }

  private buildReservationCappingLimitMessage(bookingCount: number, cap: number, vehicleId?: any): string {
    const customerGroup = this.getCustomerGroupDisplayName();
    const car = this.getVehicleNameOnly(vehicleId);
    const city = this.advanceTableForm?.get('pickupCity')?.value || '';
    const dutyType = this.advanceTableForm?.get('packageType')?.value || '';
    const rawDate = this.pickupDate ?? this.advanceTableForm?.get('pickupDate')?.value;
    let dateDisplay = '';
    if (rawDate) {
      const formatted = moment(rawDate, ['DD/MM/YYYY', moment.ISO_8601], true);
      dateDisplay = formatted.isValid() ? formatted.format('DD/MM/YYYY') : String(rawDate);
    }
    return [
      'Booking limit reached.',
      '',
      `Customer Group: ${customerGroup}`,
      `Car: ${car}`,
      `City: ${city}`,
      `Duty Type: ${dutyType}`,
      `Date: ${dateDisplay}`,
      `Booked: ${bookingCount} of ${cap}`,
      '',
      'This booking cannot be made. Choose another Date, Car or Duty Type, or ask an admin to raise the limit.',
    ].join('\n');
  }

  private formatPickupDateForCappingApi(pickupDate: any): string | null {
    const parsed = this.parseFlexibleDate(pickupDate);
    return parsed ? parsed.format('YYYY-MM-DD') : null;
  }

  private getReservationCappingRequestParams(): {
    customerGroupID: any;
    customerID: any;
    cityID: any;
    packageTypeID: any;
    vehicleID: any;
    pickupDate: any;
  } | null {
    const raw = this.advanceTableForm.getRawValue();
    const customerGroupID = this.customerGroupID || raw.customerGroupID;
    const customerID = this.customerID || raw.customerID;
    const cityID = this.cityID || raw.pickupCityID;
    const packageTypeID = this.packageTypeID || raw.packageTypeID;
    const vehicleID = this.vehicleID || raw.vehicleID;
    const pickupDate = this.pickupDate ?? raw.pickupDate;
    if (!customerGroupID || !customerID || !pickupDate || !cityID || !packageTypeID || !vehicleID) {
      return null;
    }
    return { customerGroupID, customerID, cityID, packageTypeID, vehicleID, pickupDate };
  }

  private showReservationCappingLimitSwal(bookingCount: number, cap: number, vehicleID: any): void {
    const cappingMessage = this.buildReservationCappingLimitMessage(bookingCount, cap, vehicleID);
    Swal.fire({
      title: '',
      html: `<div style="text-align:left;white-space:pre-line;">${cappingMessage.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>`,
      icon: 'warning',
    });
  }

  /** Null/blank day cap = no limit; 0 = no bookings allowed that day. */
  private parseCappingCap(data: any): number | null {
    const raw = data?.cap ?? data?.Cap;
    if (raw == null || raw === '') {
      return null;
    }
    const cap = Number(raw);
    return Number.isFinite(cap) ? cap : null;
  }

  /** @returns true when save / selection may proceed; false when hard capping blocks the booking. */
  private handleReservationCappingResponse(data: any, vehicleID: any, clearVehicleOnBlock: boolean): boolean {
    if (!data) {
      return true;
    }
    const cap = this.parseCappingCap(data);
    const bookingCount = Number(data.bookingCount ?? data.BookingCount ?? 0);
    this.bookingCount = bookingCount;
    this.cap = cap;

    if (cap == null) {
      return true;
    }

    if (cap === 0) {
      Swal.fire({
        title: '',
        text: `No cars can be provided for ${this.customer} on the selected date (capping is zero).`,
        icon: 'warning',
      });
      if (clearVehicleOnBlock) {
        this.clearVehicleAfterCappingBlock();
      }
      return false;
    }

    const projected = bookingCount + 1;
    if (projected > cap) {
      this.showReservationCappingLimitSwal(bookingCount, cap, vehicleID);
      if (clearVehicleOnBlock) {
        this.clearVehicleAfterCappingBlock();
      }
      return false;
    }
    return true;
  }

  private getProjectedSoftBookingCount(data: any): number {
    const existing = data?.bookingCount ?? data?.BookingCount ?? 0;
    return Number(existing) + 1;
  }

  private isSoftCappingLimitCrossed(data: any): boolean {
    if (!data) {
      return false;
    }
    const cap = this.parseCappingCap(data);
    if (cap == null) {
      return false;
    }
    if (cap === 0) {
      return true;
    }
    return this.getProjectedSoftBookingCount(data) > cap;
  }

  private buildSoftCappingCrossedMessage(data: any, vehicleId?: any): string {
    const customerGroup = this.getCustomerGroupDisplayName();
    const car = this.getVehicleNameOnly(vehicleId);
    const city = this.advanceTableForm?.get('pickupCity')?.value || '';
    const packageType = this.advanceTableForm?.get('packageType')?.value || '';
    const rawDate = this.pickupDate ?? this.advanceTableForm?.get('pickupDate')?.value;
    let dateDisplay = '';
    if (rawDate) {
      const formatted = moment(rawDate, ['DD/MM/YYYY', moment.ISO_8601], true);
      dateDisplay = formatted.isValid() ? formatted.format('DD/MM/YYYY') : String(rawDate);
    }
    const projected = this.getProjectedSoftBookingCount(data);
    const cap = data?.cap ?? data?.Cap ?? '';
    return `Booking limit crossed for Customer Group: ${customerGroup}, Car: ${car}, City: ${city}, Package Type: ${packageType} on ${dateDisplay}. This will be booking ${projected} against a daily limit of ${cap}. You can continue with a reason and approver.`;
  }

  private fetchSoftCappingData(): Promise<any | null> {
    const params = this.getReservationCappingRequestParams();
    if (!params) {
      return Promise.resolve(null);
    }
    const pickupDateApi = this.formatPickupDateForCappingApi(params.pickupDate);
    if (!pickupDateApi) {
      return Promise.resolve(null);
    }
    return this.toPromise(
      this.reservationService.getSoftReservationCapping(
        params.customerGroupID,
        params.customerID,
        pickupDateApi,
        params.cityID,
        params.packageTypeID,
        params.vehicleID
      )
    ).catch(() => null);
  }

  private runSoftCappingInfoCheck(vehicleID: any): void {
    this.fetchSoftCappingData().then((data) => {
      if (!this.isSoftCappingLimitCrossed(data)) {
        return;
      }
      const message = this.buildSoftCappingCrossedMessage(data, vehicleID);
      Swal.fire({
        title: '',
        html: `<div style="text-align:left;white-space:pre-line;">${message.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</div>`,
        icon: 'warning',
        confirmButtonText: 'OK',
      });
    });
  }

  private applySoftCappingBypassPayload(result: {
    softCappingByPassReason: string;
    softCappingByPassDetails: string;
    softCappingByPassApproverID: number;
  }): void {
    this.softCappingBypassPayload = result;
  }

  private promptSoftCappingBypass(data: any, vehicleID: any): Promise<'proceed' | 'abort' | 'done'> {
    const projected = this.getProjectedSoftBookingCount(data);
    const cap = data?.cap ?? data?.Cap ?? 0;
    const dialogRef = this.dialog.open(SoftCappingBypassDialogComponent, {
      width: '520px',
      disableClose: true,
      autoFocus: false,
      data: {
        summaryMessage: this.buildSoftCappingCrossedMessage(data, vehicleID),
        bookingCount: projected,
        cap,
        onSaveAfterBypass: (payload) => this.saveReservationAfterSoftCappingBypass(payload),
      },
    });
    return this.toPromise(dialogRef.afterClosed()).then((result) => {
      if (!result) {
        this.showNotification(
          'snackbar-info',
          'Save cancelled. Update the booking and click Save again when ready.',
          'bottom',
          'center'
        );
        return 'abort';
      }
      if (result.savedFromDialog) {
        return 'done';
      }
      this.applySoftCappingBypassPayload(result);
      return 'proceed';
    });
  }

  private checkSoftCappingForSave(): Promise<'proceed' | 'abort' | 'done'> {
    const params = this.getReservationCappingRequestParams();
    return this.fetchSoftCappingData().then((data) => {
      if (!this.isSoftCappingLimitCrossed(data)) {
        this.softCappingBypassPayload = null;
        return 'proceed';
      }
      return this.promptSoftCappingBypass(data, params?.vehicleID);
    });
  }

  private checkReservationCappingForSave(): Promise<'proceed' | 'abort' | 'done'> {
    if (this.shouldSkipReservationCapping()) {
      return Promise.resolve('proceed');
    }
    const params = this.getReservationCappingRequestParams();
    if (!params) {
      return Promise.resolve('proceed');
    }
    const pickupDateApi = this.formatPickupDateForCappingApi(params.pickupDate);
    if (!pickupDateApi) {
      return Promise.resolve('proceed');
    }
    return this.toPromise(
      this.reservationService.getReservationCapping(
        params.customerGroupID,
        params.customerID,
        pickupDateApi,
        params.cityID,
        params.packageTypeID,
        params.vehicleID
      )
    )
      .then((data) => {
        const hardPassed = this.handleReservationCappingResponse(data, params.vehicleID, false);
        if (!hardPassed) {
          return 'abort';
        }
        return this.checkSoftCappingForSave();
      })
      .catch(() => 'proceed');
  }

  public GetReservationCapping(customerGroupID,customerID,pickupDate,cityID,packageTypeID,vehicleID)
  {
    if (this.shouldSkipReservationCapping()) {
      return;
    }
    // All 6 params are path segments; any missing value produces URLs like
    // /CheckReservationCapping/4616/9/Invalid%20date/undefined/... and 400s.
    if (!customerGroupID || !customerID || !pickupDate || !cityID || !packageTypeID || !vehicleID) {
      return;
    }
    const pickupDateApi = this.formatPickupDateForCappingApi(pickupDate);
    if (!pickupDateApi) { return; }
    this.reservationService.getReservationCapping(customerGroupID,customerID,pickupDateApi,cityID,packageTypeID,vehicleID).subscribe(
      (data: any) =>   
      {
        if (this.handleReservationCappingResponse(data, vehicleID, true)) {
          this.runSoftCappingInfoCheck(vehicleID);
        }
      },
      (error: HttpErrorResponse) => { this.dataSource = null;}
    );
  }

  //--------------------GST For Billing------------------

  InitReservationInvoiceGSTDetails(customerID){
    // Skip when no customer is known yet; otherwise the backend receives the
    // literal string "undefined" in the URL path and returns 400.
    if (!customerID) { return; }
    this.reservationService.GetResrvationGSTDetails(customerID).subscribe(
      data=>
      {
        this.ConfigurationInvoicingList=data;
        this.advanceTableForm.controls['gSTForBilling'].setValidators([
          this.GSTNonMandatoryValidator(this.ConfigurationInvoicingList),
        ]);
        this.advanceTableForm.controls['gSTForBilling'].updateValueAndValidity();
        this.filteredConfigurationInvoicingOptions = this.advanceTableForm.controls['gSTForBilling'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterReservationInvoiceGSTDetails(value || ''))
        ); 
      });
  }
  InitResrvationGSTForCityID(customerID,pickuCityID)
  {
    // Skip until both IDs are known; otherwise the URL gets "undefined"
    // segments (e.g. /GetResrvationGSTForCityID/9/undefined) and backend 400s.
    if (!customerID || !pickuCityID) { return; }
    this.reservationService.GetResrvationGSTForCityID(customerID,pickuCityID).subscribe(
      data=>
      {
        if (!data || !data.length) { return; }
        this.advanceTableForm.patchValue({gSTForBilling:(data[0].gstNumber +'-'+ data[0].gstRate  +'-'+data[0].billingStateName) || "--Select--"});
        this.advanceTableForm.patchValue({customerConfigurationInvoicingID:data[0].customerConfigurationInvoicingID});
      });
  }
  
  private _filterReservationInvoiceGSTDetails(value: string): any {
    const filterValue = (value ?? '').toString().toLowerCase();
    return this.ConfigurationInvoicingList?.filter(
      customer => 
      {
        const gstNumber = String(customer?.gstNumber ?? '').toLowerCase();
        const gstRate = String(customer?.gstRate ?? '').toLowerCase();
        const billingState = String(customer?.billingStateName ?? '').toLowerCase();
        return gstNumber.includes(filterValue) || gstRate.includes(filterValue) || billingState.includes(filterValue);
      }
    );
  }

  GSTMandatoryValidator(ConfigurationInvoicingList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = String(control.value ?? '').toLowerCase();
      const match = (ConfigurationInvoicingList || []).some(group =>
        (String(group?.gstNumber ?? '') + '-' + String(group?.gstRate ?? '') + '-' + String(group?.billingStateName ?? '')).toLowerCase() === value
      );
      return match ? null : { gSTMandatoryForBillingInvaild: true };
    };
  }

  GSTNonMandatoryValidator(ConfigurationInvoicingList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      if (this.isGstForBillingUnset(control.value)) {
        return null;
      }
      const value = String(control.value).toLowerCase();
      const match = (ConfigurationInvoicingList || []).some(group => {
        if (String(group.gstNumber ?? '').toLowerCase() === '--select--') {
          return value === '--select--';
        }
        return (
          (group.gstNumber + '-' + group.gstRate + '-' + group.billingStateName).toLowerCase() ===
          value
        );
      });
      return match ? null : { gSTNonMandatoryForBillingInvaild: true };
    };
  }
  
  onReservationInvoiceGSTSelected(selectedRGName: string) {
    if (this.isGstForBillingUnset(selectedRGName)) {
      this.getReservationInvoiceGSTDetailsID(0);
      return;
    }
    const selectedPM = this.ConfigurationInvoicingList.find(
      data => data.gstNumber +'-'+
      data.gstRate +'-'+
      data.billingStateName === selectedRGName
);
    if (selectedPM) {
      this.getReservationInvoiceGSTDetailsID(selectedPM.customerConfigurationInvoicingID);
    }
  }

  getReservationInvoiceGSTDetailsID(customerConfigurationInvoicingID: any) {
    this.customerConfigurationInvoicingID=customerConfigurationInvoicingID;
    this.advanceTableForm.patchValue({customerConfigurationInvoicingID:this.customerConfigurationInvoicingID});
  }
 //---------------IS GST Mandatory With Reservation------------
 GetIsGSTMandatoryWithResrvation(customerGroupID:any)
 {
  // Skip when no customer group is known yet (new reservation on load);
  // otherwise the URL ends in "undefined" and the backend returns 400.
  if (!customerGroupID) { return; }
  this.reservationService.GetIsGSTMandatoryWithResrvation(customerGroupID).subscribe(
    data=>
    {
      this.isGSTMandatoryWithReservation = data ? data.isGSTMandatoryWithReservation : false;
    });
}

 //---------------Reservation GST Details------------
 getReservationGSTData(){
  // Skip when no reservation is selected (new reservation flow) to avoid
  // /getReservationGSTData/undefined 400s on page load.
  if (!this.ReservationID) { return; }
  this.reservationService.getReservationGSTData(this.ReservationID).subscribe(
    data=>
    {
      this.reservationDataSource = data || [];
      this.advanceTable = this.reservationDataSource[0];
      if (!this.advanceTable) { return; }
      let gstValue = "--Select--";
      let invoicingId = 0;
      if (this.advanceTable?.gstNumber && this.advanceTable?.gstRate && this.advanceTable?.billingStateName)
      {
        gstValue = `${this.advanceTable.gstNumber}-${this.advanceTable.gstRate}-${this.advanceTable.billingStateName}`;
        invoicingId = this.advanceTable.customerConfigurationInvoicingID ?? 0;
      }
      this.advanceTableForm.patchValue({gSTForBilling:gstValue});
      this.advanceTableForm.patchValue({customerConfigurationInvoicingID:invoicingId});
      this.advanceTableForm.controls['gSTForBilling'].updateValueAndValidity();
    });
}
 onNumberInput(event: any) {
  const input = event.target.value.replace(/[^0-9]/g, ''); // keep only digits
  this.advanceTableForm.get('ticketNumber')?.setValue(input, { emitEvent: false });
}

//---------- Special Instruction ----------
openSpecialInstrucation()
{
  const dialogRef = this.dialog.open(SpecialInstructionDialogComponent, 
  {
    width:'520px',
    data: 
    {
      advanceTable: this.advanceTable,
      action: 'add',
      reservationID:this.ReservationID,
      status: this.status
    }
  });
  dialogRef.afterClosed().subscribe((res: any) => {
    if(res !== undefined)
    {
      // Refresh special instructions data instead of calling ngOnInit
      this.getInstrucationDetails();
      this.emitEventToChild();
    }
  });
}

  public getInstrucationDetails() 
  {
     // Skip when no reservation is selected yet; otherwise
     // /ForSpecialInstructionLoadData/undefined hits the backend and 400s.
     if (!this.ReservationID) { return; }
     this.specialInstructionDetailsService.getspecialInstructionDetails(this.ReservationID).subscribe
     (
       (data: SpecialInstructionDetails)=>   
       {
        if(data != null){
          this.showHideSpecialInst = true;
        }
         this.advanceTableSI = data;
       },
       (error: HttpErrorResponse) => { this.advanceTableSI = null;}
     );
 }
  getOuput(booleanValue: boolean) {
    if(booleanValue) {
      this.loadData();
    }
  }
//---------- Internal Note ----------
InternalNote()
{
  const dialogRef = this.dialog.open(InternalNoteDialogComponent, 
  {
    width:'400px',
    data: 
    {
      //advanceTable: this.advanceTable,
      reservationID:this.ReservationID,
      status: this.status
    }
  });
  dialogRef.afterClosed().subscribe((res: any) => {
    // Load data after dialog is closed to refresh the internal notes
    this.internalNoteLoadData();
  });
}
 public internalNoteLoadData() 
  {
    // Only load data if we have a valid ReservationID
    if (!this.ReservationID) {
      return;
    }

     this.internalNoteDetailsService.getTableData(this.ReservationID,this.SearchActivationStatus, this.PageNumber).subscribe
   (
    
     (data :InternalNoteDetails)=>   
     {
      if(data !== null && Array.isArray(data) && data.length > 0)
      {
        this.showHideInternalNote = true;
      }
      else if(data !== null && !Array.isArray(data))
      {
        // If it's a single object, still show the card
        this.showHideInternalNote = true;
      }
      else 
      {
        this.showHideInternalNote = false;
      }
       this.advanceTableIN = data;
     },
     
     (error: HttpErrorResponse) => { 
       console.error('Error loading internal notes:', error);
       this.advanceTableIN = null;
       this.showHideInternalNote = false;
     }
   );
 }

//---------- Settled Rate ----------
 
 settledRates()
 {
  this.settleRateService.getTableData(this.ReservationID,this.SearchActivationStatus, this.PageNumber).subscribe
  (
    (dataSRD :SettledRateDetails)=>   
    {
      if(dataSRD !== null)
      {
        this.advanceTableSRD = dataSRD;
        const dialogRef = this.dialog.open(FormDialogSRDComponent, 
        {
          data: 
          {
            reservationID:this.ReservationID,
            advanceTable:this.advanceTableSRD[0],
            action: 'edit',
            status: this.status
          }
        });
        dialogRef.afterClosed().subscribe((res: any) => {
          this.settledRateLoadData();
          //this.ngOnInit();
        })
      }
      else
      {
        const dialogRef = this.dialog.open(FormDialogSRDComponent, 
        {
          data: 
          {
            reservationID:this.ReservationID,
            action: 'add',
            status: this.status
          }
        });
        dialogRef.afterClosed().subscribe((res: any) => {
          this.settledRateLoadData();
          //this.ngOnInit();
        })
      }
    }
  );  
}

settledRateLoadData() 
{
  this.settleRateService.getTableData(this.ReservationID,this.SearchActivationStatus, this.PageNumber).subscribe
  (
    (data :SettledRateDetails)=>   
    {
      if(data !== null)
      {
        this.showHidesettledRates = true;
      }
      this.advanceTableSRD = data;
    },
   (error: HttpErrorResponse) => { this.advanceTableSRD = null;}
  );
}

  ///-----SpecialInstrucation
showAndScrollSpecialInstrucation() {
  this.showHideSpecialInst=true;
  setTimeout(() => {
    const element = document.getElementById('specialInstrucation');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 0);
}
///-----InternalNote
showAndScrollInternalNote() {
   this.showHideInternalNote=true;
  setTimeout(() => {
    const element = document.getElementById('internalNote');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 0);
}
//------settledRates
showAndScrollOpenSettledRates() {
  this.showHidesettledRates = true;
  setTimeout(() => {
    const element = document.getElementById('settledRates');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }, 0);
}

// Helper method to determine if editing should be allowed
private isEditingAllowed(): boolean {
  // Allow editing if status explicitly allows changes
  if (this.status === 'Changes allow') {
    return true;
  }
  
  // For duplicate bookings or when action is 'add', allow editing
  if (this.action === 'add') {
    return true;
  }
  
  // If no status is provided, default to allow (for backward compatibility)
  if (!this.status || this.status === '') {
    return true;
  }
  
  // If coming from reservation group details (likely a duplicate or edit), allow changes
  // This is determined by checking if we're in edit mode but status suggests restriction
  if (this.action === 'edit' && this.status && this.status.includes('not allowed')) {
    return true; // Override restriction for reservation group details edits
  }
  
  return false;
}


  //---------- Check Validation For Same Reservation ----------
  CheckValidationForSameReservation() 
  {
    const raw = this.advanceTableForm.getRawValue();
    const pickupDateSource = raw.pickupDate;
    const pickupTimeSource = raw.pickupTime;
    const pickupDate = pickupDateSource ? new Date(pickupDateSource) : null;
    let pickupTime = null;
    try {
      pickupTime = pickupTimeSource ? this.datePipe.transform(pickupTimeSource, 'HH:mm') : null;
    } catch {
      pickupTime = null;
    }
    const customerID = this.customerID || raw.customerID;
    const passengerID = this.passengerID || raw.primaryPassengerID;
    const cityID = this.cityID || raw.pickupCityID;
    const pickupCity = raw.pickupCity;
    const customerLabel = this.customer || this.customerName || raw.customerCustomerGroup || '';

    if (!pickupDate || Number.isNaN(pickupDate.getTime()) || !customerID || !passengerID || !cityID) {
      this.Put();
      return;
    }

    try {
      this.reservationService.CheckValidationForSameReservation(customerID, passengerID, cityID, pickupDate, pickupTime).subscribe(
      data => 
      {
        if (data?.result === true) 
        {
          Swal.fire({
            title: 'Confirmation',
            html: `
                <div style="text-align:left">
                  There is already a reservation with same details.<br>
                  <b>Customer : </b> ${customerLabel}<br>
                  <b>Passenger : </b> ${this.passengerName}<br>
                  <b>City : </b> ${pickupCity}<br>
                  <b>PickUp Date : </b> ${this.datePipe.transform(pickupDate,'dd-MMM-yyyy')}<br>
                  <b>PickUp Time : </b> ${pickupTime}<br>
                  Do you really want to make this booking?
                </div>
              `,
              icon: 'warning',
              showCancelButton: true,
              confirmButtonText: 'Yes',
              cancelButtonText: 'No'
            }).then((result) => {
              if (result.isConfirmed) 
              {
                this.Put();
              }
              else
              {
                this.rejectSoftCapSaveHooks(new Error('Save cancelled at duplicate booking confirmation.'));
              }
            });

        } 
        else 
        {
          this.Put();
        }
      },
      () => 
      {
        // The duplicate check is only advisory. Previously a failure here silently
        // dropped the save, leaving the pre-created reservation without its
        // stops/passenger rows. Proceed with the save instead.
        this.Put();
      });
    } catch {
      this.Put();
    }
  }

}




