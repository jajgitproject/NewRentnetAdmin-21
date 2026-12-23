// @ts-nocheck
import { Component, ElementRef, Input, OnInit, ViewChild, ViewChildren, QueryList } from '@angular/core';
import { CarAndDriverAllotmentService } from './CarAndDriverAllotment.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { MatExpansionPanel } from '@angular/material/expansion';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import {
  CarAndDriverAllotment,
  CarAndDriverAllotmentData,
  CarsRestrictedForPassengerModel,
  DriverModel,
  DriversRestrictedForPassengerModel,
  TripDetails
} from './CarAndDriverAllotment.model';
import { DataSource } from '@angular/cdk/collections';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatMenuTrigger } from '@angular/material/menu';
import { GeneralService } from '../general/general.service';
import { ActivatedRoute, Router } from '@angular/router';
import { BookerInfoComponent } from '../BookerInfo/BookerInfo.component';
import { PassengerInfoComponent } from '../PassengerInfo/PassengerInfo.component';
import { VehicleCategoryInfoComponent } from '../VehicleCategoryInfo/VehicleCategoryInfo.component';
import { VehicleInfoComponent } from '../VehicleInfo/VehicleInfo.component';
import { PackageInfoComponent } from '../PackageInfo/PackageInfo.component';
import { SpecialInstructionInfoComponent } from '../SpecialInstructionInfo/SpecialInstructionInfo.component';
import { TimeAndAddressInfoComponent } from '../TimeAndAddressInfo/TimeAndAddressInfo.component';
import { StopDetailsInfoComponent } from '../StopDetailsInfo/StopDetailsInfo.component';
import { StopOnMapInfoComponent } from '../StopOnMapInfo/StopOnMapInfo.component';
import { CarAndDriverSearchFormDialogComponent } from '../CarAndDriverSearch/dialogs/form-dialog/form-dialog.component';
import { CarAndDriverActionsFormDialogComponent } from '../CarAndDriverActions/dialogs/form-dialog/form-dialog.component';
import { PassengerHistoryComponent } from '../PassengerHistory/PassengerHistory.component';
import Swal from 'sweetalert2';
import { ExistingBidsComponent } from '../ExistingBids/ExistingBids.component';
import { AttachAnotherCarFormDialogComponent } from '../AttachAnotherCar/dialogs/form-dialog/form-dialog.component';
//import { AttachAnotherDriverFormDialogComponent } from '../AttachAnotherDriver/dialogs/form-dialog/form-dialog.component';
import { FormDialogComponent as MyFormDialogComponent } from '../driverInventoryAssociation/dialogs/form-dialog/form-dialog.component';
import { DriverFeedbackInfoComponent } from '../DriverFeedbackInfo/DriverFeedbackInfo.component';
import { AddCarAndDriverFormDialogComponent } from '../AddCarAndDriver/dialogs/form-dialog/form-dialog.component';
import { ControlPanelDesignService } from '../controlPanelDesign/controlPanelDesign.service';
import {
  ControlPanelData,
  ControlPanelDetails,
  Filters
} from '../controlPanelDesign/controlPanelDesign.model';
import { DriverInventoryAssociation } from '../driverInventoryAssociation/driverInventoryAssociation.model';
import { DriverInventoryAssociationService } from '../driverInventoryAssociation/driverInventoryAssociation.service';
import { FormDialogComponent } from '../allotCarAndDriver/dialogs/form-dialog/form-dialog.component';
import { showGpsStatusResponsePopup } from '../allotCarAndDriver/gps-status-popup';
import moment from 'moment';
import { FormDialogCAComponent } from '../cancelAllotment/dialogs/form-dialog/form-dialog.component';
import { AllotmentStatusDropdown } from '../allotCarAndDriver/allotCarAndDriverDropdown.model';
//import { ViewFeedBackInfoComponent } from '../viewFeedBackInfo/viewFeedBackInfo.component';
import { FormDialogComponent as DriverInventoryAssociationFormDialogComponent } from '../driverInventoryAssociation/dialogs/form-dialog/form-dialog.component';
import { AllotCarAndDriverService } from '../allotCarAndDriver/allotCarAndDriver.service';
import { AllotmentNotificationDialogComponent } from './allotmentNotification/allotmentNotification.component';
import { AllotmentNotificationReplyDialogComponent } from './allotmentNotificationReply/allotmentNotificationReply.component';
import { FormDialogNotificationComponent } from './form-dialog/form-dialog.component';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { Address } from '@compat/google-places-shim-objects/address';
import { DriverDropDown } from '../customerPersonDriverRestriction/driverDropDown.model';
import { forkJoin, merge, Observable, of } from 'rxjs';
import { catchError, map, startWith, switchMap } from 'rxjs/operators';
import { SearchDriverByLocationComponent } from '../searchDriverByLocation/searchDriverByLocation.component';
import { VehicleCategoryDropDown } from '../general/vehicleCategoryDropDown.model';
import { VehicleDropDown } from '../vehicle/vehicleDropDown.model';
import { InventoryDropDown } from '../inventory/inventoryDropDown.model';
import { SupplierDropDown } from '../supplier/supplierDropDown.model';
import { AllotmentStatusDetailsComponent } from '../AllotmentStatusDetails/AllotmentStatusDetails.component';
import { LocationDetailsComponent } from '../locationDetails/locationDetails.component';
import { VendorDetailsComponent } from '../vendorDetails/vendorDetails.component';
import { FeedBackDetailsComponent } from '../feedBackDetails/feedBackDetails.component';
import { FeedBackDetailsService } from '../feedBackDetails/feedBackDetails.service';
import { DropOffDetailShowComponent } from '../dropOffDetailShow/dropOffDetailShow.component';
import { LocationInDetailShowComponent } from '../locationInDetailShow/locationInDetailShow.component';
import { PickUpDetailShowComponent } from '../pickUpDetailShow/pickUpDetailShow.component';
import { ReachedByExecutiveDetailsComponent } from '../ReachedByExecutiveDetails/ReachedByExecutiveDetails.component';
import { GarageOutDetailsComponent } from '../GarageOutDetails/GarageOutDetails.component';
import { DispatchByExecutiveService } from '../dispatchByExecutive/dispatchByExecutive.service';
import { DutySlipQualityCheckedByExecutive } from '../dutySlipQualityCheckedByExecutive/dutySlipQualityCheckedByExecutive.model';
import { ReservationLocationTransferLogComponent } from '../reservationLocationTransferLog/reservationLocationTransferLog.component';
import { FormDialogComponent as FormDialogComponentTransferLocation } from '../reservationLocationTransferLog/dialogs/form-dialog/form-dialog.component';
import { ReservationLocationTransferLogService } from '../reservationLocationTransferLog/reservationLocationTransferLog.service';
import { ReservationLocationTransferLogModel } from '../reservationLocationTransferLog/reservationLocationTransferLog.model';
import { FormDialogComponent as AdhocCarAndDriverFormDialogComponent } from '../adhocCarAndDriver/dialogs/form-dialog/form-dialog.component';
import { DriverOfficialIdentityNumberDD } from '../general/driverOfficialIdentityNumberDD.model';
import { SupplierTypeDropDownModel } from '../supplierType/supplierType.model';
import { SoftToHardDialogComponent } from '../cancelAllotment/dialogs/softToHard-Dialog/softToHard-Dialog.component';
import { CancelAllotmentService } from '../cancelAllotment/cancelAllotment.service';
import { UpdateDriverMobileComponent } from '../driverInventoryAssociation/dialogs/updateDriverMobile/updateDriverMobile.component';
import { AllotmentHistoryDialogComponent } from './allotmentHistory/allotmentHistory.component';
import { ReservationService } from '../reservation/reservation.service';
import { InventoryOnHoldDetailsDialogComponent } from './dialogs/inventory-on-hold-details/inventory-on-hold-details-dialog.component';
import { InventoryHoldService } from '../inventoryHold/inventoryHold.service';
import { formatInventoryHoldDateTime } from '../inventoryHold/inventoryHold.model';
import { environment } from 'src/environments/environment';

@Component({
  standalone: false,
  selector: 'app-CarAndDriverAllotment',
  templateUrl: './CarAndDriverAllotment.component.html',
  styleUrls: ['./CarAndDriverAllotment.component.scss']
})
export class CarAndDriverAllotmentComponent implements OnInit {
  @Input() suggestiveData;
  displayedColumns = [
    'tripDetails',
    'carDetails',
    'route',
    'passenger',
    'tripTracker',
    'BillingDetails',
    'paymentStatus'
  ];
  data = {
    bookingCount: '', // Yahan "Data Not Found" nahi dikhana hai, to ye blank ya number ho sakta hai
    achievementPercentage: '', // Yahan agar empty hai to "Data Not Found" dikhayega
    driverAverage: null
  };
  sortType: string = '';
  selectAll: boolean = false;
  sortingData: number = 1;
  driversLatLong: DriverModel | null;
  driverModelLatLong: DriverModel | null;
  dataSource: CarAndDriverAllotment[];
  dataSourceForDutySlip: DutySlipQualityCheckedByExecutive[] | null;
  CarAndDriverAllotmentID: number;
  advanceTable: Array<TripDetails> = [];
  SearchCarAndDriverAllotment: string = '';
  SearchTripDate: string = '';
  SearchStatus: string = '';
  SearchVehicle: string = '';
  SearchCity: string = '';
  SearchPackageTypeID: number = 0;
  SearchPackage: string = '';
  SearchBooker: string = '';
  SearchActivationStatus: string = 'Active';
  PageNumber: number = 1;
  user_ID: number;
  Rid: number;
  name: string;
  bUserID: number;
  TripDetails: any;
  CarDetails: string;
  Route: string;
  Passenger: string;
  TripTracker: string;
  BillingDetails: string;
  PaymentStatus: string;
  Booker: string;
  BookedVehicle: string;
  Route1: string;
  Passenger1: string;
  Amount: number;
  paymentMode: string;
  vendorStatus: string;
  packageBooked: string;
  Passenger2: string;
  AmountPaid: number;
  Vendor: string;
  VehicleStatus: string;
  VendorBookingNo: string;
  VehSupplied: string;
  Map: string;
  ConnectDriver: string;
  Disputes: string;
  VehNo: string;
  Drop: string;
  Driver: string;
  SpecialInstruction: string;
  Route6: string;
  TripTracker1: string;
  SearchPassenger: string;
  selectedDriversAllotments = [];
  reservationID: any;
  _filters: Filters;
  currentPage = 1;
  recordsPerPage = 20;
  public reservationInfo: ControlPanelDetails[];
  private searchDropdownsLoaded = false;
  private regNumberDropdownLoaded = false;
  private driverDropdownLoaded = false;
  private vehicleDropdownLoaded = false;
  private vendorTypeDropdownLoaded = false;
  private vehicleCategoryDropdownLoaded = false;
  private restrictionsPreloaded = false;
  rowActionsMenuIndex: number | null = null;
  private driverFeedbackAverageCache = new Map<number, unknown>();
  allotmentModeOfPayment: string | null = null;
  openedReservationPanelIndex: number | null = null;
  private fullReservationLoadStarted = false;
  private deferFullReservationUntilGridLoaded = false;
  private readonly perfMarks: Record<string, number> = {};
  public isChecked = false;
  advanceTableACD: DriverInventoryAssociation;
  public driverInventoryAssociationDataSource: DriverInventoryAssociation[] | null;
  driverID: number = 0;
  searchDriverName: string = '';
  searchInventoryName: string = '';
  searchActivationStatus: boolean = true;
  allotmentStatus: any;
  public advanceTableRLT: ReservationLocationTransferLogModel | null;

  public DriversRestrictedForPassengerList: DriversRestrictedForPassengerModel[] | [];
  public CarsRestrictedForPassengerList: CarsRestrictedForPassengerModel[] | [];

  isLoading = true;
  totalData = 0;
  pickupDate: any;
  allotmentID: any;
  selectedBadge: string = '';
  //public newItems: any[];

  filterForm: FormGroup;
  advanceTableForm: FormGroup;
  public DriverList?: DriverDropDown[] = [];
  filteredOptions: Observable<DriverDropDown[]>;
  filteredVendorTypeOptions: Observable<SupplierTypeDropDownModel[]>;
  eTRAvailabilityDate: string = '';
  eTRAvailabilityTime: string = '';
  eTRAvailabilityGeoLocation: string = '';
  locationString: string = '';
  action: string;
  addressString: string;
  latitude: string = '';
  longitude: string = '';
  options: any = {
    componentRestrictions: { country: 'IN' }
  }
  driver: FormControl = new FormControl();
  driverOfficialIdentityNumber: FormControl = new FormControl();
  supplier: FormControl = new FormControl();
  hideLatLong: boolean = false;
  pickupAddress: any;
  selectAllDrivers: string = '';
  driverLat: any;
  driverLong: any;
  selectedOption: boolean = true;
  selectedOptions: boolean = false;
  selected: string = 'pickup';
  lat: string;
  long: string;
  city: string = '';
  country: string = '';
  province: string = '';
  ipaddress: string = '';
  driverAvg: any[] = [];
  searchTerm: any = '';
  selectedFilter: string = 'search';

  otherCriteria: FormControl = new FormControl();
  monthlyTarget: FormControl = new FormControl();
  bookingCount: FormControl = new FormControl();
  vendorType: FormControl = new FormControl();
  ownedSupplier: FormControl = new FormControl();
  appBasedCustomer: FormControl = new FormControl();
  category: FormControl = new FormControl();
  vehicle: FormControl = new FormControl();
  public VehicleList?: VehicleDropDown[] = [];
  filteredVehicleOptions: Observable<VehicleDropDown[]>;
  filteredVehicleCategoryOptions: Observable<VehicleCategoryDropDown[]>;
  public VehicleCategoryList?: VehicleCategoryDropDown[] = [];
  public VendorTypeList?: SupplierTypeDropDownModel[] = [];

  inventory: FormControl = new FormControl();
  filteredInventoryOptions: Observable<VehicleDropDown[]>;
  filteredRegNumberOptions: Observable<VehicleDropDown[]>;
  public InventoryList: VehicleDropDown[] = [];
  public RegNumberList: InventoryDropDown[] = [];
  //google: any;

  public SupplierList?: SupplierDropDown[] = [];
  filteredSupplierOptions: Observable<SupplierDropDown[]>;

  filteredDriverOfficialIdentityNumberOptions: Observable<DriverOfficialIdentityNumberDD[]>;
  public DriverOfficialIdentityNumberList?: DriverOfficialIdentityNumberDD[] = [];

  supplierID: any;
  vehicleCategoryID: any;
  filterByVehicleCategoryID = 0;
  filterByVehicleCategory = '';

  ShowAllLocation: any;
  selectedCategory: string;
  PickupDate: any;
  searchCategory: string = '';
  SearchVendorType: string = '';
  searchVehicle: string = '';
  SearchBookingCount: string = '';
  SearchMonthlyTarget: string = '';
  SearchOtherCriteria: string = '';
  supplierName: string = '';
  searchRegistration: string = '';
  isDisabled: boolean = true;
  public openedPanelIndex: number;
  @ViewChildren(MatExpansionPanel) expansionPanels: QueryList<MatExpansionPanel>;
  private pendingAutoOpenAfterRestrictions = false;
  private pendingAutoOpenSingleResult = false;
  resAllotmentID: any;
  reservationGroupID: string;
  allotmentType: string;

  isLoadingdata: boolean = false;

  public inventoryUnassociatedDataSource: DriverInventoryAssociation[] | null;
  unassociatedTotalData = 0;
  associatedUnassociated: FormControl = new FormControl('Associated');
  searchedType: string = 'unAssociated';
  //searchedType: 'Associated' | 'Unassociated' = 'Associated';
  isLoadingdataUnassociated: boolean = false;
  isSearchClicked: boolean = false;
  modalOtherCriteria: FormControl = new FormControl();
  modalMonthlyTarget: FormControl = new FormControl();
  modalBookingCount: FormControl = new FormControl();
  modalVendorType: FormControl = new FormControl();
  modalOwnedSupplier: FormControl = new FormControl();
  modalAppBasedCustomer: FormControl = new FormControl();
  modalCategory: FormControl = new FormControl();
  modalVehicle: FormControl = new FormControl();
  modalInventory: FormControl = new FormControl();
  modalSupplier: FormControl = new FormControl();
  modalDriver: FormControl = new FormControl();
  modalDriverOfficialIdentityNumber: FormControl = new FormControl();

  constructor(
    private fb: FormBuilder,
    public route: Router,
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public _carAndDriverAllotmentService: CarAndDriverAllotmentService,
    public _controlPanelDesignService: ControlPanelDesignService,
    public driverInventoryAssociationService: DriverInventoryAssociationService,
    private snackBar: MatSnackBar,
    public _generalService: GeneralService,
    public advanceTableService: AllotCarAndDriverService,
    public feedBackDetailsService: FeedBackDetailsService,
    public dispatchByExecutiveService: DispatchByExecutiveService,
    public reservationLocationTransferLogService: ReservationLocationTransferLogService,
    public cancelAllotmentService: CancelAllotmentService,
    public router: ActivatedRoute,
    private reservationService: ReservationService,
    private inventoryHoldService: InventoryHoldService
  ) { }

  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  @ViewChild('filter', { static: true }) filter: ElementRef;
  @ViewChild(MatMenuTrigger)
  contextMenu: MatMenuTrigger;
  contextMenuPosition = { x: '0px', y: '0px' };
  // Status gating
  status: string = '';
  buttonDisabled: boolean = false; // disable actions in child dialogs only

  ngOnInit() {
    this.router.queryParams.subscribe((paramsData) => {
      const encryptedReservationGroupID = paramsData.reservationGroupID;
      const encryptedReservationID = paramsData.reservationID;
      const encryptedPickupDate = paramsData.pickupDate;
      const encryptedPickupAddress = paramsData.pickupAddress;
      this.status = paramsData.status
        ? this._generalService.decrypt(decodeURIComponent(paramsData.status))
        : '';
      this.reservationGroupID = this._generalService.decrypt(decodeURIComponent(encryptedReservationGroupID));
      this.reservationID = this._generalService.decrypt(decodeURIComponent(encryptedReservationID));
      this.pickupDate = this._generalService.decrypt(decodeURIComponent(encryptedPickupDate));
      this.pickupAddress = this._generalService.decrypt(decodeURIComponent(encryptedPickupAddress));

      // this.reservationID = paramsData.reservationID;
      // this.pickupDate = paramsData.pickupDate;
      // this.pickupAddress=paramsData.pickupAddress;
      this.monthlyTarget.setValue('');
    });

    if (this.reservationID != null && this.reservationID > 0) {
      this.initAllotmentPageLoad();
    }

    //this.carAndDriverAllotment();

    // Defer geo lookup and dropdown APIs until the user opens Advance Search.
    //this.updateSelected();
    // this.getAllDriver();
    //this.GetDriverDutyData();
    // this.reservationInfo?.forEach(item => item.isOpen = true);

  }

  private resetPagination(): void {
    this.PageNumber = 1;
    this.currentPage = 1;
    if (this.paginator) {
      this.paginator.firstPage();
    }
  }

  // Normalize possible status payload shapes
  private extractStatus(raw: any): string {
    if (!raw) return '';
    if (typeof raw === 'string') return raw;
    if (typeof raw === 'object') {
      if (raw.status && typeof raw.status === 'string') return raw.status;
      if (raw.value && typeof raw.value === 'string') return raw.value;
    }
    return '';
  }

  refresh() {
    this.vendorType.setValue('');
    this.category.setValue('');
    this.vehicle.setValue('');
    this.bookingCount.setValue('');
    this.monthlyTarget.setValue('');
    this.otherCriteria.setValue('');
    this.supplier.setValue('');
    this.driver.setValue('');
    this.inventory.setValue('');
    this.selectedBadge = '';
    this.resetPagination();
    // this.carAndDriverAllotmentData();
    this.carAndDriverAllotmentDataForUnassociated();
  }

  private markPerf(label: string): void {
    this.perfMarks[label] = performance.now();
    if (!environment.production) {
      const start = this.perfMarks['allotment_load_start'];
      const elapsed = start ? Math.round(this.perfMarks[label] - start) : 0;
      console.info(`[AllotmentPerf] ${label}${elapsed ? ` (+${elapsed}ms)` : ''}`);
    }
  }

  ensureSearchDropdownsLoaded(): void {
    if (this.searchDropdownsLoaded) {
      return;
    }
    this.searchDropdownsLoaded = true;
    this.ensureRegNumberDropdownLoaded();
    this.ensureDriverDropdownLoaded();
    this.ensureVehicleDropdownLoaded();
    this.ensureVehicleCategoryDropdownLoaded();
    this.ensureVendorTypeDropdownLoaded();
    this.InitDOINOnPageLoad();
    this.InitSupplier();
  }

  ensureVehicleCategoryDropdownLoaded(): void {
    if (this.vehicleCategoryDropdownLoaded) {
      return;
    }
    this.vehicleCategoryDropdownLoaded = true;
    this.initVehicleCategories();
  }

  ensureRegNumberDropdownLoaded(): void {
    if (this.regNumberDropdownLoaded) {
      return;
    }
    this.regNumberDropdownLoaded = true;
    this.InitRegNumber();
  }

  ensureDriverDropdownLoaded(): void {
    if (this.driverDropdownLoaded) {
      return;
    }
    this.driverDropdownLoaded = true;
    this.InitDriver();
  }

  ensureVehicleDropdownLoaded(): void {
    if (this.vehicleDropdownLoaded) {
      return;
    }
    this.vehicleDropdownLoaded = true;
    this.initVehicle();
  }

  ensureVendorTypeDropdownLoaded(): void {
    if (this.vendorTypeDropdownLoaded) {
      return;
    }
    this.vendorTypeDropdownLoaded = true;
    this.InitVendorType();
  }

  private applyReservationHeader(data: ControlPanelData, triggerGridLoad: boolean, reloadRestrictions = true): void {
    if (data?.reservationDetails?.length) {
      this.reservationInfo = data.reservationDetails;
      this.normalizeAllotmentHeaderFields();
      this.allotmentType = this.reservationInfo[0]?.allotmentType;
      this.filterByVehicleCategoryID = this.reservationInfo[0]?.vehicle?.vehicleCategoryID;
      this.filterByVehicleCategory = this.reservationInfo[0]?.vehicle?.vehicleCategory;
      this.enrichReservationDisplayFields();
      if (triggerGridLoad) {
        this.carAndDriverAllotmentDataForUnassociated();
        if (reloadRestrictions) {
        this.preloadPassengerRestrictions();
        } else if (this.restrictionsPreloaded) {
          this.applyAllRestrictions();
        }
      }
    } else {
      this.reservationInfo = null;
      this.allotmentModeOfPayment = null;
    }
  }

  private buildAllotmentLotDialogExtras(): { reservationLotContext: any; onLotUpdated: () => void } {
    return {
      reservationLotContext: this.reservationInfo?.[0] ?? { reservationID: this.reservationID },
      onLotUpdated: () => {
        this.loadData(this._filters, this.currentPage, this.recordsPerPage, false);
      },
    };
  }

  private refreshReservationHeaderLite(reloadGrid = false): void {
    this._controlPanelDesignService.getReservationDetailsForAllotmentLite(this.reservationID).subscribe(
      (data: ControlPanelData) => {
        this.applyReservationHeader(data, reloadGrid, false);
        this.markPerf('allotment_post_action_refresh_done');
      },
      () => {
        this.loadData(this._filters, this.currentPage, this.recordsPerPage, reloadGrid);
      }
    );
  }

  private applyOptimisticCancelledHeader(): void {
    if (!this.reservationInfo?.length) {
      return;
    }
    this.reservationInfo[0].allotmentStatus = 'Cancelled';
    this.reservationInfo[0].allotmentType = null;
    this.reservationInfo[0].allotmentID = null;
    this.allotmentType = null;
  }

  private normalizeAllotmentHeaderFields(): void {
    this.reservationInfo?.forEach((item) => {
      const status = (item?.allotmentStatus ?? '').toString().trim();
      item.allotmentStatus = status || null;
      const allotmentId = Number(item?.allotmentID);
      item.allotmentID = Number.isFinite(allotmentId) && allotmentId > 0 ? allotmentId : null;
      const allotmentType = (item?.allotmentType ?? '').toString().trim();
      item.allotmentType = allotmentType || null;
    });
  }

  private getHeaderAllotmentStatus(): string {
    return (this.reservationInfo?.[0]?.allotmentStatus || '').toString().trim();
  }

  private hasNoActiveAllotment(): boolean {
    const status = this.getHeaderAllotmentStatus().toLowerCase();
    return !status || status === 'cancelled';
  }

  private hasHardAllotment(): boolean {
    return (this.reservationInfo || []).some((row) =>
      (row?.allotmentType || '').toString().trim().toLowerCase() === 'hard' &&
      (row?.allotmentStatus || '').toString().trim().toLowerCase() === 'alloted'
    );
  }

  private getActiveAllotmentId(fallback?: any): number | null {
    const raw = fallback ?? this.reservationInfo?.[0]?.allotmentID;
    const allotmentId = Number(raw);
    return Number.isFinite(allotmentId) && allotmentId > 0 ? allotmentId : null;
  }

  private enrichReservationDisplayFields(): void {
    const modeOfPayment = (this.reservationInfo?.[0]?.modeOfPayment ?? '').toString().trim();
    this.allotmentModeOfPayment = modeOfPayment || null;
    this.reservationInfo?.forEach((item) => {
      item.displayPassengerName = this.computeDisplayPassengerName(item);
      if (!item.pickup) {
        item.pickup = {};
      }
      if (!item.drop) {
        item.drop = {};
      }
    });
  }

  private preloadPassengerRestrictions(): void {
    if (this.restrictionsPreloaded) {
      this.applyAllRestrictions();
      this.tryAutoOpenSingleSearchResult();
      return;
    }

    const passengerID = this.getPrimaryPassengerID();
    if (passengerID === null) {
      return;
    }

    this.restrictionsPreloaded = true;
    forkJoin([
      this._carAndDriverAllotmentService.GetDriverRestricted(passengerID),
      this._carAndDriverAllotmentService.GetCarRestricted(passengerID)
    ]).subscribe(
      ([drivers, cars]) => {
        this.markPerf('allotment_restrictions_loaded');
        this.DriversRestrictedForPassengerList = drivers || [];
        this.CarsRestrictedForPassengerList = cars || [];
        this.applyAllRestrictions();
        this.tryAutoOpenSingleSearchResult();
      },
      () => {
        this.restrictionsPreloaded = false;
      }
    );
  }

  private enrichGridRow(element: DriverInventoryAssociation): void {
    this.normalizeInventoryOnHoldFields(element);
    Object.assign(element, {
      checked: false,
      sameDayAvailability: element?.sameDayAvailability || 'Not set',
      nextDayAvailability: element?.nextDayAvailability || 'Not set',
    });
  }

  private formatAvailabilityStatus(status: string): string {
    const normalized = (status || '').toString().trim().toLowerCase();
    if (normalized === 'available') {
      return 'Available';
    }
    if (normalized === 'notavailable' || normalized === 'not available') {
      return 'Not available';
    }
    return 'Not set';
  }

  private attachDriverAvailability(rows: any[]): void {
    const list = rows || [];
    list.forEach((row) => {
      if (!row) {
        return;
      }
      row.sameDayAvailability = row.sameDayAvailability || 'Not set';
      row.nextDayAvailability = row.nextDayAvailability || 'Not set';
    });
    const ids = Array.from(new Set(
      list
        .map((row) => Number(row?.driverID ?? row?.DriverID))
        .filter((id) => id > 0)
    ));
    if (!ids.length) {
      return;
    }
    const pageSize = 20;
    const requests = [];
    for (let index = 0; index < ids.length; index += pageSize) {
      requests.push(
        this._generalService.getDriverAvailabilityTodayAndTomorrow(ids.slice(index, index + pageSize)).pipe(
          catchError(() => of(null))
        )
      );
    }
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);
    forkJoin(requests).subscribe((results: any[]) => {
      const byDriver = new Map<number, { same: string; next: string }>();
      (results || []).forEach((result) => {
        const data = result?.data ?? result?.Data ?? [];
        data.forEach((item) => {
          const driverId = Number(item?.driverID ?? item?.DriverID);
          if (!driverId) {
            return;
          }
          const dateText = (item?.availabilityDate ?? item?.AvailabilityDate ?? '').toString().substring(0, 10);
          const label = this.formatAvailabilityStatus(item?.availabilityStatus ?? item?.AvailabilityStatus);
          if (!byDriver.has(driverId)) {
            byDriver.set(driverId, { same: 'Not set', next: 'Not set' });
          }
          const entry = byDriver.get(driverId);
          const todayText = this.formatLocalDate(today);
          const tomorrowText = this.formatLocalDate(tomorrow);
          if (dateText === todayText) {
            entry.same = label;
          }
          if (dateText === tomorrowText) {
            entry.next = label;
          }
        });
      });
      list.forEach((row) => {
        const driverId = Number(row?.driverID ?? row?.DriverID);
        const entry = byDriver.get(driverId);
        row.sameDayAvailability = entry?.same ?? 'Not set';
        row.nextDayAvailability = entry?.next ?? 'Not set';
      });
    });
  }

  private formatLocalDate(value: Date): string {
    const month = String(value.getMonth() + 1).padStart(2, '0');
    const day = String(value.getDate()).padStart(2, '0');
    return `${value.getFullYear()}-${month}-${day}`;
  }

  private normalizeInventoryOnHoldFields(element: DriverInventoryAssociation): void {
    if (!element) {
      return;
    }
    const record = element as Record<string, unknown>;
    element.inventoryStatus = element.inventoryStatus ?? element.InventoryStatus;
    element.onHoldReason = element.onHoldReason ?? element.OnHoldReason;
    element.onHoldReasonRemark = element.onHoldReasonRemark ?? element.OnHoldReasonRemark;
    element.onHoldByName = element.onHoldByName ?? element.OnHoldByName;
    element.onHoldDate = element.onHoldDate ?? element.OnHoldDate ?? record.onHoldDate;
    const holdTime =
      element.onHoldTime ??
      element.OnHoldTime ??
      record.onHoldTime ??
      record.OnHoldTime;
    if (holdTime !== undefined && holdTime !== null && holdTime !== '') {
      element.onHoldTime = holdTime as string;
    }
  }

  isInventoryOnHoldRow(row: DriverInventoryAssociation): boolean {
    if (!row) {
      return false;
    }
    const status = (row.inventoryStatus ?? row.InventoryStatus ?? '').toString().trim();
    const normalized = status.toLowerCase().replace(/\s+/g, '');
    return normalized === 'onhold';
  }

  formatOnHoldReason(row: DriverInventoryAssociation): string {
    if (!row) {
      return '—';
    }
    const reason = (row.onHoldReason ?? '').toString().trim();
    const remark = (row.onHoldReasonRemark ?? '').toString().trim();
    if (reason && remark && reason !== remark) {
      return `${reason} / ${remark}`;
    }
    return reason || remark || '—';
  }

  get onHoldRowsInResults(): DriverInventoryAssociation[] {
    return (this.driverInventoryAssociationDataSource ?? []).filter((row) =>
      this.isInventoryOnHoldRow(row)
    );
  }

  private isInventoryHoldApiStatus(status: unknown): boolean {
    const normalized = (status ?? '').toString().trim().toLowerCase().replace(/\s+/g, '');
    return normalized === 'onhold';
  }

  private normalizeRegistrationForSearch(value: unknown): string {
    return (value ?? '')
      .toString()
      .trim()
      .replace(/\s+/g, '')
      .toUpperCase();
  }

  /** Strip autocomplete suffixes and extra spaces from reg search input. */
  cleanRegistrationInput(value: unknown): string {
    let raw = (value ?? '').toString().trim();
    const emDashIdx = raw.indexOf('—');
    if (emDashIdx > 0) {
      raw = raw.slice(0, emDashIdx).trim();
    }
    const hyphenHoldIdx = raw.toUpperCase().indexOf(' - ON HOLD');
    if (hyphenHoldIdx > 0) {
      raw = raw.slice(0, hyphenHoldIdx).trim();
    }
    return raw.replace(/\s+/g, '');
  }

  private getRowRegistrationValues(row: DriverInventoryAssociation): string[] {
    return [
      row?.inventoryName,
      row?.inventory,
      row?.registrationNumber,
      (row as any)?.RegistrationNumber,
    ]
      .filter((v) => v !== null && v !== undefined && `${v}`.trim() !== '')
      .map((v) => `${v}`);
  }

  private hasGridRowMatchingRegistration(
    rows: DriverInventoryAssociation[] | null | undefined,
    searchedReg: string
  ): boolean {
    const target = this.normalizeRegistrationForSearch(searchedReg);
    if (!target) {
      return false;
    }
    return (rows ?? []).some((row) =>
      this.getRowRegistrationValues(row).some(
        (value) => this.normalizeRegistrationForSearch(value) === target
      )
    );
  }

  private parseHoldSearchRow(data: unknown): Record<string, unknown> | null {
    if (data === null || data === undefined) {
      return null;
    }
    if (typeof data === 'string') {
      const text = data.trim();
      if (!text || text.toLowerCase() === 'null') {
        return null;
      }
      try {
        return JSON.parse(text) as Record<string, unknown>;
      } catch {
        return null;
      }
    }
    const row = Array.isArray(data) ? data[0] : data;
    return row && typeof row === 'object' ? (row as Record<string, unknown>) : null;
  }

  private isOnHoldStatusFromApi(row: Record<string, unknown> | null | undefined): boolean {
    if (!row) {
      return false;
    }
    const status =
      row.status ??
      row.Status ??
      row.inventoryStatus ??
      row.InventoryStatus;
    return this.isInventoryHoldApiStatus(status);
  }

  private mapInventoryHoldSearchToGridRow(data: any): DriverInventoryAssociation {
    const row = new DriverInventoryAssociation({});
    Object.assign(row, {
      inventoryID: data?.inventoryID ?? data?.InventoryID ?? 0,
      inventoryName: data?.registrationNumber ?? data?.RegistrationNumber ?? '',
      vehicle: data?.vehicle ?? data?.Vehicle ?? '',
      vehicleCategory: data?.vehicleCategory ?? data?.VehicleCategory ?? '',
      inventorySupplierName: data?.supplierName ?? data?.SupplierName ?? '',
      organizationalEntityName: data?.locationHub ?? data?.LocationHub ?? '',
      inventoryStatus: data?.status ?? data?.Status ?? 'On Hold',
      onHoldReason: data?.onHoldReason ?? data?.OnHoldReason,
      onHoldReasonRemark: data?.onHoldReasonRemark ?? data?.OnHoldReasonRemark,
      onHoldByName: data?.onHoldByName ?? data?.OnHoldByName,
      onHoldDate: data?.onHoldDate ?? data?.OnHoldDate,
      onHoldTime: data?.onHoldTime ?? data?.OnHoldTime,
      driverName: '—',
      inventorySupplierType: '',
      appBasedDriver: 'No',
    });
    return row;
  }

  /**
   * Registration search: inventory hold API first (on-hold cars are omitted from allotment grid API),
   * then fall back to matching rows from the main search.
   */
  private finalizeRegistrationSearchGrid(
    searchedReg: string,
    shouldAutoOpenIfSingle: boolean,
    onComplete: () => void
  ): void {
    const regForApi = this.cleanRegistrationInput(searchedReg);
    const target = this.normalizeRegistrationForSearch(regForApi);
    if (!target) {
      onComplete();
      return;
    }

    const mainRows = this.driverInventoryAssociationDataSource ?? [];
    const matchingMainRows = mainRows.filter((row) =>
      this.getRowRegistrationValues(row).some(
        (value) => this.normalizeRegistrationForSearch(value) === target
      )
    );

    const applyMatchingMainRows = (): boolean => {
      if (matchingMainRows.length === 0) {
        return false;
      }
      this.driverInventoryAssociationDataSource = matchingMainRows;
      this.attachDriverAvailability(matchingMainRows);
      this.unassociatedTotalData = matchingMainRows.length;
      matchingMainRows.forEach((row) => this.enrichGridRow(row));
      this.hydrateOnHoldDateTimeForGridRows();
      if (
        shouldAutoOpenIfSingle &&
        matchingMainRows.length === 1 &&
        !this.isInventoryOnHoldRow(matchingMainRows[0])
      ) {
        this.preloadPassengerRestrictions();
        this.scheduleAutoOpenSingleSearchResult();
      }
      return true;
    };

    const showNotFound = () => {
      this.driverInventoryAssociationDataSource = [];
      this.unassociatedTotalData = 0;
      if (this.isSearchClicked) {
        Swal.fire({
          text: 'No records found',
          icon: 'warning',
          confirmButtonText: 'OK',
        });
      }
    };

    this.inventoryHoldService.searchByRegistrationNumber(regForApi).subscribe({
      next: (raw) => {
        const data = this.parseHoldSearchRow(raw);
        if (data && this.isOnHoldStatusFromApi(data)) {
          const row = this.mapInventoryHoldSearchToGridRow(data);
          const apiReg = this.normalizeRegistrationForSearch(
            row.inventoryName || data.registrationNumber || data.RegistrationNumber || regForApi
          );
          if (!target || apiReg === target) {
            this.driverInventoryAssociationDataSource = [row];
            this.unassociatedTotalData = 1;
            this.enrichGridRow(row);
            this.attachDriverAvailability([row]);
            onComplete();
            return;
          }
        }
        if (!applyMatchingMainRows()) {
          showNotFound();
        }
        onComplete();
      },
      error: () => {
        if (!applyMatchingMainRows()) {
          showNotFound();
        }
        onComplete();
      },
    });
  }

  formatInventoryHeldSince(row: DriverInventoryAssociation): string {
    if (!row) {
      return '';
    }
    const record = row as Record<string, unknown>;
    const rawDate = row.onHoldDate ?? row.OnHoldDate ?? record.onHoldDate;
    const rawTime =
      row.onHoldTime ?? row.OnHoldTime ?? record.onHoldTime ?? record.OnHoldTime;
    return formatInventoryHoldDateTime(rawDate, rawTime);
  }

  private hasOnHoldDateTimeTime(row: DriverInventoryAssociation): boolean {
    const formatted = this.formatInventoryHeldSince(row);
    return formatted.trim().includes(' ');
  }

  /** Bulk allotment grid omits hold time; fill from inventory hold search (same source as reg search). */
  private hydrateOnHoldDateTimeForGridRows(): void {
    const rows = (this.driverInventoryAssociationDataSource ?? []).filter(
      (row) => this.isInventoryOnHoldRow(row) && !this.hasOnHoldDateTimeTime(row)
    );
    if (!rows.length) {
      return;
    }

    forkJoin(
      rows.map((row) => {
        const reg = this.normalizeRegistrationForSearch(
          row.inventoryName || row.inventory || (row as any).registrationNumber || ''
        );
        if (!reg || reg.length < 4) {
          return of({ row, hold: null as Record<string, unknown> | null });
        }

        return this.inventoryHoldService.searchByRegistrationNumber(reg).pipe(
          map((data) => {
            const matches = this.parseHoldSearchRows(data);
            const hold =
              matches.find(
                (match) =>
                  this.isOnHoldStatusFromApi(match) &&
                  this.normalizeRegistrationForSearch(
                    (match.registrationNumber ?? match.RegistrationNumber ?? '').toString()
                  ) === reg
              ) ??
              matches.find((match) => this.isOnHoldStatusFromApi(match)) ??
              null;
            return { row, hold };
          }),
          catchError(() => of({ row, hold: null }))
        );
      })
    ).subscribe((results) => {
      results.forEach(({ row, hold }) => {
        if (!hold) {
          return;
        }
        const holdDate = hold.onHoldDate ?? hold.OnHoldDate;
        const holdTime = hold.onHoldTime ?? hold.OnHoldTime;
        if (holdDate != null && holdDate !== '') {
          row.onHoldDate = holdDate as string | Date;
        }
        if (holdTime != null && holdTime !== '') {
          row.onHoldTime = holdTime as string;
        }
        this.normalizeInventoryOnHoldFields(row);
      });
    });
  }

  openInventoryOnHoldDetailsDialog(row: DriverInventoryAssociation): void {
    if (!row) {
      return;
    }
    this.dialog.open(InventoryOnHoldDetailsDialogComponent, {
      width: '520px',
      maxWidth: '96vw',
      autoFocus: false,
      data: {
        row,
        heldSinceLabel: this.formatInventoryHeldSince(row) || '—',
        holdReasonLabel: this.formatOnHoldReason(row),
        holdByLabel: (row?.onHoldByName ?? '').toString() || '—',
      },
    });
  }

  onAllotmentGridRowClick(event: MouseEvent, row: DriverInventoryAssociation): void {
    if (!this.isInventoryOnHoldRow(row)) {
      return;
    }
    event?.preventDefault?.();
    event?.stopPropagation?.();
    this.openInventoryOnHoldDetailsDialog(row);
  }

  private scheduleAutoOpenSingleSearchResult(): void {
    this.pendingAutoOpenAfterRestrictions = true;
    this.tryAutoOpenSingleSearchResult();
  }

  private tryAutoOpenSingleSearchResult(): void {
    if (!this.pendingAutoOpenAfterRestrictions) {
      return;
    }

    const passengerID = this.getPrimaryPassengerID();
    const restrictionsReady = passengerID === null || this.restrictionsPreloaded;
    if (!restrictionsReady) {
      return;
    }

    this.pendingAutoOpenAfterRestrictions = false;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        this.autoOpenSingleSearchResult();
      });
    });
  }

  private loadFullReservationDetails(): void {
    if (this.fullReservationLoadStarted || !this._filters) {
      return;
    }
    this.fullReservationLoadStarted = true;

    this._controlPanelDesignService
      .getReservationDetailsForAllotment(this._filters, this.currentPage, this.recordsPerPage)
      .subscribe(
        (data: ControlPanelData) => {
          this.markPerf('allotment_full_reservation_loaded');
          if (data?.reservationDetails?.length) {
            this.reservationInfo = data.reservationDetails;
            this.allotmentType = this.reservationInfo[0]?.allotmentType;
            this.filterByVehicleCategoryID = this.reservationInfo[0]?.vehicle?.vehicleCategoryID;
            this.filterByVehicleCategory = this.reservationInfo[0]?.vehicle?.vehicleCategory;
            this.enrichReservationDisplayFields();
            this.applyAllRestrictions();
          }
        },
        () => {
          this.fullReservationLoadStarted = false;
        }
      );
  }

  private scheduleFullReservationDetailsAfterGrid(): void {
    this.deferFullReservationUntilGridLoaded = true;
  }

  private tryLoadDeferredFullReservationDetails(): void {
    if (!this.deferFullReservationUntilGridLoaded) {
      return;
    }
    this.deferFullReservationUntilGridLoaded = false;
    this.loadFullReservationDetails();
  }

  private loadAllotmentPageFast(): void {
    this.markPerf('allotment_lite_request');
    this._controlPanelDesignService.getReservationDetailsForAllotmentLite(this.reservationID).subscribe(
      (data: ControlPanelData) => {
        this.markPerf('allotment_lite_loaded');
        // Load reservation header only; car/driver table loads after Search.
        this.applyReservationHeader(data, false);
        this.scheduleFullReservationDetailsAfterGrid();
        this.isLoading = false;
      },
      () => {
        this._controlPanelDesignService
          .getReservationDetailsForAllotment(this._filters, this.currentPage, this.recordsPerPage)
          .subscribe(
            (data: ControlPanelData) => {
              this.applyReservationHeader(data, false);
              this.isLoading = false;
            },
            (error: HttpErrorResponse) => {
              this.reservationInfo = null;
              this.isLoading = false;
            }
          );
      }
    );
  }

  public initAllotmentPageLoad(): void {
    this.markPerf('allotment_load_start');

    this._filters = new Filters({});
    this._filters.reservationID = this.reservationID;
    this._filters.userID = this._generalService.getUserID();
    this._filters.showAllLocation = false;
    this.loadAllotmentPageFast();

    this._controlPanelDesignService.getShowAllLocationCheck(this._generalService.getUserID()).subscribe(
      data => {
        this.markPerf('allotment_location_check_loaded');
        this.ShowAllLocation = data.showAllLocation;
        this._filters.showAllLocation = this.ShowAllLocation;
      },
      () => {
        this.isLoading = false;
      }
    );
  }

  onReservationPanelOpened(index: number): void {
    this.openedReservationPanelIndex = index;
    this.loadFullReservationDetails();
  }

  trackByReservationId(_: number, item: any): number {
    return item?.reservationID ?? _;
  }

  trackByInventoryId(_: number, row: any): number {
    return row?.inventoryID ?? row?.driverInventoryAssociationID ?? _;
  }

  trackByPassengerId(_: number, passenger: any): number {
    return passenger?.customerPersonID ?? _;
  }

  trackBySpecialInstructionId(_: number, instruction: any): number {
    return instruction?.reservationSpecialInstructionID ?? _;
  }

  trackByIndex(index: number): number {
    return index;
  }

  onVehicleAutoCompleteChange(event: any) {
    if (event.keyCode === 8) {
      this.vehicleCategoryID = 0;
      this.initVehicle();
      this.category.setValue('');
      this.modalCategory.setValue('');
    }
  }
  onAutoCompleteChange(event: any) {
    if (event.keyCode === 8) {
      this.supplierID = 0;
      // this.initInventory();
      // this.initInventoryForSupplier();
      this.InitDriver();
      this.driver.setValue('');
      this.inventory.setValue('');
      this.modalDriver.setValue('');
      this.modalInventory.setValue('');
    }
  }

  private getTransferedLocationID(): number | null {
    const locationID = this.reservationInfo?.[0]?.transferedLocationID;
    return typeof locationID === 'number' && locationID > 0 ? locationID : null;
  }

  private getPrimaryPassengerID(): number | null {
    const passengerID = this.reservationInfo?.[0]?.passengerDetails?.[0]?.customerPersonID;
    return typeof passengerID === 'number' && passengerID > 0 ? passengerID : null;
  }

  updateSelectedOption() {
    this.selectedOptions = true;
    this.selectedOption = false
    this.locationString = '';
    this.latitude = '';
    this.longitude = '';
    this.eTRAvailabilityGeoLocation = '';
  }

  updateSelected() {
    this.selectedOption = true;
    this.selectedOptions = false;
    this.locationString = this.pickupAddress;
    //this.eTRAvailabilityGeoLocation=this.eTRAvailabilityGeoLocation;
    this.GetDriverLatLong();
    // this.latitude=this.lat;
    // this.longitude=this.long;
  }

  InitDOINOnPageLoad() {
    this._generalService.GetDOIN().subscribe(
      (data) => {
        this.DriverOfficialIdentityNumberList = data;
        this.filteredDriverOfficialIdentityNumberOptions = this.driverOfficialIdentityNumber.valueChanges.pipe(
          startWith(""),
          map(value => this._filterDOINOnPageLoad(value || ''))
        );
      });
  }

  private _filterDOINOnPageLoad(value: string): any {
    const filterValue = value.toLowerCase();
    if (filterValue.length === 0) {
      return [];
    }
    return this.DriverOfficialIdentityNumberList?.filter(
      driver => {
        return driver.driverOfficialIdentityNumber.toLowerCase().includes(filterValue);
      }
    );
  }

  InitVendorType() {
    this._generalService.GetSupplierType().subscribe
      (
        data => {
          this.VendorTypeList = data || [];
          this.filteredVendorTypeOptions = this.vendorType.valueChanges.pipe(
            startWith(this.vendorType.value || ''),
            map(value => this._filterVT(value || ''))
          );
        }
      );
  }

  private _filterVT(value: string): any {
    const filterValue = (value || '').toLowerCase();
    if (filterValue.length === 0) {
      return this.VendorTypeList || [];
    }
    return (this.VendorTypeList || []).filter(
      customer => {
        return customer.supplierType.toLowerCase().includes(filterValue);
      }
    );
  }

  onKeyupRegnNoDropDown(event?: any) {
    const Prefix = ((event?.target?.value ?? this.inventory?.value) || '').toString().trim();
    if (Prefix.length < this._generalService.lengthToCheck) {
      this.RegNumberList = [];
      this.filteredRegNumberOptions = of([]);
      return;
    }
    this._generalService
      .GetRegNoDropDownForControlPanel(Prefix)
      .pipe(switchMap((data) => this.supplementRegDropdownWithOnHold(Prefix, data || [])))
      .subscribe((data) => {
        this.RegNumberList = data || [];
        this.filteredRegNumberOptions = merge(of(Prefix), this.inventory.valueChanges).pipe(
          map((value) => this._filterRegNo((value || '').toString()))
        );
      });
  }

  /** Control-panel reg dropdown omits on-hold inventory; merge hold search when it matches typed value. */
  private supplementRegDropdownWithOnHold(
    prefix: string,
    baseList: InventoryDropDown[]
  ): Observable<InventoryDropDown[]> {
    const normalizedPrefix = (prefix || '').trim();
    if (normalizedPrefix.length < this._generalService.lengthToCheck) {
      return of(baseList || []);
    }
    return this.inventoryHoldService.searchByRegistrationNumber(normalizedPrefix).pipe(
      map((data) => {
        const list = [...(baseList || [])];
        const rows = this.parseHoldSearchRows(data);
        if (!rows.length) {
          return list;
        }

        const prefixNorm = normalizedPrefix.replace(/\s+/g, '').toLowerCase();
        for (const row of rows) {
          if (!this.isOnHoldStatusFromApi(row)) {
            continue;
          }

          const reg = (row.registrationNumber ?? row.RegistrationNumber ?? '').toString().trim();
          if (!reg) {
            continue;
          }

          const regNorm = reg.replace(/\s+/g, '').toLowerCase();
          if (!regNorm.includes(prefixNorm)) {
            continue;
          }

          const exists = list.some(
            (item) =>
              (item.registrationNumber || '').replace(/\s+/g, '').toLowerCase() === regNorm
          );
          if (exists) {
            continue;
          }

          const entry = new InventoryDropDown({
            inventoryID: Number(row.inventoryID ?? row.InventoryID ?? 0),
            registrationNumber: reg,
          });
          (entry as any).isOnHold = true;
          list.push(entry);
        }

        return list;
      }),
      catchError(() => of(baseList || []))
    );
  }

  private parseHoldSearchRows(data: unknown): Record<string, unknown>[] {
    if (data === null || data === undefined) {
      return [];
    }

    const rows = Array.isArray(data) ? data : [data];
    return rows.filter((row) => row && typeof row === 'object') as Record<string, unknown>[];
  }

  onKeyupDriverDropDown(event?: any) {
    const Prefix = ((event?.target?.value ?? this.driver?.value) || '').toString().trim();
    if (Prefix.length < this._generalService.lengthToCheck) {
      this.DriverList = [];
      this.filteredOptions = of([]);
      this.driverID = 0;
      return;
    }
    this.driverInventoryAssociationService.GetAllDriverList(Prefix).subscribe(
      data => {
        this.DriverList = data || [];
        this.attachDriverAvailability(this.DriverList);
        this.filteredOptions = merge(of(Prefix), this.driver.valueChanges).pipe(
          map(value => this._filterQuickSearchDriver((value || '').toString()))
        );
      }
    );
  }

  private _filterQuickSearchDriver(value: string): any {
    const filterValue = (value || '').toLowerCase().trim();
    if (!filterValue || filterValue.length < this._generalService.lengthToCheck) {
      return [];
    }
    return (this.DriverList || []).filter((driver: any) => {
      const name = (driver.driverName || '').toString().toLowerCase();
      const mobile = (driver.mobile1 || driver.driverPhone || '').toString().toLowerCase();
      const supplier = (driver.supplier || driver.supplierName || '').toString().toLowerCase();
      return name.includes(filterValue) || mobile.includes(filterValue) || supplier.includes(filterValue);
    });
  }

  onKeyupVehicleDropDown(event?: any) {
    const Prefix = ((event?.target?.value ?? this.vehicle?.value) || '').toString().trim();
    if (Prefix.length < this._generalService.lengthToCheck) {
      this.VehicleList = [];
      this.filteredVehicleOptions = of([]);
      return;
    }
    this._generalService.GetVehicleDropDownForControlPanel(Prefix).subscribe(
      data => {
        this.VehicleList = data || [];
        this.filteredVehicleOptions = merge(of(Prefix), this.vehicle.valueChanges).pipe(
          map(value => this._filterVehicleQuickSearch((value || '').toString()))
        );
      }
    );
  }

  private _filterVehicleQuickSearch(value: string): any {
    const filterValue = (value || '').toLowerCase().trim();
    if (!filterValue || filterValue.length < this._generalService.lengthToCheck) {
      return [];
    }
    return (this.VehicleList || []).filter(
      vehicle => (vehicle.vehicle || '').toLowerCase().includes(filterValue)
    );
  }

  InitDriver() {
    this._generalService.GetDriver().subscribe
      (
        data => {
          this.DriverList = data;
          this.filteredOptions = this.driver.valueChanges.pipe(
            startWith(this.driver.value || ''),
            map(value => this._filter(value || ''))
          );
        }
      );
  }

  private _filter(value: string): any {
    const filterValue = value.toLowerCase();
    if (filterValue.length < this._generalService.lengthToCheck) {
      return [];
    }
    return this.DriverList.filter(
      customer => {
        return customer.driverName.toLowerCase().includes(filterValue);
      }
    );
  }

  getDriverID(driverID: any) {
    this.driverID = driverID;
    this.advanceTableForm?.patchValue({ driverID: this.driverID });
  }

  initVehicleCategories() {
    this._generalService.GetVehicleCategories().subscribe(
      data => {
        this.VehicleCategoryList = data;
        this.filteredVehicleCategoryOptions = this.category.valueChanges.pipe(
          startWith(""),
          map(value => this._filterVC(value || ''))
        );
      });
  }

  private _filterVC(value: string): any {
    const filterValue = value.toLowerCase();
    return this.VehicleCategoryList.filter(
      customer => {
        return customer.vehicleCategory.toLowerCase().includes(filterValue);
      }
    );
  }
  getVehicleCategoryID(vehicleCategoryID: any) {
    this.vehicleCategoryID = vehicleCategoryID;
    this.InitVehicleBasedONCategory(this.vehicleCategoryID);

  }

  //-----------------------------------------------------

  InitVehicleBasedONCategory(vehicleCategoryID: any) {
    this._generalService.GetVehicleBasedOnCategory(vehicleCategoryID).subscribe(
      data => {
        this.VehicleList = data;
        this.filteredVehicleOptions = this.vehicle.valueChanges.pipe(
          startWith(""),
          map(value => this._filterVehicleBasedONCategory(value || ''))
        );
      });
  }
  private _filterVehicleBasedONCategory(value: string): any {
    const filterValue = value.toLowerCase();
    return this.VehicleList.filter(
      customer => {
        return customer.vehicle.toLowerCase().indexOf(filterValue) === 0;
      }
    );
  }

  //-----------------------------------------------------

  initVehicle() {
    this._generalService.GetVehicle().subscribe(
      data => {
        this.VehicleList = data;
        this.filteredVehicleOptions = this.vehicle.valueChanges.pipe(
          startWith(this.vehicle.value || ''),
          map(value => this._filterVehicle(value || ''))
        );
      });
  }
  private _filterVehicle(value: string): any {
    const filterValue = value.toLowerCase();
    return this.VehicleList.filter(
      customer => {
        return customer.vehicle.toLowerCase().indexOf(filterValue) === 0;
      }
    );
  }

  // initInventory(){
  //   this._generalService.GetInventoryForDropDown().subscribe(
  //     data=>
  //     {
  //       this.InventoryList=data;
  //       this.filteredInventoryOptions = this.inventory.valueChanges.pipe(
  //         startWith(""),
  //         map(value => this._filterInventory(value || ''))
  //       ); 
  //     });
  // }
  // private _filterInventory(value: string): any {
  //   const filterValue = value.toLowerCase().trim();

  // // If the input is empty, return an empty list
  // if (filterValue.length === 0) {
  //   return [];
  // }

  // // Return filtered results matching the typed value
  // return this.InventoryList.filter(customer => 
  //   customer.vehicle.toLowerCase().includes(filterValue)
  // );
  // }

  //------------ForSupplier--------
  InitSupplier() {
    this._generalService.getSuppliersForInventory().subscribe(
      data => {
        this.SupplierList = data;
        this.filteredSupplierOptions = this.supplier.valueChanges.pipe(
          startWith(""),
          map(value => this._filtersearchSupplier(value || ''))
        );
      });
  }

  private _filtersearchSupplier(value: string): any {
    const filterValue = value.toLowerCase();
    if (filterValue.length === 0) {
      return [];
    }
    return this.SupplierList.filter(
      customer => {
        return customer.supplierName.toLowerCase().indexOf(filterValue) === 0;
      }
    );
  }

  getSupplierID(supplierID: any) {
    this.supplierID = supplierID;
    this.InitDriverForSupplier(this.supplierID);
    this.initInventoryForSupplier(this.supplierID);
    this.advanceTableForm?.patchValue({ supplierID: this.supplierID });
    this.inventory.setValue('');
    this.driver.setValue('');
  }

  //-------ForCascadeDriver-----------

  InitDriverForSupplier(supplierID: any) {
    this._generalService.GetDriverDropDown(supplierID).subscribe
      (
        data => {
          this.DriverList = data;
          this.filteredOptions = this.driver.valueChanges.pipe(
            startWith(this.driver.value || ''),
            map(value => this._filterSupplier(value || ''))
          );
        }
      );
  }

  private _filterSupplier(value: string): any {
    const filterValue = value.toLowerCase();
    if (filterValue.length === 0) {
      return [];
    }
    return this.DriverList?.filter(
      customer => {
        return customer.driverName.toLowerCase().indexOf(filterValue) === 0;
      }
    );
  }

  //--------------------ForCascadeRegistrationNumber----
  InitRegNumber() {
    this._generalService.GetRegNoForDropDown().subscribe(
      data => {
        this.RegNumberList = data;
        this.filteredRegNumberOptions = this.inventory.valueChanges.pipe(
          startWith(this.inventory.value || ''),
          map(value => this._filterRegNo(value || ''))
        );
      });
  }

  private _filterRegNo(value: string): any {
    const filterValue = value.toLowerCase().trim();

    if (filterValue.length < this._generalService.lengthToCheck) {
      return [];
    }

    return this.RegNumberList.filter(customer =>
      customer.registrationNumber.toLowerCase().includes(filterValue)
    );
  }

  //--------------------ForCascadeRegistrationNumber----
  initInventoryForSupplier(supplierID: any) {
    this._generalService.GetRegistrationNumberDropDown(supplierID).subscribe(
      data => {
        this.InventoryList = data;
        this.filteredInventoryOptions = this.inventory.valueChanges.pipe(
          startWith(this.inventory.value || ''),
          map(value => this._filterInventorySupplier(value || ''))
        );
      });
  }

  private _filterInventorySupplier(value: string): any {
    const filterValue = value.toLowerCase().trim();

    // If the input is empty, return an empty list
    if (filterValue.length === 0) {
      return [];
    }

    // Return filtered results matching the typed value
    return this.InventoryList.filter(customer =>
      customer.vehicle.toLowerCase().includes(filterValue)
    );
  }

  AddressChange(address: Address) {
    this.addressString = address.formatted_address;
    this.latitude = address.geometry.location.lat().toString();
    this.longitude = address.geometry.location.lng().toString();
    this.locationString = this.addressString;
    this.eTRAvailabilityGeoLocation = `POINT (${this.longitude} ${this.latitude})`;
  }

  // CheckData(i: any){
  //   const caranddriver= {
  //     reservationID: this.reservationID,
  //     driverInventoryAssociationID  : this.driverInventoryAssociationDataSource[i].driverInventoryAssociationID,
  //     allotmentID  :-1,
  //     driverID : this.driverInventoryAssociationDataSource[i].driverID,
  //     driverName : this.driverInventoryAssociationDataSource[i].driverName,
  //     inventoryID : this.driverInventoryAssociationDataSource[i].inventoryID,
  //     registrationNumber : this.driverInventoryAssociationDataSource[i].inventoryName,
  //     vehicleID : this.driverInventoryAssociationDataSource[i].vehicleID,
  //     vehicleName : this.driverInventoryAssociationDataSource[i].vehicle,
  //     vehicleCategoryID : this.driverInventoryAssociationDataSource[i].vehicleCategoryID,
  //     vehicleCategoryName : this.driverInventoryAssociationDataSource[i].vehicleCategory,
  //     inventoryOwnedSupplied : this.driverInventoryAssociationDataSource[i].ownedSupplied,
  //     inventorySupplierID : this.driverInventoryAssociationDataSource[i].inventorySupplierID,
  //     inventorySupplierName : this.driverInventoryAssociationDataSource[i].inventorySupplierName,
  //     driverOwnedSupplier : this.driverInventoryAssociationDataSource[i].driverOwnedSupplier,
  //     driverSupplierID : this.driverInventoryAssociationDataSource[i].driverSupplierID,
  //     driverSupplierName : this.driverInventoryAssociationDataSource[i].driverSupplierName,
  //     dateOfAllotment : this.driverInventoryAssociationDataSource[i].driverInventoryAssociationStartDate,
  //     timeofAllotment : this.driverInventoryAssociationDataSource[i].driverInventoryAssociationEndDate,
  //     allotmentByEmployeeID:this._generalService.getUserID(),
  //     allotmentRemark:null,
  //     allotmentStatus:'Alloted',
  //     driverAcceptanceStatus: "Accepted",
  //     acceptanceNotificationSentToDriver: true,      
  //     acceptanceNotificationSentToDriverRemark: "Accepted by Reservation Executive",
  //     driverAcceptanceRemark: "demo",    
  //     driverAcceptanceEnteredByEmployeeID: this._generalService.getUserID(),
  //   }
  //   if(this.isChecked){
  //     caranddriver.driverAcceptanceStatus= "Pending";
  //     caranddriver.acceptanceNotificationSentToDriverRemark= "demo";
  //     caranddriver.driverAcceptanceRemark= null;
  //     caranddriver.driverAcceptanceEnteredByEmployeeID=0;
  //   }

  //   this.advanceTableService.add(caranddriver)
  //     .subscribe(
  //       response => {

  //         this.showNotification(
  //           'snackbar-success',
  //           'Car And Driver Alloted...!!!',
  //           'bottom',
  //           'center'
  //         );
  //         this.loadData(this._filters, this.currentPage, this.recordsPerPage);
  //         this.carAndDriverAllotmentData();
  //       }
  //     )
  // }
  public loadData(filters: Filters, currentPage: number, pageSize: number, reloadSearchResults: boolean = true) {
    this._controlPanelDesignService
      .getReservationDetailsForAllotment(filters, currentPage, pageSize)
      .subscribe(
        (data: ControlPanelData) => {
          this.applyReservationHeader(data, reloadSearchResults);
          this.preloadPassengerRestrictions();
        },
        (error: HttpErrorResponse) => {
          this.reservationInfo = null;
        }
      );
  }

  getAllotmentModeOfPayment(): string | null {
    return this.allotmentModeOfPayment;
  }

  private computeDisplayPassengerName(item: any): string {
    if (!item) {
      return 'N/A';
    }

    const passengers = Array.isArray(item.passengerDetails) ? item.passengerDetails : [];
    if (passengers.length > 0) {
      const primary = passengers.find((p: any) => {
        const flag = (p?.isPrimaryPassenger ?? '').toString().trim().toLowerCase();
        return flag === 'true' || flag === '1' || flag === 'yes';
      });
      if (primary?.customerPersonName) {
        return primary.customerPersonName;
      }

      const nonBooker = passengers.find((p: any) =>
        p?.customerPersonName &&
        item?.customerPerson?.customerPersonName &&
        p.customerPersonName !== item.customerPerson.customerPersonName
      );
      if (nonBooker?.customerPersonName) {
        return nonBooker.customerPersonName;
      }

      if (passengers[0]?.customerPersonName) {
        return passengers[0].customerPersonName;
      }
    }
    return item.primaryPassenger || item.passengerName || item.customerPerson?.customerPersonName || 'N/A';
  }

  getDisplayPassengerName(item: any): string {
    return item?.displayPassengerName ?? this.computeDisplayPassengerName(item);
  }

  locationTimeSet(event) {
    if (this.action === 'edit') {
      let time = this.advanceTableForm.value.pickupTime;
      let minutes = 90;
      let millisecondsToSubtract = minutes * 60 * 1000;
      let newDate = new Date(time - millisecondsToSubtract);
      this.advanceTableForm.patchValue({ locationOutTime: newDate });
    }
    else {
      let time = event.getTime();
      let minutes = 90;
      let millisecondsToSubtract = minutes * 60 * 1000;
      let newDate = new Date(time - millisecondsToSubtract);
      this.advanceTableForm.patchValue({ locationOutTime: newDate });
    }
  }

  public SearchData() {
    this.carAndDriverAllotment();
  }

  public SearchCarAndDriver(fromModal: boolean = false) {
    if (this.isLoading) {
      return;
    }
    if (fromModal) {
      this.vendorType.setValue(this.modalVendorType.value || '');
      this.category.setValue(this.modalCategory.value || '');
      this.vehicle.setValue(this.modalVehicle.value || '');
      this.bookingCount.setValue(this.modalBookingCount.value || '');
      this.monthlyTarget.setValue(this.modalMonthlyTarget.value || '');
      this.otherCriteria.setValue(this.modalOtherCriteria.value || '');
      this.ownedSupplier.setValue(this.modalOwnedSupplier.value || '');
      this.appBasedCustomer.setValue(this.modalAppBasedCustomer.value || '');
      this.supplier.setValue(this.modalSupplier.value || '');
      this.driver.setValue(this.modalDriver.value || '');
      this.driverOfficialIdentityNumber.setValue(this.modalDriverOfficialIdentityNumber.value || '');
      this.inventory.setValue(this.modalInventory.value || '');
    }
    this.isSearchClicked = true;
    const registrationSearch = this.cleanRegistrationInput(this.inventory.value);
    if (registrationSearch && registrationSearch !== this.inventory.value) {
      this.inventory.setValue(registrationSearch, { emitEvent: false });
    }
    this.pendingAutoOpenSingleResult = registrationSearch.length > 0;
    this.resetPagination();
    this.carAndDriverAllotmentDataForUnassociated();
    // const selected = this.associatedUnassociated.value;
    // if (selected === 'Associated')
    // {
    //   this.searchedType = 'Associated';
    //   this.carAndDriverAllotmentData();
    // } 
    // else if (selected === 'Unassociated') 
    // {
    //   this.searchedType = 'Unassociated';
    //   this.carAndDriverAllotmentDataForUnassociated();
    // }
  }


  onBackPress(event) {
    if (event.keyCode === 8) {
      this.resetPagination();
      // this.carAndDriverAllotmentData();
      this.carAndDriverAllotmentDataForUnassociated();
    }
  }

  // carAndDriverAllotmentData()
  // {
  //   switch (this.selectedFilter)
  //     {
  //       case 'CarNo':
  //         this.inventory.setValue(this.searchTerm);
  //         break;
  //       case 'DriverName':
  //         this.driver.setValue(this.searchTerm);
  //         break;
  //         case 'vendorType':
  //           this.vendorType.setValue(this.searchTerm);
  //         break;
  //         case 'carType':
  //           this.vehicle.setValue(this.searchTerm);
  //           break;
  //       default:
  //         this.searchTerm = '';
  //         break;
  //     }
  //   var PickupDate:string;
  //   if(!=="")
  //   {
  //     PickupDate=moment(PickupDate).format('YYYY-MM-DD');
  //   }
  //   if(this.driverID===undefined)
  //   {
  //     this.driverID=0;
  //   }

  //   this.driverInventoryAssociationService.getTableData(this.driverID,this.driver.value,this.supplier.value,this.category.value,this.vehicle.value,this.inventory.value,
  //   this.searchInventoryName,this.vendorType.value,this.bookingCount.value,this.monthlyTarget.value,this.otherCriteria.value,PickupDate,this.searchActivationStatus, this.PageNumber).subscribe
  //   (
  //     (data:CarAndDriverAllotmentData) =>   
  //     {
  //       if (data != null) {
  //       this.driverInventoryAssociationDataSource = data.driverInventoryAssociationModel;
  //       this.driverInventoryAssociationDataSource?.forEach(element => {
  //         Object.assign(element, { checked: false });
  //       });
  //       this.totalData = data.totalRecords;
  //       }
  //       else
  //       {
  //         this.driverInventoryAssociationDataSource=null;
  //         this.totalData=0;
  //       }
  //     },
  //     (error: HttpErrorResponse) => { this.driverInventoryAssociationDataSource = null;}
  //   );
  // }

  carAndDriverAllotmentData() {
    let PickupDate: string = '';
    if (this.pickupDate !== "") {
      this.pickupDate = moment(this.pickupDate).format('MMM DD yyyy');
    }
    if (this.driverID === undefined) {
      this.driverID = 0;
    }
    const transferedLocationID = this.getTransferedLocationID();
    if (transferedLocationID === null) {
      this.driverInventoryAssociationDataSource = null;
      this.totalData = 0;
      this.isLoadingdata = false;
      this.isLoading = false;
      return;
    }
    this.isLoadingdata = true;
    this.isLoading = true;
    this.driverInventoryAssociationService.getTableData(transferedLocationID,
      this.driverID, this.driver.value, this.driverOfficialIdentityNumber.value, this.supplier.value, this.category.value,
      this.vehicle.value, this.inventory.value, this.searchInventoryName,
      this.vendorType.value, this.ownedSupplier.value, this.bookingCount.value, this.monthlyTarget.value,
      this.otherCriteria.value, this.appBasedCustomer.value, this.pickupDate, this.searchActivationStatus, this.PageNumber
    ).subscribe(
      (data: CarAndDriverAllotmentData) => {
        if (data != null) {
          this.driverInventoryAssociationDataSource = data.driverInventoryAssociationModel;
          this.driverInventoryAssociationDataSource?.forEach(element => {
            Object.assign(element, { checked: false });
          });
          this.attachDriverAvailability(this.driverInventoryAssociationDataSource);
          this.totalData = data.totalRecords;
        }
        else {
          this.driverInventoryAssociationDataSource = null;
          this.totalData = 0;
          // Show message if registration number was searched but no data found
          if (this.inventory.value && this.inventory.value.trim() !== '') {
            Swal.fire({
              //title: 'Not Found',
              text: 'No records found',
              icon: 'warning',
              confirmButtonText: 'OK'
            });
          }
        }
        this.isLoadingdata = false;
        this.isLoading = false;
      },
      (error: HttpErrorResponse) => {
        this.driverInventoryAssociationDataSource = null;
        this.isLoadingdata = false;
        this.isLoading = false;
      }
    );
  }

  carAndDriverAllotmentDataForUnassociated() {
    const pickupDateParam = this.pickupDate !== ''
      ? moment(this.pickupDate).format('MMM DD yyyy')
      : '';
    if (this.driverID === undefined) {
      this.driverID = 0;
    }
    const transferedLocationID = this.getTransferedLocationID();
    if (transferedLocationID === null) {
      this.driverInventoryAssociationDataSource = null;
      this.unassociatedTotalData = 0;
      this.isLoadingdataUnassociated = false;
      this.isLoading = false;
      this.tryLoadDeferredFullReservationDetails();
      return;
    }
    this.isLoadingdataUnassociated = true;
    this.isLoading = true;
    if (this.isSearchClicked) {
      this.driverInventoryAssociationDataSource = null;
    }
    const shouldAutoOpenIfSingle = this.pendingAutoOpenSingleResult;
    this.pendingAutoOpenSingleResult = false;
    const registrationForApi = this.cleanRegistrationInput(this.inventory.value);
    this.driverInventoryAssociationService.getDataInventoryUnassociation(transferedLocationID,
      this.driverID, this.driver.value,
      this.driverOfficialIdentityNumber.value, this.supplier.value, this.category.value,
      this.vehicle.value, registrationForApi, this.searchInventoryName,
      this.vendorType.value, this.ownedSupplier.value, this.bookingCount.value, this.monthlyTarget.value,
      this.otherCriteria.value, this.appBasedCustomer.value, pickupDateParam, this.searchActivationStatus, this.PageNumber
    ).subscribe(
      (data: CarAndDriverAllotmentData) => {
        const rowCount = data?.driverInventoryAssociationModel?.length ?? 0;
        const searchedReg = this.cleanRegistrationInput(this.inventory.value);
        const finishGridLoad = () => {
          this.isLoadingdataUnassociated = false;
          this.isLoading = false;
          this.tryLoadDeferredFullReservationDetails();
        };
        if (data != null) {
          this.driverInventoryAssociationDataSource = data.driverInventoryAssociationModel ?? [];
          this.driverInventoryAssociationDataSource?.forEach(element => {
            this.enrichGridRow(element);
          });
<<<<<<< Updated upstream
          this.attachDriverAvailability(this.driverInventoryAssociationDataSource);
=======
          this.hydrateOnHoldDateTimeForGridRows();
>>>>>>> Stashed changes
          this.unassociatedTotalData = data.totalRecords;
          this.markPerf('allotment_grid_loaded');
          if (this.isSearchClicked && searchedReg) {
            this.finalizeRegistrationSearchGrid(searchedReg, shouldAutoOpenIfSingle, finishGridLoad);
            return;
          }
          if (shouldAutoOpenIfSingle && rowCount === 1) {
            const sole = this.driverInventoryAssociationDataSource?.[0];
            if (sole && !this.isInventoryOnHoldRow(sole)) {
              this.preloadPassengerRestrictions();
              this.scheduleAutoOpenSingleSearchResult();
            }
          }
        }
        else {
          this.driverInventoryAssociationDataSource = [];
          this.unassociatedTotalData = 0;
          if (this.isSearchClicked && searchedReg) {
            this.finalizeRegistrationSearchGrid(searchedReg, shouldAutoOpenIfSingle, finishGridLoad);
            return;
          }
        }
        finishGridLoad();
      },
      (error: HttpErrorResponse) => {
        const searchedReg = this.cleanRegistrationInput(this.inventory.value);
        const finishGridLoad = () => {
          this.isLoadingdataUnassociated = false;
          this.isLoading = false;
          this.tryLoadDeferredFullReservationDetails();
        };
        this.driverInventoryAssociationDataSource = [];
        this.unassociatedTotalData = 0;
        if (this.isSearchClicked && searchedReg) {
          this.finalizeRegistrationSearchGrid(searchedReg, shouldAutoOpenIfSingle, finishGridLoad);
          return;
        }
        if (this.isSearchClicked) {
          Swal.fire({
            text: 'Search timed out or failed. Please try again.',
            icon: 'error',
            confirmButtonText: 'OK'
          });
        }
        finishGridLoad();
      }
    );
  }

  private autoOpenSingleSearchResult(): void {
    const row = this.driverInventoryAssociationDataSource?.[0];
    if (row && this.isInventoryOnHoldRow(row)) {
      return;
    }
    requestAnimationFrame(() => {
        this.openAllotCarAndDriver(0, 'Soft or Hard', this.reservationInfo[0]?.allotmentID);
    });
  }
  
  carAndDriverAllotment() {
    if (this.pickupDate !== "") {
      this.pickupDate = moment(this.pickupDate).format('MMM DD yyyy');
    }
    if (this.driverID === undefined) {
      this.driverID = 0;
    }
    if (this.eTRAvailabilityTime !== "") {
      this.eTRAvailabilityTime = moment(this.eTRAvailabilityTime).format('HH:mm');
    }
    if (this.eTRAvailabilityDate !== "") {
      this.eTRAvailabilityDate = moment(this.eTRAvailabilityDate).format('MMM DD yyyy');
    }
    this.driverInventoryAssociationService.getTableDataByDriver(this.driverID, this.driver.value, this.eTRAvailabilityDate,
      this.eTRAvailabilityTime,
      this.eTRAvailabilityGeoLocation, this.searchInventoryName, this.pickupDate, this.searchActivationStatus, this.PageNumber).subscribe
      (
        (data: CarAndDriverAllotmentData) => {
          if (data != null) {
            this.driverInventoryAssociationDataSource = data.driverInventoryAssociationModel;
            this.driverInventoryAssociationDataSource?.forEach(element => {
              Object.assign(element, { checked: false });
            });
            this.attachDriverAvailability(this.driverInventoryAssociationDataSource);
            this.totalData = data.totalRecords;
          }
          else {
            this.driverInventoryAssociationDataSource = null;
            this.totalData = 0;
          }
        },
        (error: HttpErrorResponse) => { this.driverInventoryAssociationDataSource = null; }
      );
  }

  GetDriverLatLong() {

    this._carAndDriverAllotmentService.GetLatLong(this.pickupAddress).subscribe
      (
        (data: DriverModel) => {
          this.driverModelLatLong = data;
          const geoLocation = this.driverModelLatLong?.geoLocation;
          if (!geoLocation) {
            this.latitude = '';
            this.longitude = '';
            this.eTRAvailabilityGeoLocation = '';
            return;
          }

          var value = geoLocation.replace(
            '(',
            ''
          );
          value = value.replace(')', '');
          var lat = value.split(' ')[2];
          var long = value.split(' ')[1];

          this.latitude = lat;
          this.longitude = long;
          this.eTRAvailabilityGeoLocation = `POINT (${this.longitude} ${this.latitude})`;

        },
        (error: HttpErrorResponse) => { this.driverModelLatLong = null; }
      );
  }

  getAllDriver() {

    this._carAndDriverAllotmentService.GetAllDriver(this.pickupAddress).subscribe
      (
        (data: DriverModel) => {
          this.driversLatLong = data;

        },
        (error: HttpErrorResponse) => { this.driverModelLatLong = null; }
      );
  }

  GetDriversRestricted() {
    const passengerID = this.getPrimaryPassengerID();
    if (passengerID === null) {
      this.DriversRestrictedForPassengerList = [];
      this.updateDriverRestrictions();
      return;
    }
    this._carAndDriverAllotmentService.GetDriverRestricted(passengerID).subscribe(
      (data: DriversRestrictedForPassengerModel[]) => {
        this.DriversRestrictedForPassengerList = data;
        this.updateDriverRestrictions();
      }
    );
  }

  GetCarsRestricted() {
    const passengerID = this.getPrimaryPassengerID();
    if (passengerID === null) {
      this.CarsRestrictedForPassengerList = [];
      this.updateCarRestrictions();
      return;
    }
    this._carAndDriverAllotmentService.GetCarRestricted(passengerID).subscribe(
      (data: CarsRestrictedForPassengerModel[]) => {
        this.CarsRestrictedForPassengerList = data;
        this.updateCarRestrictions();
      }
    );
  }

  updateDriverRestrictions() {
    this.applyAllRestrictions();
  }

  updateCarRestrictions() {
    this.applyAllRestrictions();
  }

  private applyAllRestrictions(): void {
    if (!this.driverInventoryAssociationDataSource) {
      return;
    }

    const restrictedDriverIds = new Set(
      (this.DriversRestrictedForPassengerList || []).map(
        (restrictedDriver: DriversRestrictedForPassengerModel) => restrictedDriver.driverID
      )
    );
    const restrictedInventoryIds = new Set(
      (this.CarsRestrictedForPassengerList || []).map(
        (restrictedCar: CarsRestrictedForPassengerModel) => restrictedCar.inventoryID
      )
    );

    for (const row of this.driverInventoryAssociationDataSource) {
      row.restrictedMessage = restrictedDriverIds.has(row.driverID) ? 'Driver Restricted' : '';
      row.carRestrictedMessage = restrictedInventoryIds.has(row.inventoryID) ? 'Car Restricted' : '';
    }
  }

  // openAllotCarAndDriver(i:any,allotmentType:string,allotmentID:any)
  // {

  //   let allottedDriverIndex = this.reservationInfo.findIndex(r => r.allotmentStatus === 'Alloted');
  //       if(this.reservationInfo[0].allotmentStatus==='Cancelled' || this.reservationInfo[0].allotmentStatus=== null)
  //       {
  //         const dialogRef = this.dialog.open(FormDialogComponent, 
  //           {
  //             data: 
  //               {
  //                 advanceTable: this.driverInventoryAssociationDataSource[i],
  //                 action: 'add',
  //                 Text:'AllotCarDriver',
  //                 reservationID:this.reservationID,
  //                 allotmentType:allotmentType
  //               }
  //           });
  //           dialogRef.afterClosed().subscribe(res => {
  //             if(res.isClose===false){
  //               this.loadData(this._filters, this.currentPage, this.recordsPerPage);
  //               this.carAndDriverAllotmentData();
  //             }
  //           })
  //       }
  //       if(this.reservationInfo[0].allotmentStatus==='Alloted')
  //       {
  //         if (this.openedPanelIndex === null) {
  //           this.openedPanelIndex = i; // Refresh के बाद भी allotted driver retain होगा
  //         }

  //         if(this.openedPanelIndex === i)
  //         {
  //           const dialogRef = this.dialog.open(FormDialogComponent, 
  //             {
  //               data: 
  //                 {
  //                   advanceTable: this.driverInventoryAssociationDataSource[i],
  //                   action: 'update',
  //                   Text:'AllotCarDriver',
  //                   reservationID:this.reservationID,
  //                   allotmentType:allotmentType,
  //                   allotmentID:allotmentID
  //                 }
  //             });
  //             dialogRef.afterClosed().subscribe(res => {
  //               if(res.isClose===false){
  //                 this.loadData(this._filters, this.currentPage, this.recordsPerPage);
  //                 this.carAndDriverAllotmentData();
  //               }
  //             })
  //         }
  //         else{
  //           Swal.fire({
  //             title: '',
  //             text: 'Driver is already assigned on this trip. If you want to change then first deattach assigned driver.',
  //             icon: 'warning',
  //           });
  //         }

  //       }

  // }

  private isPreferAppBasedYes(value: any): boolean {
    if (value === true || value === 1 || value === '1') {
      return true;
    }
    const text = String(value ?? '').trim().toLowerCase();
    return text === 'yes' || text === 'true';
  }

  getAllotmentAppBasedPreferenceContext(): {
    customerPreferYes: boolean;
    customerPersonPreferYes: boolean;
    customerPreferLabel: string;
    customerPersonPreferLabel: string;
  } {
    const item = this.reservationInfo?.[0];
    if (!item) {
      return {
        customerPreferYes: false,
        customerPersonPreferYes: false,
        customerPreferLabel: 'No',
        customerPersonPreferLabel: 'No',
      };
    }
    const customerPreferYes = this.isPreferAppBasedYes(
      item.customerPreferAppBasedDriver ?? item.CustomerPreferAppBasedDriver
    );
    const personRaw =
      item.customerPerson?.preferAppBasedDriver ??
      item.customerPerson?.PreferAppBasedDriver;
    const customerPersonPreferYes = this.isPreferAppBasedYes(personRaw);
    return {
      customerPreferYes,
      customerPersonPreferYes,
      customerPreferLabel: customerPreferYes ? 'Yes' : 'No',
      customerPersonPreferLabel: customerPersonPreferYes ? 'Yes' : 'No',
    };
  }

  private gpsHardAllotmentPending = false;

  openAllotCarAndDriver(i: any, allotmentType: string, allotmentID: any) {
    const targetRow = this.driverInventoryAssociationDataSource?.[i];
    if (targetRow && this.isInventoryOnHoldRow(targetRow)) {
      this.openInventoryOnHoldDetailsDialog(targetRow);
      return;
    }

    if (this.hasHardAllotment()) {
      Swal.fire({
        title: '',
        text: 'Driver is already assigned on this trip. If you want to change then first deattach assigned driver.',
        icon: 'warning',
      });
      return;
    }

    if (allotmentType === 'Hard') {
      if (this.gpsHardAllotmentPending) {
        return;
      }
      this.gpsHardAllotmentPending = true;
      const row = this.driverInventoryAssociationDataSource?.[i];
      const registrationNumber = row?.inventoryName || row?.registrationNumber || row?.RegistrationNumber || '';
      const reservationId = Number(this.reservationID || 0);
      this.advanceTableService.vehicleGpsStatus(registrationNumber, reservationId).subscribe(
        (result) => {
          showGpsStatusResponsePopup(result).then((confirmed) => {
            this.gpsHardAllotmentPending = false;
            if (confirmed) {
              this.openAllotCarAndDriverDialog(i, allotmentType, allotmentID);
            }
          });
        },
        () => {
          showGpsStatusResponsePopup('GPS status could not be read').then((confirmed) => {
            this.gpsHardAllotmentPending = false;
            if (confirmed) {
              this.openAllotCarAndDriverDialog(i, allotmentType, allotmentID);
            }
          });
        }
      );
      return;
    }

    this.openAllotCarAndDriverDialog(i, allotmentType, allotmentID);
  }

  private openAllotCarAndDriverDialog(i: any, allotmentType: string, allotmentID: any) {
    const activeAllotmentId = this.getActiveAllotmentId(allotmentID);
    if (this.hasNoActiveAllotment() || !activeAllotmentId) {
      const dialogRef = this.dialog.open(FormDialogComponent, {
        data: {
          advanceTable: this.driverInventoryAssociationDataSource[i],
          action: 'add',
          Text: 'AllotCarDriver',
          reservationID: this.reservationID,
          allotmentType: allotmentType,
          status: this.status,
          pickupDate: this.reservationInfo?.[0]?.pickup?.pickupDate,
          reservationPreferences: this.getAllotmentAppBasedPreferenceContext(),
          ...this.buildAllotmentLotDialogExtras(),
        }
      });

      dialogRef.afterClosed().subscribe(res => {
        if (res && !res.isClose) {
          this.inventory.setValue('');
          this.driver.setValue('');
          this.vendorType.setValue('');
          this.ownedSupplier.setValue('');
          this.vehicle.setValue('');
          // Refresh reservation header only — search table loads via Search button.
          this.refreshReservationHeaderLite(false);
        }
      });

      return;
    }

    const dialogRef = this.dialog.open(FormDialogComponent, {
      data: {
        advanceTable: this.driverInventoryAssociationDataSource[i],
        action: 'update',
        Text: 'AllotCarDriver',
        reservationID: this.reservationID,
        allotmentType: allotmentType,
        allotmentID: activeAllotmentId,
        status: this.status,
        pickupDate: this.reservationInfo?.[0]?.pickup?.pickupDate,
        reservationPreferences: this.getAllotmentAppBasedPreferenceContext(),
        ...this.buildAllotmentLotDialogExtras(),
      }
    });

    dialogRef.afterClosed().subscribe(res => {
      if (res && !res.isClose) {
        // Refresh reservation header only — search table loads via Search button.
        this.refreshReservationHeaderLite(false);
      }
    });
  }

  togglePanel(index: number) {
    if (this.openedPanelIndex !== index) {
      this.openedPanelIndex = index;
    }
  }

  onSearchResultPanelOpened(driverID: number, index: number) {
    this.togglePanel(index);
    this.preloadPassengerRestrictions();
    this.GetDriverFeedbackAverage(driverID, index);
  }

  GetDriverFeedbackAverage(driverID: any, index: number) {
    const normalizedDriverId = Number(driverID);
    if (!Number.isFinite(normalizedDriverId) || normalizedDriverId <= 0) {
      this.driverAvg[index] = 0;
      return;
    }

    if (this.driverFeedbackAverageCache.has(normalizedDriverId)) {
      this.driverAvg[index] = this.driverFeedbackAverageCache.get(normalizedDriverId);
      return;
    }

    this._carAndDriverAllotmentService.GetDriverFeedbackAverage(driverID).subscribe(
      (data) => {
        this.driverFeedbackAverageCache.set(normalizedDriverId, data);
          this.driverAvg[index] = data;
        },
      () => {
        this.driverFeedbackAverageCache.set(normalizedDriverId, 0);
        this.driverAvg[index] = 0;
      }
      );
  }

  onChangedPage(pageData: PageEvent) {
    this.isLoading = true;
    this.currentPage = pageData.pageIndex + 1;
    this.PageNumber = this.currentPage;
    //this.carAndDriverAllotmentData();
    this.carAndDriverAllotmentDataForUnassociated();
  }
  //   openAllotCarAndDriver(i: any) {     
  //     if (this.reservationInfo[0].allotmentStatus  === 'Cancelled' || this.reservationInfo[0].allotmentStatus  === null)
  //      {
  //       const caranddriver = {
  //         reservationID: this.reservationID,
  //         driverInventoryAssociationID  : this.driverInventoryAssociationDataSource[i].driverInventoryAssociationID,
  //         allotmentID  :-1,
  //         driverID : this.driverInventoryAssociationDataSource[i].driverID,
  //         driverName : this.driverInventoryAssociationDataSource[i].driverName,
  //         inventoryID : this.driverInventoryAssociationDataSource[i].inventoryID,
  //         registrationNumber : this.driverInventoryAssociationDataSource[i].inventoryName,
  //         vehicleID : this.driverInventoryAssociationDataSource[i].vehicleID,
  //         vehicleName : this.driverInventoryAssociationDataSource[i].vehicle,
  //         vehicleCategoryID : this.driverInventoryAssociationDataSource[i].vehicleCategoryID,
  //         vehicleCategoryName : this.driverInventoryAssociationDataSource[i].vehicleCategory,
  //         inventoryOwnedSupplied : this.driverInventoryAssociationDataSource[i].ownedSupplied,
  //         inventorySupplierID : this.driverInventoryAssociationDataSource[i].inventorySupplierID,
  //         inventorySupplierName : this.driverInventoryAssociationDataSource[i].inventorySupplierName,
  //         driverOwnedSupplier : this.driverInventoryAssociationDataSource[i].driverOwnedSupplier,
  //         driverSupplierID : this.driverInventoryAssociationDataSource[i].driverSupplierID,
  //         driverSupplierName : this.driverInventoryAssociationDataSource[i].driverSupplierName,
  //         dateOfAllotment : this.driverInventoryAssociationDataSource[i].driverInventoryAssociationStartDate,
  //         timeofAllotment : this.driverInventoryAssociationDataSource[i].driverInventoryAssociationEndDate,
  //         allotmentByEmployeeID:this._generalService.getUserID(),
  //         allotmentRemark:null,
  //         allotmentStatus:'Alloted',
  //       }
  //       //   this.driverInventoryAssociationDataSource[i].driverID,
  //       //   this.driverInventoryAssociationDataSource[i].driverName,this.reservationID,
  //       //   this.driverInventoryAssociationDataSource[i].inventoryID,
  //       //   this.driverInventoryAssociationDataSource[i].inventoryName,
  //       //   this.driverInventoryAssociationDataSource[i].vehicleID,
  //       //   this.driverInventoryAssociationDataSource[i].vehicle,
  //       //   this.driverInventoryAssociationDataSource[i].vehicleCategoryID,
  //       //   this.driverInventoryAssociationDataSource[i].vehicleCategory,
  //       //   this.driverInventoryAssociationDataSource[i].ownedSupplied,
  //       //   this.driverInventoryAssociationDataSource[i].inventorySupplierID,
  //       //   this.driverInventoryAssociationDataSource[i].inventorySupplierName,
  //       //   this.driverInventoryAssociationDataSource[i].driverOwnedSupplier,
  //       //  this.driverInventoryAssociationDataSource[i].driverSupplierID,
  //       //   this.driverInventoryAssociationDataSource[i].driverSupplierName,
  //       //   this.driverInventoryAssociationDataSource[i].driverSupplierName,
  //       //   this.driverInventoryAssociationDataSource[i].driverInventoryAssociationStartDate,
  //       //   this.driverInventoryAssociationDataSource[i].driverInventoryAssociationEndDate);
  //       this.advanceTableService.add(caranddriver)
  //         .subscribe(
  //           response => {

  //             this.showNotification(
  //               'snackbar-success',
  //               'Car And Driver Alloted...!!!',
  //               'bottom',
  //               'center'
  //             );
  //             this.loadData(this._filters, this.currentPage, this.recordsPerPage);
  //             this.carAndDriverAllotmentData();
  //           },
  //           error => {
  //             this.showNotification(
  //               'snackbar-danger',
  //               'Operation Failed...!!!',
  //               'bottom',
  //               'center'
  //             );
  //           }
  //         )
  //     }
  //     if (this.reservationInfo[0].allotmentStatus === 'Alloted') {
  //       Swal.fire({
  //         title: '',
  //         text: 'Driver is already assigned on this trip. If you want to change then first deattach assigned driver.',
  //         icon: 'warning',
  //       });
  //     }

  // }

  opencarWithDriver(i: any) {
    if (this.reservationInfo[0].allotmentStatus === 'Cancelled' || this.reservationInfo[0].allotmentStatus === null) {
      const dialogRef = this.dialog.open(FormDialogComponent,
        {
          data:
          {
            advanceTable: this.driverInventoryAssociationDataSource[i],
            action: 'add',
            Text: 'opencarWithDriver',
            reservationID: this.reservationID,
            status: this.status,
            ...this.buildAllotmentLotDialogExtras(),
          }
        });
      dialogRef.afterClosed().subscribe(res => {
        if (res && res.isClose === false) {
          this.refreshReservationHeaderLite(false);
        }
      })
    }
    if (this.reservationInfo[0].allotmentStatus === 'Alloted') {
      Swal.fire({
        title: '',
        text: 'Driver is already assigned on this trip. If you want to change then first deattach assigned driver.',
        icon: 'warning',
      });
    }

  }

  onCheckBox(checkBoxValue: boolean, data: any) {
    if (checkBoxValue && !this.selectedDriversAllotments.includes(data)) {
      this.selectedDriversAllotments.push(data);
      data.checked = true;
    } else if (!checkBoxValue && this.selectedDriversAllotments.includes(data)) {
      this.selectAll = false;
      data.checked = false;
      const index = this.selectedDriversAllotments.findIndex(x => x.driverID === data.driverID);
      this.selectedDriversAllotments.splice(index, 1);
    }
  }

  checkAll(checkBoxValue: boolean) {
    this.driverInventoryAssociationDataSource?.forEach((element: any) => {
      if (checkBoxValue) {
        this.selectAll = true;
        element.checked = true;
        this.selectedDriversAllotments.push(element);
      } else {
        this.selectAll = false;
        element.checked = false;
        const index = this.selectedDriversAllotments.findIndex(x => x.driverID === element.driverID);
        this.selectedDriversAllotments.splice(index, 1);
      }
    });
  }

  openDriverWithCar(i: any) {
    if (this.reservationInfo[0].allotmentStatus === 'Cancelled' || this.reservationInfo[0].allotmentStatus === null) {
      const dialogRef = this.dialog.open(FormDialogComponent,
        {
          data:
          {
            advanceTable: this.driverInventoryAssociationDataSource[i],
            action: 'add',
            Text: 'openDriverWithCar',
            reservationID: this.reservationID,
            status: this.status,
            ...this.buildAllotmentLotDialogExtras(),
          }
        });
      dialogRef.afterClosed().subscribe(res => {
        if (res && res.isClose === false) {
          this.refreshReservationHeaderLite(false);
        }
      })
    }
    if (this.reservationInfo[0].allotmentStatus === 'Alloted') {
      Swal.fire({
        title: '',
        text: 'Driver is already assigned on this trip. If you want to change then first deattach assigned driver.',
        icon: 'warning',
      });
    }

  }

  navigateToBooking() {
    // window.open('http://localhost:4200/#/driverInventoryAssociation', '_blank');
    //window.open('https://ecoserp.in/bookingScreen', '_blank');
    window.open(this._generalService.FormURL + 'fleet', '_blank');
  }

  BookingInfo(reservationID: number) {
    // this.dialog.open(NewFormComponent, {
    //   width: '910px',
    //   data: {
    //     reservationID: reservationID,
    //     action: 'View'
    //   }
    // });
    this.route.navigate(['/newForm'], {
      queryParams: {
        reservationID: reservationID
      }
    });
  }

  BookerInfo(reservationID: number) {
    const filtered = this.reservationInfo.filter(
      (value) => value.reservationID === reservationID
    )[0];
    this.dialog.open(BookerInfoComponent, {
      width: '500px',
      data: {
        advanceTable: filtered
      }
    });
  }

  VehicleCategoryInfo(reservationID: number) {
    const filtered = this.reservationInfo.filter(
      (value) => value.reservationID === reservationID
    )[0];
    this.dialog.open(VehicleCategoryInfoComponent, {
      width: '500px',
      data: {
        advanceTable: filtered
      }
    });
  }

  VehicleInfo(reservationID: number) {
    const filtered = this.reservationInfo.filter(
      (value) => value.reservationID === reservationID
    )[0];
    this.dialog.open(VehicleInfoComponent, {
      width: '500px',
      data: {
        advanceTable: filtered
      }
    });
  }

  PackageInfo(reservationID: number) {
    const filtered = this.reservationInfo.filter(
      (value) => value.reservationID === reservationID
    )[0];
    this.dialog.open(PackageInfoComponent, {
      width: '500px',
      data: {
        advanceTable: filtered
      }
    });
  }

  PassengerInfo(item) {
    // const filtered = this.reservationInfo
    //   .filter((value) => value.reservationID === reservationID)[0]
    //   .passengerDetails.filter(
    //     (value) => value.customerPersonID === customerPersonID
    //   )[0];

    this.dialog.open(PassengerInfoComponent, {
      width: '500px',
      data: {
        advanceTable: item.passengerDetails
      }
    });
  }

  SpecialInstructionInfo(item) {
    // const filtered = this.reservationInfo.filter(
    //   (value) => value.reservationID === reservationID
    // )[0];
    this.dialog.open(SpecialInstructionInfoComponent, {
      width: '500px',
      data: {
        advanceTable: item
      }
    });
  }

  TimeAndAddressInfo(item) {
    // const filtered = this.reservationInfo
    //   .filter((value) => value.reservationID === reservationID)[0]
    //   .stopsDetails.filter(
    //     (value) => value.reservationStopID === reservationStopID
    //   )[0];
    const pickupStop = item?.stopsDetails?.[0];
    if (!pickupStop) {
      return;
    }
    this.dialog.open(TimeAndAddressInfoComponent, {
      width: '750px',
      data: {
        advanceTable: pickupStop
      }
    });
  }

  TimeAndAddressDrop(item) {
    // const filtered = this.reservationInfo
    //   .filter((value) => value.reservationID === reservationID)[0]
    //   .stopsDetails.filter(
    //     (value) => value.reservationStopID === reservationStopID
    //   )[0];
    const dropStop = item?.stopsDetails?.[1];
    if (!dropStop) {
      return;
    }
    this.dialog.open(TimeAndAddressInfoComponent, {
      width: '750px',
      data: {
        advanceTable: dropStop
      }
    });
  }

  StopDetailsInfo(item) {
    // const filtered = this.reservationInfo.filter(
    //   (value) => value.reservationID === reservationID
    // )[0].stopsDetails;
    this.dialog.open(StopDetailsInfoComponent, {
      width: '650px',
      data: {
        advanceTable: item
      }
    });
  }

  StopsOnMapInfo(item) {
    // const filtered = this.reservationInfo.filter(
    //   (value) => value.reservationID === item.reservationID
    // )[0].stopsDetails;
    this.dialog.open(StopOnMapInfoComponent, {
      width: '750px',
      data: {
        advanceTable: item
      }
    });
  }
  allotmentStatusDetails(item: any) {

    this.dialog.open(AllotmentStatusDetailsComponent, {
      width: '500px',
      data: {
        row: item
      }
    });
  }

  locationDetailsInfo(item: any) {

    this.dialog.open(LocationDetailsComponent, {
      width: '500px',
      data: {
        advanceTable: item
      }
    });
  }

  vendorStatusInfo(item) {

    this.dialog.open(VendorDetailsComponent, {
      width: '500px',
      data: {
        advanceTable: item
      }
    });
  }

  Search() {
    this.dialog.open(CarAndDriverSearchFormDialogComponent, {
      data: {
        advanceTable: this.advanceTable,
        action: 'add'
      }
    });
  }

  ExistingBids() {
    this.dialog.open(ExistingBidsComponent, {
      width: '70%',
      height: '50%',
      data: {
        advanceTable: this.advanceTable,
        action: 'add',
        reservationID: this.reservationID
      }
    });
  }

  AdhocCarAndDriver(reservationInfo: any) {
    const reservationData = Array.isArray(reservationInfo) ? reservationInfo[0] : reservationInfo;
    if (!reservationData) {
      this.snackBar.open('Reservation details are not loaded yet.', '', {
        duration: 6000,
        verticalPosition: 'bottom',
        horizontalPosition: 'center',
        panelClass: 'snackbar-danger',
      });
      return;
    }

    const allotmentStatus = (reservationData.allotmentStatus || '').toString().trim().toLowerCase();
    if (allotmentStatus === 'alloted' || allotmentStatus === 'allotted') {
      Swal.fire({
        title: 'Already Alloted',
        icon: 'warning',
      });
      return;
    }

    let dialogRef: any;
    try {
      dialogRef = this.dialog.open(AdhocCarAndDriverFormDialogComponent, {
        data: {
          reservationInfo: reservationData,
          action: 'add'
        }
      });
    } catch (error: any) {
      this.snackBar.open(`Unable to open Adhoc popup: ${error?.message || 'unknown error'}`, '', {
        duration: 6000,
        verticalPosition: 'bottom',
        horizontalPosition: 'center',
        panelClass: 'snackbar-danger',
      });
      return;
    }
    dialogRef.afterClosed().subscribe(res => {
      if (res) {
        this.loadData(this._filters, this.currentPage, this.recordsPerPage);
        this.driver.setValue(res.response.driverName);
        //this.carAndDriverAllotmentData();
        this.carAndDriverAllotmentDataForUnassociated();
      }
    });
  }

  // AddCarAndDriver() {
  //   this.dialog.open(AddCarAndDriverFormDialogComponent, {
  //     data: {
  //       advanceTable: this.advanceTable,
  //       action: 'add'
  //     }
  //   });
  // }

  // searchDriverByLocation() {
  //   this.dialog.open(SearchDriverByLocationComponent, {
  //     data: {
  //       advanceTable: this.advanceTable,
  //       action: 'add'
  //     }
  //   });
  // }

  AttachAnotherCar(i: any) {
    const dialogRef = this.dialog.open(DriverInventoryAssociationFormDialogComponent, {
      data: {
        advanceTable: this.advanceTable,
        action: 'edit',
        text: 'AttachAnotherCar',
        driverInventoryAssociationID: this.driverInventoryAssociationDataSource[i].driverInventoryAssociationID,
        driverID: this.driverInventoryAssociationDataSource[i].driverID,
        driverName: this.driverInventoryAssociationDataSource[i].driverName,
        inventoryName: this.driverInventoryAssociationDataSource[i].inventoryName,
        inventoryID: this.driverInventoryAssociationDataSource[i].inventoryID,
        vehicle: this.driverInventoryAssociationDataSource[i].vehicle,
        vehicleCategory: this.driverInventoryAssociationDataSource[i].vehicleCategory,
        driverInventoryAssociationStartDate: this.driverInventoryAssociationDataSource[i].driverInventoryAssociationStartDate,
        driverInventoryAssociationEndDate: this.driverInventoryAssociationDataSource[i].driverInventoryAssociationEndDate,
        driverInventoryAssociationStatus: this.driverInventoryAssociationDataSource[i].driverInventoryAssociationStatus,
        activationStatus: this.driverInventoryAssociationDataSource[i].activationStatus,
      }
    });
    dialogRef.afterClosed().subscribe(res => {
      if (res.isClose === false) {
        //this.carAndDriverAllotmentData(); 
        this.carAndDriverAllotmentDataForUnassociated();
      }

    })
  }

  AttachAnotherDriver(i: any) {
    const targetRow = this.driverInventoryAssociationDataSource?.[i];
    if (targetRow && this.isInventoryOnHoldRow(targetRow)) {
      this.openInventoryOnHoldDetailsDialog(targetRow);
      return;
    }

    const dialogRef = this.dialog.open(MyFormDialogComponent, {
      data: {
        advanceTable: this.advanceTable,
        driverInventoryAssociationDataSource: this.driverInventoryAssociationDataSource[i],
        action: 'add',
        text: 'AttachAnotherDriver',
        driverInventoryAssociationID: this.driverInventoryAssociationDataSource[i].driverInventoryAssociationID,
        inventoryID: this.driverInventoryAssociationDataSource[i].inventoryID,
        inventoryName: this.driverInventoryAssociationDataSource[i].inventoryName,
        vehicle: this.driverInventoryAssociationDataSource[i].vehicle,
        vehicleCategory: this.driverInventoryAssociationDataSource[i].vehicleCategory,
        driverName: this.driverInventoryAssociationDataSource[i].driverName,
        driverID: this.driverInventoryAssociationDataSource[i].driverID,
        driverInventoryAssociationStartDate: this.driverInventoryAssociationDataSource[i].driverInventoryAssociationStartDate,
        driverInventoryAssociationEndDate: this.driverInventoryAssociationDataSource[i].driverInventoryAssociationEndDate,
        driverInventoryAssociationStatus: this.driverInventoryAssociationDataSource[i].driverInventoryAssociationStatus,
        activationStatus: this.driverInventoryAssociationDataSource[i].activationStatus,
        driverSupplierName: this.driverInventoryAssociationDataSource[i].driverSupplierName,
        inventorySupplierName: this.driverInventoryAssociationDataSource[i].inventorySupplierName,

      },
    });
    dialogRef.afterClosed().subscribe(res => {

      if (res.isClose === false) {
        //this.carAndDriverAllotmentData(); 
        this.carAndDriverAllotmentDataForUnassociated();
      }
    })
  }

  AttachAnotherDriverForUnassoicated(i: any) {
    const targetRow = this.driverInventoryAssociationDataSource?.[i];
    if (targetRow && this.isInventoryOnHoldRow(targetRow)) {
      this.openInventoryOnHoldDetailsDialog(targetRow);
      return;
    }

    const dialogRef = this.dialog.open(MyFormDialogComponent, {
      data: {
        advanceTable: this.advanceTable,
        driverInventoryAssociationDataSource: this.driverInventoryAssociationDataSource[i],
        action: 'add',
        text: 'AttachAnotherDriver',
        driverInventoryAssociationID: this.driverInventoryAssociationDataSource[i].driverInventoryAssociationID,
        inventoryID: this.driverInventoryAssociationDataSource[i].inventoryID,
        inventoryName: this.driverInventoryAssociationDataSource[i].inventoryName,
        vehicle: this.driverInventoryAssociationDataSource[i].vehicle,
        vehicleCategory: this.driverInventoryAssociationDataSource[i].vehicleCategory,
        driverName: this.driverInventoryAssociationDataSource[i].driverName,
        driverID: this.driverInventoryAssociationDataSource[i].driverID,
        driverInventoryAssociationStartDate: this.driverInventoryAssociationDataSource[i].driverInventoryAssociationStartDate,
        driverInventoryAssociationEndDate: this.driverInventoryAssociationDataSource[i].driverInventoryAssociationEndDate,
        driverInventoryAssociationStatus: this.driverInventoryAssociationDataSource[i].driverInventoryAssociationStatus,
        activationStatus: this.driverInventoryAssociationDataSource[i].activationStatus,
        driverSupplierName: this.driverInventoryAssociationDataSource[i].driverSupplierName,
        inventorySupplierName: this.driverInventoryAssociationDataSource[i].inventorySupplierName,
      },
    });
    dialogRef.afterClosed().subscribe(res => {

      if (res.isClose === false) {
        //this.carAndDriverAllotmentData();
        this.carAndDriverAllotmentDataForUnassociated();
      }
    })
  }

  AddNewBid() {
    var newItems = [];
    for (var i = 0; i < this.selectedDriversAllotments.length; i++) {
      newItems.push(this.selectedDriversAllotments[i].driverID);
    }
    if (this.selectedDriversAllotments.length > 0) {
      const dialogRef = this.dialog.open(FormDialogNotificationComponent,
        {
          width: '400px',
          data:
          {
            reservationID: this.reservationID,
            newItems: newItems
          }

        });
      dialogRef.afterClosed().subscribe(res => {
        newItems = [];

      })
    }
    else {
      Swal.fire({
        title:
          'Please select driver first',
        icon: 'warning',
      }).then((result) => {
        if (result.value) {

        }
      });
    }

  }
  feedBackDetails(reservationID: number) {

    const filtered = this.reservationInfo.filter(
      (value) => value.reservationID === reservationID
    )[0];
    this.dialog.open(FeedBackDetailsComponent, {
      width: '500px',
      data: {
        advanceTable: filtered
      }
    });
  }

  CancellAllotment(allotmentID: any, reservationID: any) {
    if (this.reservationInfo[0].allotmentStatus === 'Cancelled' || this.reservationInfo[0].allotmentStatus === "") {

      Swal.fire({
        title: '',
        text: 'Driver is Not assigned on this trip. If you want to change then first attach  driver.',
        icon: 'warning',

      })
      return;
    }
    if (this.reservationInfo[0].allotmentStatus !== 'Alloted') {
      return;
    }

    this.cancelAllotmentService.checkInvoiceNumber(reservationID).subscribe(
      (data) => {
        if (data?.invoiceNumber === true) {
          Swal.fire({
            title: 'Cancellation not allowed',
            icon: 'warning',
            text: 'This allotment cannot be cancelled because an active invoice has already been generated.'
          });
          return;
        }

        if (this.isPastPickupDate() && !this._generalService.canCancelBackDateAllotment()) {
          Swal.fire({
            title: '',
            icon: 'warning',
            text: 'Past allotment cancellation is not permitted for your role.'
          });
          return;
        }

        this.openCancelAllotmentDialog(allotmentID, reservationID);
      },
      () => {
        Swal.fire({
          title: '',
          icon: 'error',
          text: 'Unable to verify invoice status. Please try again.'
        });
      }
    );
  }

  private isPastPickupDate(): boolean {
    const pickupDateValue =
      this.reservationInfo?.[0]?.pickupDate ??
      this.reservationInfo?.[0]?.PickupDate ??
      this.pickupDate;
    if (!pickupDateValue) {
      return false;
    }
    const parsed = moment(pickupDateValue).startOf('day');
    return parsed.isValid() && parsed.isBefore(moment().startOf('day'));
  }

  private openCancelAllotmentDialog(allotmentID: any, reservationID: any) {
      const dialogRef = this.dialog.open(FormDialogCAComponent,
        {
          width: '400px',
          data:
          {
            advanceTable: this.advanceTable,
            allotmentID: allotmentID,
            reservationID: reservationID,
            status: this.status,
            allotmentType: this.reservationInfo[0].allotmentType
          }

        });
      dialogRef.afterClosed().subscribe(res => {
        if (res?.isClose === false) {
          this.applyOptimisticCancelledHeader();
          this.refreshReservationHeaderLite(false);
        }

      })
  }

  CovertSoftToHard(allotmentID: any, reservationInfo) {
    if (this.reservationInfo[0].allotmentStatus === 'Alloted') {
      const dialogRef = this.dialog.open(SoftToHardDialogComponent,
        {
          width: '400px',
          data:
          {
            advanceTable: reservationInfo,
            allotmentID: allotmentID
          }

        });
      dialogRef.afterClosed().subscribe(res => {
        if (res && res.isClose === false) {
          this.refreshReservationHeaderLite(false);
        }
      })

    }
  }

  allotmentDeleted(allotmentID: any) {
    this._carAndDriverAllotmentService.delete(allotmentID
    )
      .subscribe(
        data => {
          this._generalService.sendUpdate('AllotmentDelete:AcrisCodeView:Success');//To Send Updates   
        },
        error => {
          this._generalService.sendUpdate('AllotmentDelete:AcrisCodeView:Failure');//To Send Updates  
        }
      )
  }
  // PassengerHistory() {
  //   this.dialog.open(PassengerHistoryComponent, {
  //     width:'600px',
  //     data: {
  //       advanceTable: this.advanceTable,
  //       action: 'add',
  //       PassengerID: this.reservationInfo[0].passengerDetails[0].customerPersonID,
  //       cityID:this.reservationInfo[0].pickupCityID,
  //     }
  //   });
  // }

  PassengerHistory() {

    if (!this.reservationInfo || !this.reservationInfo[0]?.pickupCityID) {
      console.error('pickupCityID is missing');

    }

    this.dialog.open(PassengerHistoryComponent, {
      width: '600px',
      data: {
        advanceTable: this.advanceTable,
        action: 'add',
        PassengerID: this.reservationInfo[0]?.passengerDetails?.[0]?.customerPersonID,
        pickupCityID: this.reservationInfo[0]?.pickupCityID,
      }
    });
  }

  DriverFeedbackInfo(i: any) {
    this.dialog.open(DriverFeedbackInfoComponent, {
      data: {
        driverID: this.driverInventoryAssociationDataSource[i].driverID,
        driverName: this.driverInventoryAssociationDataSource[i].driverName
      }
    });
  }

  Actions() {
    this.dialog.open(CarAndDriverActionsFormDialogComponent, {
      data: {
        advanceTable: this.advanceTable,
        action: 'add'
      }
    });
  }

  showNotification(colorName, text, placementFrom, placementAlign) {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName
    });
  }

  onContextMenu(event: MouseEvent, item: CarAndDriverAllotment) {
    event.preventDefault();
    this.contextMenuPosition.x = event.clientX + 'px';
    this.contextMenuPosition.y = event.clientY + 'px';
    this.contextMenu.menuData = { item: item };
    this.contextMenu.menu.focusFirstItem('mouse');
    this.contextMenu.openMenu();
  }

  openAllotmentNotification() {
    if (this.reservationInfo[0].allotmentStatus === 'Alloted') {
      const dialogRef = this.dialog.open(AllotmentNotificationDialogComponent,
        {
          data:
          {
            allotmentID: this.reservationInfo[0].allotmentID,
            driverName: this.reservationInfo[0].driverName,
            reservationID: this.reservationInfo[0].reservationID
          }
        });
    }
    if (this.reservationInfo[0].allotmentStatus === 'Cancelled' || this.reservationInfo[0].allotmentStatus === null) {
      Swal.fire({
        title: '',
        text: 'Cannot Send Notification To Cancelled Allotment or Unalloted Allotment',
        icon: 'warning',
      });
    }
  }

  openAllotmentNotificationReply() {
    if (this.reservationInfo[0].allotmentStatus === 'Alloted') {
      const dialogRef = this.dialog.open(AllotmentNotificationReplyDialogComponent,
        {
          data:
          {
            allotmentID: this.reservationInfo[0].allotmentID,
            reservationID: this.reservationInfo[0].reservationID
          }
        });
    }
    if (this.reservationInfo[0].allotmentStatus === 'Cancelled' || this.reservationInfo[0].allotmentStatus === null) {
      Swal.fire({
        title: '',
        text: 'Cannot Reply Notification To Cancelled Allotment or Unalloted Allotment',
        icon: 'warning',
      });
    }
  }

  garageOutDetails(item: any) {

    this.dispatchByExecutiveService.getgaroutCheckDataDetails(item.dutySlipID).subscribe
      (
        data => {
          this.dataSource = data;
          this.dialog.open(GarageOutDetailsComponent, {
            width: '500px',
            data: {
              row: item,
              dataSource: this.dataSource
            }

          });

        },
        (error: HttpErrorResponse) => { this.dataSource = null; }
      );
  }

  reachedDetails(item: any) {

    this.dispatchByExecutiveService.getgaroutCheckDataDetails(item.dutySlipID).subscribe
      (
        data => {
          this.dataSource = data;
          this.dialog.open(ReachedByExecutiveDetailsComponent, {
            width: '500px',
            data: {
              row: item,
              dataSource: this.dataSource
            }

          });

        },
        (error: HttpErrorResponse) => { this.dataSource = null; }
      );
  }
  PickupDetail(dutySlipID: number) {
    this.dialog.open(PickUpDetailShowComponent, {
      width: '500px',
      data: {
        dutySlipID: dutySlipID
      }
    });
  }

  DropOffDetail(dutySlipID: number) {
    this.dialog.open(DropOffDetailShowComponent, {
      width: '500px',
      data: {
        dutySlipID: dutySlipID
      }
    });
  }

  LocationInDetail(dutySlipID: number) {
    this.dialog.open(LocationInDetailShowComponent, {
      width: '500px',
      data: {
        dutySlipID: dutySlipID
      }
    });
  }
  //--------- Transfer Location Popup ----------
  TransferLocation(reservationID: number) {
    const dialogRef = this.dialog.open(FormDialogComponentTransferLocation,
      {
        data:
        {
          reservationID: reservationID,
          action: 'edit'
        }
      });
    dialogRef.afterClosed().subscribe((res: any) => {
      // if(res)
      // {
      //   transferedLocation = transferedLocation;
      // }
      //this.TransferLocationData();
    })
  }

  //---------- Transfer Location History ----------
  TransferLocationHistory(reservationID: number) {
    const dialogRef = this.dialog.open(ReservationLocationTransferLogComponent,
      {
        width: '500px',
        data:
        {
          reservationID: reservationID,
          deferLoad: true,
        }
      });
    this.reservationLocationTransferLogService.getTableData(reservationID).subscribe({
      next: (rows) => dialogRef.componentInstance?.completeHistoryLoad(rows),
      error: (err) => dialogRef.componentInstance?.completeHistoryLoad([], err),
    });
  }

  //---------- Transfer Location Data ----------
  public TransferLocationData(reservationID: number) {
    this.reservationLocationTransferLogService.getTableData(reservationID).subscribe
      (
        data => {
          this.advanceTableRLT = data;
        },
      );
  }

  // fetchSameCategoryVehicles(vendorType='All', bookingCount?: 0, businessVolume?: string) {
  //   if(vendorType === 'All' || vendorType === undefined || vendorType === null) {
  //     this.vendorType.setValue('All');
  //   } else {
  //     this.vendorType.setValue(vendorType);
  //   }
  //   this.selectedCategory = this.filterByVehicleCategory;
  //   this.category.setValue('');
  //   this.monthlyTarget.setValue('');
  //   this.bookingCount.setValue('');
  //   // this.vendorType.setValue('');
  //   if(this.pickupDate!==""){
  //     this.pickupDate=moment(this.pickupDate).format('MMM DD yyyy');
  //   }

  //   if (this.driverID === undefined || this.driverID === null) {
  //     this.driverID = 0;
  //   }

  //   if(bookingCount == 0) {
  //     this.bookingCount.setValue(0);
  //   } else {
  //     this.bookingCount.setValue('');
  //   }

  //   if(businessVolume === undefined || businessVolume === null) { 
  //     this.monthlyTarget.setValue('');
  //   } else {
  //     this.monthlyTarget.setValue('businessVolume');
  //   }

  //   this.driverInventoryAssociationService.getTableData(
  //     this.driverID,
  //     this.driver?.value || '',
  //     this.supplier?.value || '',
  //     this.selectedCategory ||  '',
  //     this.vehicle?.value || '',
  //     this.inventory?.value || '',
  //     this.searchInventoryName || '',
  //     this.vendorType?.value || '',
  //     this.bookingCount?.value,
  //     this.monthlyTarget?.value || '',
  //     this.otherCriteria?.value || '',
  //     this.PickupDate || '',  // this.pickupDate
  //     this.searchActivationStatus,
  //     this.PageNumber
  //   ).subscribe(
  //     (data: CarAndDriverAllotmentData) => {
  //       if (data && data.driverInventoryAssociationModel) {
  //         this.driverInventoryAssociationDataSource = data.driverInventoryAssociationModel;
  //         this.driverInventoryAssociationDataSource.forEach(element => {
  //           Object.assign(element, { checked: false });
  //         });
  //         this.totalData = data.totalRecords;
  //       } else {
  //         console.warn("No data received from API");
  //         this.driverInventoryAssociationDataSource = null;
  //         this.totalData = 0;
  //       }
  //     },
  //     (error: HttpErrorResponse) => {
  //       console.error("Error fetching data:", error);
  //       this.driverInventoryAssociationDataSource = null;
  //     }
  //   );
  // }

  // fetchSameCategoryVehicles(vendorType = 'All', bookingCount?: number, businessVolume?: string, selectedBadge?: string) {
  //   this.selectedBadge = selectedBadge || ''; // Set the clicked badge as selected

  //   if (!vendorType) {
  //     this.vendorType.setValue('All');
  //   } else {
  //     this.vendorType.setValue(vendorType);
  //   }

  //   this.selectedCategory = this.filterByVehicleCategory;
  //   this.category.setValue('');
  //   this.monthlyTarget.setValue('');
  //   this.bookingCount.setValue('');

  //   if (this.pickupDate !== "") {
  //     this.pickupDate = moment(this.pickupDate).format('MMM DD yyyy');
  //   }

  //   this.driverID = this.driverID || 0;

  //   if (bookingCount == 0) {
  //     this.bookingCount.setValue(0);
  //   } else {
  //     this.bookingCount.setValue('');
  //   }

  //   if (!businessVolume) {
  //     this.monthlyTarget.setValue('');
  //   } else {
  //     this.monthlyTarget.setValue(businessVolume);
  //   }

  //   this.driverInventoryAssociationService.getTableData(
  //     this.driverID,
  //     this.driver?.value || '',
  //     this.supplier?.value || '',
  //     this.selectedCategory || '',
  //     this.vehicle?.value || '',
  //     this.inventory?.value || '',
  //     this.searchInventoryName || '',
  //     this.vendorType?.value || '',
  //     this.bookingCount?.value,
  //     this.monthlyTarget?.value || '',
  //     this.otherCriteria?.value || '',
  //     this.PickupDate || '',
  //     this.searchActivationStatus,
  //     this.PageNumber
  //   ).subscribe(
  //     (data: CarAndDriverAllotmentData) => {
  //       if (data?.driverInventoryAssociationModel) {
  //         this.driverInventoryAssociationDataSource = data.driverInventoryAssociationModel;
  //         this.driverInventoryAssociationDataSource.forEach(element => {
  //           Object.assign(element, { checked: false });
  //         });
  //         this.totalData = data.totalRecords;
  //       } else {
  //         console.warn("No data received from API");
  //         this.driverInventoryAssociationDataSource = null;
  //         this.totalData = 0;
  //       }
  //     },
  //     (error: HttpErrorResponse) => {
  //       console.error("Error fetching data:", error);
  //       this.driverInventoryAssociationDataSource = null;
  //     }
  //   );
  // }

  fetchSameCategoryVehicles(vendorType = 'All', bookingCount?: number, businessVolume?: string, selectedBadge?: string) {
    this.resetPagination();
    // 🏷 Selected Badges ko Track karein
    if (!this.selectedBadge) {
      this.selectedBadge = selectedBadge || '';
    } else {
      if (this.selectedBadge.includes(selectedBadge)) {
        return; // Agar already selected hai toh duplicate call avoid karein
      }
      this.selectedBadge += `, ${selectedBadge}`;
    }


    if (!vendorType) {
      this.vendorType.setValue('All');
    } else {
      this.vendorType.setValue(vendorType);
    }

    this.selectedCategory = this.filterByVehicleCategory;
    this.category.setValue('');
    this.monthlyTarget.setValue('');
    this.bookingCount.setValue('');

    if (this.pickupDate !== "") {
      this.pickupDate = moment(this.pickupDate).format('MMM DD yyyy');
    }

    this.driverID = this.driverID || 0;

    if (bookingCount == 0) {
      this.bookingCount.setValue(0);
    } else {
      this.bookingCount.setValue('');
    }

    if (!businessVolume) {
      this.monthlyTarget.setValue('');
    } else {
      this.monthlyTarget.setValue(businessVolume);
    }

    let categories = this.selectedBadge.split(', ').map(category => category.trim()); // ✅ Multiple Categories Array

    let requests = categories.map(category =>
      this.driverInventoryAssociationService.getTableData(
        this.reservationInfo[0].serviceLocationID,
        this.driverID,
        this.driver?.value || '',
        this.driverOfficialIdentityNumber?.value || '',
        this.supplier?.value || '',
        category, // 🔥 Dynamic category selection
        this.vehicle?.value || '',
        this.inventory?.value || '',
        this.searchInventoryName || '',
        this.vendorType?.value || '',
        this.ownedSupplier?.value || '',
        this.bookingCount?.value,
        this.monthlyTarget?.value || '',
        this.otherCriteria?.value || '',
        this.appBasedCustomer?.value || '',
        this.PickupDate || '',
        this.searchActivationStatus,
        this.PageNumber
      )
    );

    // 🔥 Multiple API Calls Ek Saath Execute
    forkJoin(requests).subscribe(
      (results: CarAndDriverAllotmentData[]) => {
        this.driverInventoryAssociationDataSource = [];

        results.forEach(data => {
          if (data?.driverInventoryAssociationModel) {
            this.driverInventoryAssociationDataSource.push(...data.driverInventoryAssociationModel);
          }
        });
        this.attachDriverAvailability(this.driverInventoryAssociationDataSource);

        const totalFromApi = results.reduce((sum, data) => sum + (data?.totalRecords || 0), 0);
        this.unassociatedTotalData = totalFromApi || this.driverInventoryAssociationDataSource.length;
      },
      (error: HttpErrorResponse) => {
        console.error("Error fetching data:", error);
      }
    );
  }

  fetchOwnedCars() {
    this.resetPagination();
    this.selectedCategory = this.filterByVehicleCategory;
    this.category.setValue('');
    if (this.pickupDate !== "") {
      this.pickupDate = moment(this.pickupDate).format('MMM DD yyyy');
    }

    if (this.driverID === undefined || this.driverID === null) {
      this.driverID = 0;
    }

    this.driverInventoryAssociationService.getTableData(
      this.reservationInfo[0].serviceLocationID,
      this.driverID,
      this.driver?.value || '',
      this.driverOfficialIdentityNumber?.value || '',
      this.supplier?.value || '',
      this.selectedCategory || '',
      this.vehicle?.value || '',
      this.inventory?.value || '',
      this.searchInventoryName || '',
      this.vendorType?.value || '',
      this.ownedSupplier?.value || '',
      this.bookingCount?.value || '',
      this.monthlyTarget?.value || '',
      this.otherCriteria?.value || '',
      this.appBasedCustomer?.value || '',
      this.PickupDate || '',  // this.pickupDate
      this.searchActivationStatus,
      this.PageNumber
    ).subscribe(
      (data: CarAndDriverAllotmentData) => {
        if (data && data.driverInventoryAssociationModel) {
          this.driverInventoryAssociationDataSource = data.driverInventoryAssociationModel;
          this.driverInventoryAssociationDataSource.forEach(element => {
            Object.assign(element, { checked: false });
          });
          this.attachDriverAvailability(this.driverInventoryAssociationDataSource);
          this.totalData = data.totalRecords;
        } else {
          console.warn("No data received from API");
          this.driverInventoryAssociationDataSource = null;
          this.totalData = 0;
        }
      },
      (error: HttpErrorResponse) => {
        console.error("Error fetching data:", error);
        this.driverInventoryAssociationDataSource = null;
      }
    );
  }

  submit() {

  }
  openAllotmentHistory() {
    const row = this.reservationInfo?.[0];
    const reservationID =
      Number(row?.reservationID) || Number(this.reservationID);
    if (!reservationID) {
      this.showNotification('snackbar-danger', 'Reservation not available.', 'top', 'center');
      return;
    }
    this.dialog.open(AllotmentHistoryDialogComponent, {
      width: '1200px',
      maxWidth: '95vw',
      panelClass: 'allotment-history-dialog-panel',
      autoFocus: false,
      data: { reservationID, row }
    });
  }

  UpdateDriverMobile() {

    const dialogRef = this.dialog.open(UpdateDriverMobileComponent,
      {
        width: '400px',
        data:
        {
          status: this.status
        }

      });
    dialogRef.afterClosed().subscribe(res => {
      if (res.isClose === false) {       
        this.loadData(this._filters, this.currentPage, this.recordsPerPage);
        this.carAndDriverAllotmentDataForUnassociated();
      }

    })

  }



}



