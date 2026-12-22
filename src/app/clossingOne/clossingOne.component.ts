//@ts-nocheck
import { AfterViewInit, ChangeDetectorRef, Component, ElementRef, Input, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { ClossingOneService } from './clossingOne.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { CloseDutyCompareDialogComponent } from '../shared/close-duty-compare-dialog.component';
import { compareFromApi } from '../shared/close-duty-compare';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { DataSource } from '@angular/cdk/collections';
import { Injectable, EventEmitter, Output } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BehaviorSubject, fromEvent, interval, merge, Observable, Subject, Subscription } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatMenu, MatMenuTrigger } from '@angular/material/menu';
import { SelectionModel } from '@angular/cdk/collections';
import { GeneralService } from '../general/general.service';
import { MyUploadComponent } from '../myupload/myupload.component';
import { AbstractControl, FormBuilder, FormControl, FormGroup, ValidationErrors, ValidatorFn } from '@angular/forms';
import { MatAccordion } from '@angular/material/expansion';
import moment from 'moment';
import { ActivatedRoute, Router } from '@angular/router';
import { CurrentDutyDetailsComponent } from '../currentDutyDetails/currentDutyDetails.component';
import { CurrentDutyDetailsService } from '../currentDutyDetails/currentDutyDetails.service';
import { FormDialogComponent as DutyTollParking } from '../dutyTollParkingEntry/dialogs/form-dialog/form-dialog.component';
import { DutyTollParkingEntryService } from '../dutyTollParkingEntry/dutyTollParkingEntry.service';
import { DutyTollParkingEntry } from '../dutyTollParkingEntry/dutyTollParkingEntry.model';
import { FormDialogDisputeComponent } from '../dispute/dialogs/form-dialog/form-dialog.component';
import { DisputeHistoryComponent } from '../disputeHistory/disputeHistory.component';
import { DisputeService } from '../dispute/dispute.service';
import { Dispute } from '../dispute/dispute.model';
import { DITFormDialogComponent } from '../dutyInterstateTax/dialogs/form-dialog/form-dialog.component';
import { DutyInterstateTaxService } from '../dutyInterstateTax/dutyInterstateTax.service';
import { DutyInterstateTax } from '../dutyInterstateTax/dutyInterstateTax.model';
import { ClosingDataModel, DutySlipMap, ReservationSalesPersonModel } from '../clossingScreen/clossingScreen.model';
import { DutyExpenseService } from '../dutyExpense/dutyExpense.service';
import { DutyGSTPercentageService } from '../dutyGSTPercentage/dutyGSTPercentage.service';
import { DutyStateService } from '../dutyState/dutyState.service';
import { DutyExpenseModel } from '../dutyExpense/dutyExpense.model';
import { DutyGSTPercentage } from '../dutyGSTPercentage/dutyGSTPercentage.model';
import { DutyState } from '../dutyState/dutyState.model';
import Swal from 'sweetalert2';
import { firstValueFrom } from 'rxjs';
import {
  confirmMissingGstnForSingleDuty,
  extractApiErrorMessage,
  extractOrphanInvoiceDate,
  extractOrphanInvoiceNumber,
  formatOrphanInvoiceLabel
} from '../shared/customer-invoicing-gstn-confirm.util';
import { SummaryOfDutyData } from '../summaryOfDuty/summary-of-duty.model';
import {
  SummaryOfDutyDialogComponent,
  SummaryOfDutyDialogData
} from '../summaryOfDuty/summary-of-duty-dialog.component';
import { hasInvoiceCalculationResult } from '../summaryOfDuty/invoice-calculation-to-summary-of-duty.mapper';
import { AdditionalKmsDetails } from '../additionalKmsDetails/additionalKmsDetails.model';
import { AdditionalKmsDetailsService } from '../additionalKmsDetails/additionalKmsDetails.service';
import { DiscountDetails } from '../discountDetails/discountDetails.model';
import { DiscountDetailsService } from '../discountDetails/discountDetails.service';
import { DutySACService } from '../dutySAC/dutySAC.service';
import { DutySACModel } from '../dutySAC/dutySAC.model';
import { FormDialogComponent as DutySACFormDialogComponent } from '../dutySAC/dialogs/form-dialog/form-dialog.component';
import { AdditionalDialogComponent } from '../additionalKmsDetails/dialogs/form-dialog/form-dialog.component';
import { DiscountDetailsDialogComponent } from '../discountDetails/dialogs/discountDetails/discountDetails.component';
import { FormDialogComponent as DutyStateFormDialogComponent } from '../dutyState/dialogs/form-dialog/form-dialog.component';
import { DutySlipForBillingComponent } from '../dutySlipForBilling/dutySlipForBilling.component';
import { FormDialogComponent as DutyGSTPercentageFormDialogComponent } from '../dutyGSTPercentage/dialogs/form-dialog/form-dialog.component';
import { FormDialogComponent as DutyExpenseFormDialogComponent } from '../dutyExpense/dialogs/form-dialog/form-dialog.component';
import { ClosingModel, TotalTollParInStDisputeModel } from './clossingOne.model';
import { BillingHistoryComponent } from '../billingHistory/billingHistory.component';
import { SalesPersonService } from '../salesPerson/salesPerson.service';
import { RSPFormDialogComponent } from '../salesPerson/dialogs/form-dialog/form-dialog.component';
import { SpecialInstructionDetails } from '../specialInstructionDetails/specialInstructionDetails.model';
import { SpecialInstructionDetailsService } from '../specialInstructionDetails/specialInstructionDetails.service';
import { SpecialinformationService } from '../special-information/special-information.service';
import { IternallinformationService } from '../internal-information/internal-information.service';
import { LumpsuminformationService } from '../lumpsum-information/lumpsum-information.service';
import { SettledRateClosingService } from '../settledRateClosing/settledRateClosing.service';
import { AdvanceDetailsClosingService } from '../advanceDetailsClosing/advanceDetailsClosing.service';
import { AdvanceDetailsClosing } from '../advanceDetailsClosing/advanceDetailsClosing.model';
import { SettledRateClosing } from '../settledRateClosing/settledRateClosing.model';
import { KAMDetailsClosing } from '../kamDetailsClosing/kamDetailsClosing.model';
import { KAMDetailsClosingService } from '../kamDetailsClosing/kamDetailsClosing.service';
import { AdditionalSMSEmailWhatsappService } from '../additionalSMSEmailWhatsapp/additionalSMSEmailWhatsapp.service';
import { AdditionalSMSDetails } from '../additionalSMSDetails/additionalSMSDetails.model';
import { BillToOtherService } from '../billToOther/billToOther.service';
import { BillToOther } from '../billToOther/billToOther.model';
import { DutyStateCustomer } from '../dutyStateCustomer/dutyStateCustomer.model';
import { DutyStateCustomerFormDialogComponent } from '../dutyStateCustomer/dialogs/form-dialog/form-dialog.component';
import { DutyStateCustomerService } from '../dutyStateCustomer/dutyStateCustomer.service';
import { DutyNight } from '../dutyNight/dutyNight.model';
import { DutyNightFormDialogComponent } from '../dutyNight/dialogs/form-dialog/form-dialog.component';
import { DutyNightService } from '../dutyNight/dutyNight.service';
import {
  getDutyNightEntryBlockedMessage,
  showDutyNightEntryBlockedDialog,
} from '../dutyNight/duty-night-entry-guard.util';
import { isDutyNightRecordActive, normalizeDutyNightRecords } from '../dutyNight/duty-night-status.util';
import { isNightCountProvided, toNightCount } from '../shared/night-charges.util';
import { SingleDutySingleBillForLocalService } from '../SingleDutySingleBillForLocal/SingleDutySingleBillForLocal.service';
import { PackageRateDetailsForClosingService } from '../packageRateDetailsForClosing/packageRateDetailsForClosing.service';
import { FormDialogComponent } from '../MOPDetailsShow/dialogs/mopDetails/mopDetails.component';
import { MOPModel } from '../MOPDetailsShow/mopDetailsShow.model';
import { MOPDetailsService } from '../MOPDetailsShow/mopDetailsShow.service';
import { ControlPanelDialogeService } from '../controlPanelDialoge/controlPanelDialoge.service';
import { ReservationDutyslipSearchComponent } from '../reservationDutyslipSearch/reservationDutyslipSearch.component';
import { Customer } from '../customer/customer.model';
import { DutySlipImageService } from '../dutySlipImage/dutySlipImage.service';
//import { FormDialogComponent } from './dialogs/mopDetails/mopDetails.component';
import { FormDialogComponent as DutySlipImageDialog } from '../dutySlipImage/dialogs/form-dialog/form-dialog.component';
import { DutySlipImage } from '../dutySlipImage/dutySlipImage.model';
import { OdoMeterAndManualDutySlipImageService } from '../odoMeterAndManualDutySlipImage/odoMeterAndManualDutySlipImage.service';
import { OdoMeterAndManualDutySlipImage } from '../odoMeterAndManualDutySlipImage/odoMeterAndManualDutySlipImage.model';
import { FormDialogSRDComponent } from '../settledRateDetails/dialogs/form-dialog/form-dialog.component';
import { SettledRateDetailsService } from '../settledRateDetails/settledRateDetails.service';
import { FormDialogComponent as CDTClosingDialogComponent } from '../changeDutyTypeClosing/dialogs/dialogDetails/dialogDetails.component';
import { FormDialogComponentForCity } from '../changeCity/dialogs/dialogDetails/dialogDetails.component';
import { CustomerSpecificDetails, CustomerSpecificDetailsData } from '../customerSpecificDetails/customerSpecificDetails.model';
import { SettledRateDetails } from '../settledRateDetails/settledRateDetails.model';
import { NewFormService } from '../newForm/newForm.service';
import { FormDialogComponentCSD } from '../customerSpecificDetails/dialogs/form-dialog/form-dialog.component';
import { DutySlipImageDetailsShowComponent as DSImage } from '../dutySlipImageDetailsShow/dutySlipImageDetailsShow.component';
import { FormDialogChangeSupplierForInventory } from './dialog/changeSupplierForInventory/changeSupplierForInventory.component';
import { SendClosingToTravellerDialogComponent } from './dialog/sendClosingToTraveller/sendClosingToTraveller.component';
import { resolveViewBillRoute } from '../general/view-bill-route.util';
import {
  ClosingSectionKey,
  ClosingSectionViewDialogComponent,
  ClosingSectionViewDialogData
} from './dialog/closingSectionViewDialog/closingSectionViewDialog.component';
import {
  ClosingImageViewDialogComponent
} from './dialog/closingImageViewDialog/closingImageViewDialog.component';
@Component({
  standalone: false,
  selector: 'app-clossingOne',
  templateUrl: './clossingOne.component.html',
  styleUrls: ['./clossingOne.component.scss'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})

export class ClossingOneComponent implements OnInit, AfterViewInit, OnDestroy {
  // dataSavedMessage: boolean = false;
  updateData = new Subject<void>();
  AllotmentID: any;
  DutySlipID: any;
  closingDataAdvanceTable: ClosingDataModel | null = null;
  advanceTableMOP: MOPModel | null;
  tollParkingAdvanceTable: DutyTollParkingEntry[] | null;
  showHideTollParkingCard: boolean = false;
  showHideODOMeterCard: boolean = false;
  showCSF: boolean = false;

  disputeAdvanceTable: Dispute[] | null = [];
  showHideDispute: boolean = false;

  advanceTableDIT: DutyInterstateTax[] | null = null;
  showHideaddDIT: boolean = false;
  showSAC: boolean = false;
  showAdditionalKms: boolean = false;
  allotmentID: number;
  dutySlipID: number;
  ReservationID: number;
  CustomerID: number;
  PackageID: number;
  PackageTypeID: number;
  DutySlipForBillingID: number;
  RegistrationNumber: string;
  InventoryID: number;
  DropOffDate: Date;
  PickupDate: Date;
  closureStatus: string;
  isMyfAggregator = false;
  isMoveInSync = false;
  myfClosingDataSent = false;
  myfLatLonSent = false;
  sendingMyfLatLon = false;
  sendingMyfClosingData = false;
  sendingDutySlipEmail = false;
  sendingTravellerClosingEmail = false;
  PickupTime: Date;
  DropOffTime: Date;
  LocationOutDate: Date;
  LocationOutTime: Date;
  PickupAddress: string;
  DropOffAddress: string;
  LocationOutAddress: string;
  CustomerContractID: number;
  PackageType: string;
  CustomerName: string = '';
  TallyCustomerID: number = 0;
  GstData:any = null;
  GstNumber: string = '';
  StateName: string = '';
  billFromTo:string;

  showDutyExpense: boolean = false;
  SearchActivationStatus: boolean = true;
  showHideaddDiscount: boolean = false;
  SearchExpense: string = '';
  PageNumber: number = 0;
  showHideDutyState: boolean = false;
  showDGP: boolean = false;
  advanceTableDE: DutyExpenseModel | null;
  advanceTableDGP: DutyGSTPercentage | null;
  advanceTableDutyState: DutyState | null;
  advanceTableSAC: DutySACModel | null;
  advanceTableAD: AdditionalKmsDetails | null;
  advanceTableDD: DiscountDetails | null;
  advanceTableSI: SpecialInstructionDetails | null;

  dataSourceCSF:CustomerSpecificDetails[];

  advanceTableClosingOne: ClosingModel | null = null;
  summaryOfDutyData: SummaryOfDutyData | null = null;
  /** True when duty-billing-summary shows an active InvoiceCalculation for this duty. */
  hasActiveInvoiceCalculation = false;
  /** Shared duty-billing-summary payload (Generate Bill gate + child nights/DA). */
  dutyBillingSummary: any = null;
  dataSource: Dispute[] | null;
  dataSourceforCard: any = null;
  reservationCloseDetail: any = null;
  mapOfDutySlip: string;
  panelExpanded: boolean = false;
  showEmbeddedDetailPanels = false;
  closingSectionViewDialogRef: MatDialogRef<ClosingSectionViewDialogComponent> | null = null;
  dutySlipMap: DutySlipMap;
  showHideCSF: boolean = false;
  showHideSalesPerson : boolean = false;
  advanceTableSP: ReservationSalesPersonModel | null = null;
  advanceTableAdvanceDC: AdvanceDetailsClosing | null;
  showAdvanceDetails: boolean = false;
  advanceTableSRD: SettledRateClosing | null;
  showSettledRate: boolean = false;
  advanceTableKC: KAMDetailsClosing | null;
  showKamCard: boolean = false;

  advanceTableASEW: AdditionalSMSDetails | null;
  showAdditionalSMS: boolean = false;

  advanceTableBD: BillToOther | null;
  showBillToOther: boolean = false;
  showMOPOther: boolean = false;
  showHidesettledRates: boolean = false;
  showHideDutyStateCustomer: boolean = false;
  advanceTableDutyStateCustomer: DutyStateCustomer | null;
  showHideDutyNight: boolean = false;
  advanceTableDutyNight: DutyNight | null;
  showMOP: boolean = false;
  invoiceID: any;
  goodForBilling: boolean;
  verifyDuty: boolean;
  canThisRoleCreateBillOnClosingScreen = false;
  canThisRoleViewBillOnClosingScreen = false;
  canThisRoleDoGoodForBillingOnClosingScreen = false;
  canThisRoleViewDummyInvoice = false;
  canEditDSAfterGoodForBilling = false;
  canEditAutoBilling = false;
  canSendDataToMisOnClosingScreen = false;
  canSendMyfLatLonOnClosingScreen = false;
  canSendMyfClosingDataOnClosingScreen = false;
  sendingVendorClosingData = false;
  hasAppBillingReceipt = false;
  templateAddress: any;
  verifyDutyStatusAndCacellationStatus: any = 'Changes allow';
  goodForBillingStatusAndCancellationStatus: any = 'Changes Allow';

  Message: string;
  DSClosing: any;

  reservationID: number = 0;
  dialogRequestObject: any;
  dutySlipImageAllotmentID: any;
  dutySlipImage: any;
  oDOMAndMDSAdvanceTable: OdoMeterAndManualDutySlipImage;
  allotmentStatus: string;
  dutySlipType: string;
  PickupCityID: number;
  VehicleCategoryID: number;
  VehicleID: number;

  TotalTollParInStDispute: TotalTollParInStDisputeModel | null;
  totalTollParking:number = 0;
  totalInterStateTax:number = 0;
  totalDEChargeableAmount:number;
  totalDENonChargeableAmount:number;
  private viewReady = false;
  private paramsReady = false;
  private initialLoadsStarted = false;
  dataSourceForBillNo: any = null;
  from :string = "Closing";
  status: any;
  guestName:any;
  DutySlipMap:any;
  IRN:any;
  hasActiveEInvoice = false;
  hasActiveInvoice = false;
  private irnPollSubscription: Subscription | null = null;
  private readonly irnPollIntervalMs = 60000;
   CityName:any;
  Package:any;
  carBooked:any;
  carSent:any;
  fuelType:any;

  constructor(
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public clossingOneService: ClossingOneService,
    private snackBar: MatSnackBar,
    public newFormService: NewFormService,
    public route: ActivatedRoute,
    public _generalService: GeneralService,
    public currentDutyDetailsService: CurrentDutyDetailsService,
    public dutyTollParkingEntryService: DutyTollParkingEntryService,
    public disputeService: DisputeService,
    public dutyInterstateTaxService: DutyInterstateTaxService,
    public dutyExpenseService: DutyExpenseService,
    public dutyGSTPercentageService: DutyGSTPercentageService,
    public dutyStateService: DutyStateService,
    public dutyStateCustomerService: DutyStateCustomerService,
    public dutyNightService: DutyNightService,
    public additionalKmsDetailsService: AdditionalKmsDetailsService,
    public dutySACService: DutySACService,
    public discountDetails: DiscountDetailsService,
    public router: Router,
    public salesPersonService: SalesPersonService,
    public specialInstructionDetailsService: SpecialInstructionDetailsService,
    public specialinformationService: SpecialinformationService,
    public iternallinformationService: IternallinformationService,
    public lumpsuminformationService: LumpsuminformationService,
    public advanceDetailsClosingService: AdvanceDetailsClosingService,
    public settledRateClosingService: SettledRateClosingService,
    public kamDetailsClosingService: KAMDetailsClosingService,
    public additionalSMSEmailWhatsappService: AdditionalSMSEmailWhatsappService,
    public billToOtherService: BillToOtherService,
    public singleDutySingleBillForLocalServiceService: SingleDutySingleBillForLocalService,
    public packageRateDetailsForClosingService: PackageRateDetailsForClosingService,
    public mopDetailsService: MOPDetailsService,
    public controlPanelDialogeService: ControlPanelDialogeService,
    public _dutySlipImageService: DutySlipImageService,
    public odoMeterAndManualDutySlipImageService: OdoMeterAndManualDutySlipImageService,
    public settleRateService: SettledRateDetailsService,
    private cdr: ChangeDetectorRef,
   
  ) {

  }
  @ViewChild(ReservationDutyslipSearchComponent) searchModal!: ReservationDutyslipSearchComponent;
  @ViewChild('dutySlipForBilling') dutySlipForBillingComponent: DutySlipForBillingComponent;
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  @ViewChild('filter', { static: true }) filter: ElementRef;
  @ViewChild(MatAccordion) accordion!: MatAccordion;
  @ViewChild(MatMenuTrigger)
  contextMenu: MatMenuTrigger;
  contextMenuPosition = { x: '0px', y: '0px' };

  ngOnInit() {
    this.canThisRoleCreateBillOnClosingScreen = this.readRoleFlagFromStorage('canThisRoleCreateBillOnClosingScreen');
    this.canThisRoleViewBillOnClosingScreen = this.readRoleFlagFromStorage('canThisRoleViewBillOnClosingScreen');
    this.canThisRoleDoGoodForBillingOnClosingScreen = this.readRoleFlagFromStorage('canThisRoleDoGoodForBillingOnClosingScreen');
    this.canThisRoleViewDummyInvoice = this.readRoleFlagFromStorage('canThisRoleViewDummyInvoice');
    this.canEditDSAfterGoodForBilling = this.readRoleFlagFromStorage('canEditDSAfterGoodForBilling');
    this.canEditAutoBilling = this.readRoleFlagFromStorage('canEditAutoBilling');
    this.canSendDataToMisOnClosingScreen = this.readRoleFlagFromStorage('canSendDataToMisOnClosingScreen');
    this.canSendMyfLatLonOnClosingScreen = this.readRoleFlagFromStorage('canSendMyfLatLonOnClosingScreen');
    this.canSendMyfClosingDataOnClosingScreen = this.readRoleFlagFromStorage('canSendMyfClosingDataOnClosingScreen');
    this.route.queryParams.subscribe(paramsData => {
      const encryptedAllotmentID = paramsData.allotmentID;
      this.AllotmentID = this._generalService.decrypt(decodeURIComponent(encryptedAllotmentID));
      const encryptedDutySlipID = paramsData.dutySlipID;
      this.DutySlipID = this._generalService.decrypt(decodeURIComponent(encryptedDutySlipID));
      const encryptedReservationID = paramsData.reservationID;
      this.ReservationID = Number(this._generalService.decrypt(decodeURIComponent(encryptedReservationID)));
      this.allotmentStatus = this._generalService.decrypt(decodeURIComponent(paramsData.allotmentStatus));
      this.dutySlipType = this._generalService.decrypt(decodeURIComponent(paramsData.dutySlipType));
      this.paramsReady = true;
      this.startInitialLoadsIfReady();
      
    });
  }

  ngAfterViewInit(): void {
    this.viewReady = true;
    this.startInitialLoadsIfReady();
  }

  private startInitialLoadsIfReady(): void {
    if (!this.viewReady || !this.paramsReady || this.initialLoadsStarted) {
      return;
    }
    this.initialLoadsStarted = true;
    this.checkVerifyDutyBeforeFormOpen();
    this.GetClosingData();
    this.loadMyfLatLonEligibility();
    this.disputeService.disputeData$.subscribe(data => {
      this.disputeAdvanceTable = data ?? [];
    });

    this.GetTotalTollParInStDispute();
    this.loadDataForCard();
    this.BookingDataOnClosing();
    this.GSTDataOnClosing();
    this.CustomerSpecificFieldsloadData();
    this.TollParkingLoadData();
    this.DutyInterStateTaxLoadData();
    this.DisputeLoadData();
    this.dutyExpenseLoadData();
    this.DutyGSTPercentageLoadData();
    this.loadDutyStateData();
    this.loadDutyStateDataCustomer();
    this.loadDutyNightData();
    this.loadDataforAdditionalKMHR();
    this.salesPersonLoadData();
    this.settledRateLoadData();
    this.MOPLoadData();
    this.loadDataForReservationDiscountClosing();
    this.loadDataForImage();
    this.startIrnStatePolling();
  }

  ngOnDestroy(): void {
    this.irnPollSubscription?.unsubscribe();
  }

  private startIrnStatePolling(): void {
    this.irnPollSubscription?.unsubscribe();
    this.irnPollSubscription = interval(this.irnPollIntervalMs).subscribe(() => {
      this.refreshActiveEInvoiceStateQuietly();
    });
  }

  private refreshActiveEInvoiceStateQuietly(): void {
    if (!this.DutySlipID) {
      return;
    }
    this.clossingOneService.refreshActiveEInvoiceState(this.DutySlipID).subscribe(
      (state) => this.applyActiveEInvoiceState(state)
    );
  }

  private applyActiveEInvoiceState(state: { hasActiveEInvoice: boolean; hasActiveInvoice?: boolean; irn?: string | null }): void {
    this.hasActiveEInvoice = state.hasActiveEInvoice === true;
    if (state.hasActiveInvoice !== undefined) {
      this.hasActiveInvoice = state.hasActiveInvoice === true;
    }
    if (state.irn !== undefined) {
      this.IRN = state.irn;
    }
    if (this.advanceTableClosingOne) {
      this.advanceTableClosingOne.hasActiveEInvoice = this.hasActiveEInvoice;
      this.advanceTableClosingOne.hasActiveInvoice = this.hasActiveInvoice;
      if (state.irn !== undefined) {
        this.advanceTableClosingOne.irn = state.irn;
      }
    }
    this.applyEditBlockStatus();
    this.dutySlipForBillingComponent?.applyExternalEInvoiceState(state);
  }

  /** Refresh IRN state from server, then run action only if edits are still allowed. */
  private runIfEditAllowed(action: () => void): void {
    if (!this.DutySlipID) {
      return;
    }
    this.clossingOneService.refreshActiveEInvoiceState(this.DutySlipID).subscribe({
      next: (state) => {
        this.applyActiveEInvoiceState(state);
        if (this.guardEInvoiceEdit()) {
          action();
        }
      },
      error: () => {
        if (this.guardEInvoiceEdit()) {
          action();
        }
      },
    });
  }

  onDataSaved() {
    this.GetClosingData();
    this.BookingDataOnClosing();
    this.DisputeLoadData();
  }

  private applyEditBlockStatus(): void {
    if (this.isEInvoiceBlockingEdits) {
      this.goodForBillingStatusAndCancellationStatus = 'E-Invoice Generated - Changes Not Allow';
      this.verifyDutyStatusAndCacellationStatus = 'E-Invoice Generated - Changes not allow';
    } else if (this.isGoodForBillingBlockingEdits) {
      this.goodForBillingStatusAndCancellationStatus = 'Good for Billing - Changes Not Allow';
      this.verifyDutyStatusAndCacellationStatus = 'Good for Billing - Changes not allow';
    } else {
      this.goodForBillingStatusAndCancellationStatus = 'Changes Allow';
      this.verifyDutyStatusAndCacellationStatus = 'Changes allow';
    }
  }

  GetClosingData() {
    this.clossingOneService.GetClosingData(this.DutySlipID).subscribe(
      data => {
        // Always normalize via ClosingModel so Verify/GFB flags survive refresh (casing + bool coercion).
        this.advanceTableClosingOne = new ClosingModel(data);
        console.log('Closing Data:', this.advanceTableClosingOne);
        this.invoiceID = this.advanceTableClosingOne?.invoiceID;
        this.IRN = this.advanceTableClosingOne?.irn;
        this.hasActiveEInvoice = !!this.advanceTableClosingOne?.hasActiveEInvoice;
        this.hasActiveInvoice = !!this.advanceTableClosingOne?.hasActiveInvoice || Number(this.invoiceID) > 0;
        this.goodForBilling = !!this.advanceTableClosingOne?.closingDutySlipForBillingModel?.goodForBilling;
        this.verifyDuty = !!this.advanceTableClosingOne?.closingDutySlipForBillingModel?.verifyDuty;
        this.DSClosing = this.advanceTableClosingOne?.closingDutySlipForBillingModel?.dsClosing;
        this.canEditDSAfterGoodForBilling = this.readRoleFlagFromStorage('canEditDSAfterGoodForBilling');
        this.canEditAutoBilling = this.readRoleFlagFromStorage('canEditAutoBilling');
        this.applyEditBlockStatus();
        this.loadDataForBillNo();
        this.refreshHasActiveInvoiceCalculation();
        this.loadAppBillingReceiptFlag();
      }
    );
  }

  private loadAppBillingReceiptFlag(): void {
    const dutySlipId = Number(this.DutySlipID);
    if (!dutySlipId) {
      this.hasAppBillingReceipt = false;
      return;
    }
    this.clossingOneService.getAppBillingReceiptByDutySlipId(dutySlipId).subscribe(
      () => {
        this.hasAppBillingReceipt = true;
      },
      () => {
        this.hasAppBillingReceipt = false;
      }
    );
  }

  loadMyfLatLonEligibility() {
    if (!this.DutySlipID) {
      this.isMyfAggregator = false;
      this.isMoveInSync = false;
      this.myfLatLonSent = false;
      this.myfClosingDataSent = false;
      return;
    }
    this.clossingOneService.getMyfLatLonEligibility(this.DutySlipID).subscribe(
      data => {
        this.isMyfAggregator = !!(data && (data.isMyf === true || data.IsMyf === true));
        this.isMoveInSync = !!(data && (data.isMoveInSync === true || data.IsMoveInSync === true));
        this.myfLatLonSent = !!(data && (data.hasMyfLatLonSent === true || data.HasMyfLatLonSent === true));
        this.myfClosingDataSent = !!(data && (data.hasMyfClosingDataSent === true || data.HasMyfClosingDataSent === true));
      },
      () => {
        this.isMyfAggregator = false;
        this.isMoveInSync = false;
        this.myfLatLonSent = false;
        this.myfClosingDataSent = false;
      }
    );
  }

  sendDataToMis() {
    if (!this.DutySlipID || this.sendingVendorClosingData || !this.canSendDataToMisOnClosingScreen) {
      return;
    }
    this.sendingVendorClosingData = true;
    this.clossingOneService.sendVendorClosingData(this.DutySlipID).subscribe(
      data => {
        this.sendingVendorClosingData = false;
        const message = (data && (data.message || data.Message)) || 'Send Data to MIS started.';
        this.showNotification('snackbar-success', message, 'bottom', 'center');
      },
      (error: HttpErrorResponse) => {
        this.sendingVendorClosingData = false;
        const message = this.myfHttpErrorMessage(error, 'Send Data to MIS failed.');
        this.showNotification('snackbar-danger', message, 'bottom', 'center');
      }
    );
  }

  sendMyfLatLon() {
    if (!this.DutySlipID || this.sendingMyfLatLon || !this.canSendMyfLatLonOnClosingScreen) {
      return;
    }
    if (this.myfLatLonSent) {
      Swal.fire('', 'Data Already Sent.', 'info');
      return;
    }
    this.sendingMyfLatLon = true;
    this.clossingOneService.hasMyfLatLonSent(this.DutySlipID).subscribe(
      (check) => {
        const sent = !!(check && (check.hasMyfLatLonSent === true || check.HasMyfLatLonSent === true));
        this.myfLatLonSent = sent || this.myfLatLonSent;
        if (this.myfLatLonSent) {
          this.sendingMyfLatLon = false;
          Swal.fire('', 'Data Already Sent.', 'info');
          return;
        }
        this.postMyfLatLon();
      },
      () => this.postMyfLatLon()
    );
  }

  private postMyfLatLon() {
    this.clossingOneService.sendMyfLatLon(this.DutySlipID).subscribe(
      data => {
        this.sendingMyfLatLon = false;
        this.myfLatLonSent = true;
        const message = (data && (data.message || data.Message)) || 'success';
        if (String(message).toLowerCase().indexOf('already sent') >= 0) {
          Swal.fire('', 'Data Already Sent.', 'info');
          return;
        }
        this.showNotification('snackbar-success', message, 'bottom', 'center');
      },
      (error: HttpErrorResponse) => {
        this.sendingMyfLatLon = false;
        const message = this.myfHttpErrorMessage(error, 'MYF lat lon could not be sent.');
        if (String(message).toLowerCase().indexOf('already sent') >= 0) {
          this.myfLatLonSent = true;
          Swal.fire('', 'Data Already Sent.', 'info');
          return;
        }
        this.showNotification('snackbar-danger', message, 'bottom', 'center');
      }
    );
  }

  sendMyfClosingData() {
    if (!this.DutySlipID || this.sendingMyfClosingData || !this.canSendMyfClosingDataOnClosingScreen) {
      return;
    }
    if (this.myfClosingDataSent) {
      Swal.fire('', 'Data Already Sent.', 'info');
      return;
    }
    this.sendingMyfClosingData = true;
    this.clossingOneService.hasMyfClosingDataSent(this.DutySlipID).subscribe(
      (closingCheck) => {
        const closingSent = !!(closingCheck && (closingCheck.hasMyfClosingDataSent === true || closingCheck.HasMyfClosingDataSent === true));
        this.myfClosingDataSent = closingSent || this.myfClosingDataSent;
        if (this.myfClosingDataSent) {
          this.sendingMyfClosingData = false;
          Swal.fire('', 'Data Already Sent.', 'info');
          return;
        }
        this.clossingOneService.hasMyfLatLonSent(this.DutySlipID).subscribe(
          (check) => {
            const sent = !!(check && (check.hasMyfLatLonSent === true || check.HasMyfLatLonSent === true));
            this.myfLatLonSent = sent || this.myfLatLonSent;
            if (!this.myfLatLonSent) {
              this.sendingMyfClosingData = false;
              Swal.fire('', 'Please send latitude and longitude data first.', 'warning');
              return;
            }
            this.postMyfClosed();
          },
          () => {
            if (!this.myfLatLonSent) {
              this.sendingMyfClosingData = false;
              Swal.fire('', 'Please send latitude and longitude data first.', 'warning');
              return;
            }
            this.postMyfClosed();
          }
        );
      },
      () => {
        this.clossingOneService.hasMyfLatLonSent(this.DutySlipID).subscribe(
          (check) => {
            const sent = !!(check && (check.hasMyfLatLonSent === true || check.HasMyfLatLonSent === true));
            this.myfLatLonSent = sent || this.myfLatLonSent;
            if (!this.myfLatLonSent) {
              this.sendingMyfClosingData = false;
              Swal.fire('', 'Please send latitude and longitude data first.', 'warning');
              return;
            }
            this.postMyfClosed();
          },
          () => {
            if (!this.myfLatLonSent) {
              this.sendingMyfClosingData = false;
              Swal.fire('', 'Please send latitude and longitude data first.', 'warning');
              return;
            }
            this.postMyfClosed();
          }
        );
      }
    );
  }

  private postMyfClosed() {
    this.clossingOneService.sendMyfClosed(this.DutySlipID).subscribe(
      data => {
        this.sendingMyfClosingData = false;
        this.myfClosingDataSent = true;
        const message = (data && (data.message || data.Message)) || 'MYF closing data sent.';
        if (String(message).toLowerCase().indexOf('already sent') >= 0) {
          Swal.fire('', 'Data Already Sent.', 'info');
          return;
        }
        this.showNotification('snackbar-success', message, 'bottom', 'center');
        this.openMyfClosingKmCompare(data);
      },
      (error: HttpErrorResponse) => {
        this.sendingMyfClosingData = false;
        const message = this.myfHttpErrorMessage(error, 'MYF closing data could not be sent.');
        if (String(message).toLowerCase().indexOf('already sent') >= 0) {
          this.myfClosingDataSent = true;
          Swal.fire('', 'Data Already Sent.', 'info');
        } else if (message && message.toLowerCase().indexOf('latitude') >= 0) {
          Swal.fire('', message, 'warning');
        } else {
          this.showNotification('snackbar-danger', message, 'bottom', 'center');
        }
      }
    );
  }

  private openMyfClosingKmCompare(data: any) {
    const compare = compareFromApi(data);
    if (!compare) {
      return;
    }
    const dialogRef = this.dialog.open(CloseDutyCompareDialogComponent, {
      data: {
        ...compare,
        showAccept: true,
        dutySlipId: this.DutySlipID
      },
      width: '960px',
      disableClose: true
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (!result || !result.accepted) {
        return;
      }
      const myf = data && (data.myf || data.Myf);
      this.clossingOneService.applyMyfClosingKm(this.DutySlipID, myf).subscribe(
        () => {
          this.applyMyfKmFromClosingResponse(data);
          this.BookingDataOnClosing();
          this.showNotification('snackbar-success', 'MYF closing KM applied.', 'bottom', 'center');
        },
        (error: HttpErrorResponse) => {
          const message = this.myfHttpErrorMessage(error, 'MYF closing KM could not be applied.');
          this.showNotification('snackbar-danger', message, 'bottom', 'center');
        }
      );
    });
  }

  private myfHttpErrorMessage(error: HttpErrorResponse, fallback: string): string {
    const body = error && error.error;
    if (body) {
      if (typeof body === 'string') {
        const trimmed = body.trim();
        if (trimmed) {
          return trimmed.length > 300 ? trimmed.substring(0, 300) : trimmed;
        }
      } else if (body.message || body.Message) {
        return body.message || body.Message;
      } else if (body.title || body.Title) {
        return body.title || body.Title;
      }
    }
    if (error && error.status) {
      const statusText = (error.statusText || '').trim();
      return statusText
        ? `HTTP ${error.status}: ${statusText}`
        : `HTTP ${error.status}`;
    }
    return fallback;
  }

  private applyMyfKmFromClosingResponse(data: any) {
    const myf = data && (data.myf || data.Myf);
    if (!myf || !this.closingDataAdvanceTable?.closingDutySlipForBillingModel) {
      return;
    }
    const toKm = (raw: any): number => {
      const cleaned = String(raw ?? '').replace(/,/g, '').trim();
      const n = Number(cleaned);
      if (!isFinite(n) || n < 0) {
        return 0;
      }
      return Math.round(n >= 100 ? n / 1000 : n);
    };
    const garagePickup = toKm(myf.garagePickup ?? myf.GaragePickup);
    const pickupDrop = toKm(myf.pickupDrop ?? myf.PickupDrop);
    const dropGarage = toKm(myf.dropGarage ?? myf.DropGarage);
    const billing = this.closingDataAdvanceTable.closingDutySlipForBillingModel;
    const locationOut = Number(billing.locationOutKMForBilling || billing.LocationOutKMForBilling || 0) || 0;
    const pickUp = locationOut + garagePickup;
    const dropOff = pickUp + pickupDrop;
    const locationIn = dropOff + dropGarage;
    billing.locationOutKMForBilling = locationOut;
    billing.pickUpKMForBilling = pickUp;
    billing.dropOffKMForBilling = dropOff;
    billing.locationInKMForBilling = locationIn;
    if (this.closingDataAdvanceTable.closingDutySlipByAppModel) {
      const app = this.closingDataAdvanceTable.closingDutySlipByAppModel;
      app.locationToPickupTripKm = garagePickup;
      app.pickupToDropOffTripKm = pickupDrop;
      app.dropOffToLocationInTripKm = dropGarage;
    }
    if (this.closingDataAdvanceTable.closingDutySlipByGPSModel) {
      const gps = this.closingDataAdvanceTable.closingDutySlipByGPSModel;
      gps.locationOutKMByGPS = locationOut;
      gps.pickUpKMByGPS = pickUp;
      gps.dropOffKMByGPS = dropOff;
      gps.locationInKMByGPS = locationIn;
    }
  }

  canSendClosingToTraveller(): boolean {
    return !!this.DutySlipID && this.getDutyStateBillingFlags().verifyDuty && !this.sendingTravellerClosingEmail;
  }

  sendClosingToTraveller(): void {
    if (!this.canSendClosingToTraveller()) {
      return;
    }
    this.sendingTravellerClosingEmail = true;
    this.clossingOneService.getTravellerClosingEmail(this.DutySlipID).subscribe(
      (data) => {
        this.sendingTravellerClosingEmail = false;
        if (data?.alreadySent || data?.AlreadySent) {
          this.showNotification('snackbar-warning', 'DS already sent', 'bottom', 'center');
          return;
        }
        const popupMessage = data?.message || data?.Message || '';
        if (popupMessage && popupMessage !== 'Running details are missing. DS cannot be sent.') {
          this.showNotification('snackbar-warning', popupMessage, 'bottom', 'center');
          return;
        }
        const dialogRef = this.dialog.open(SendClosingToTravellerDialogComponent, {
          width: '420px',
          data: {
            travellerEmail: data?.travellerEmail || data?.TravellerEmail || '',
            groupEmails: data?.groupEmails || data?.GroupEmails || [],
            hasRunningDetails: data?.hasRunningDetails ?? data?.HasRunningDetails ?? false,
            message: popupMessage
          }
        });
        dialogRef.afterClosed().subscribe((result) => {
          if (!result?.travellerEmail) {
            return;
          }
          this.sendingTravellerClosingEmail = true;
          this.clossingOneService.sendTravellerClosingEmail(this.DutySlipID, result.travellerEmail).subscribe(
            (response) => {
              this.sendingTravellerClosingEmail = false;
              const message = (response && (response.message || response.Message)) || 'Duty slip email sent successfully.';
              this.showNotification('snackbar-success', message, 'bottom', 'center');
            },
            (error: HttpErrorResponse | string) => {
              this.sendingTravellerClosingEmail = false;
              let message = 'Duty slip email could not be sent.';
              if (typeof error === 'string' && error.trim()) {
                message = error.trim();
              } else if (error && typeof error === 'object') {
                const body = (error as HttpErrorResponse).error;
                if (typeof body === 'string' && body.trim()) {
                  message = body.trim();
                } else if (body && (body.message || body.Message)) {
                  message = body.message || body.Message;
                }
              }
              this.showNotification('snackbar-danger', message, 'bottom', 'center');
            }
          );
        });
      },
      (error: HttpErrorResponse | string) => {
        this.sendingTravellerClosingEmail = false;
        let message = 'Traveller email details could not be loaded.';
        if (typeof error === 'string' && error.trim()) {
          message = error.trim();
        } else if (error && typeof error === 'object') {
          const body = (error as HttpErrorResponse).error;
          if (typeof body === 'string' && body.trim()) {
            message = body.trim();
          } else if (body && (body.message || body.Message)) {
            message = body.message || body.Message;
          }
        }
        this.showNotification('snackbar-danger', message, 'bottom', 'center');
      }
    );
  }

  sendDutySlipOnEmail() {
    if (!this.DutySlipID || this.sendingDutySlipEmail) {
      return;
    }
    this.sendingDutySlipEmail = true;
    this.clossingOneService.sendDutySlipOnEmail(this.DutySlipID).subscribe(
      data => {
        this.sendingDutySlipEmail = false;
        const message = (data && (data.message || data.Message)) || 'Duty slip email sent successfully.';
        this.showNotification('snackbar-success', message, 'bottom', 'center');
      },
      (error: HttpErrorResponse | string) => {
        this.sendingDutySlipEmail = false;
        let message = 'Duty slip email could not be sent.';
        if (typeof error === 'string' && error.trim()) {
          message = error.trim();
        } else if (error && typeof error === 'object') {
          const body = (error as HttpErrorResponse).error;
          if (typeof body === 'string' && body.trim()) {
            message = body.trim();
          } else if (body && (body.message || body.Message)) {
            message = body.message || body.Message;
          } else if ((error as HttpErrorResponse).status === 404) {
            message = 'Duty slip email API was not found. Rebuild and restart the API.';
          }
        }
        this.showNotification('snackbar-danger', message, 'bottom', 'center');
      }
    );
  }

  public BookingDataOnClosing() {
    this.clossingOneService.getClosingData(this.AllotmentID).subscribe
      (
        data => {
          // Defer binding updates so *ngIf="closingDataAdvanceTable" does not trip NG0100
          // (ExpressionChangedAfterItHasBeenCheckedError) during the same CD pass.
          Promise.resolve().then(() => {
            this.closingDataAdvanceTable = data;
            console.log('Closing Data:', this.closingDataAdvanceTable);
            this.allotmentID = this.closingDataAdvanceTable?.allotmentID;
            this.dutySlipID = this.closingDataAdvanceTable?.dutySlipID;
            this.ReservationID = this.closingDataAdvanceTable?.reservationID;
            this.CustomerID = this.closingDataAdvanceTable?.customerID;
            this.PackageID = this.closingDataAdvanceTable?.packageID;
            this.PackageTypeID = this.closingDataAdvanceTable?.packageTypeID;
            this.CustomerContractID = this.closingDataAdvanceTable?.customerContractID;
            this.PackageType = this.closingDataAdvanceTable?.packageType;
            this.DutySlipForBillingID = this.closingDataAdvanceTable?.dutySlipForBillingID;
            this.RegistrationNumber = this.closingDataAdvanceTable?.registrationNumber;
            this.InventoryID = this.closingDataAdvanceTable?.inventoryID;
            this.DropOffDate = this.closingDataAdvanceTable?.dropOffDate;
            this.PickupDate = this.closingDataAdvanceTable?.pickupDate;
            this.closureStatus = this.closingDataAdvanceTable?.closureStatus;
            this.PickupTime = this.closingDataAdvanceTable?.pickupTime;
            this.DropOffTime = this.closingDataAdvanceTable?.dropOffTime;
            this.LocationOutDate = this.closingDataAdvanceTable?.locationOutDate;
            this.LocationOutTime = this.closingDataAdvanceTable?.locationOutTime;
            this.PickupAddress = this.closingDataAdvanceTable?.pickupAddress;
            this.DropOffAddress = this.closingDataAdvanceTable?.dropOffAddress;
            this.LocationOutAddress = this.closingDataAdvanceTable?.locationOutAddress;
            this.CustomerName = this.closingDataAdvanceTable?.customerName || '';
            this.TallyCustomerID = this.closingDataAdvanceTable?.tallyCustomerID || 0;
            this.PickupCityID = this.closingDataAdvanceTable?.pickupCityID;
            this.VehicleCategoryID = this.closingDataAdvanceTable?.vehicleCategoryID;
            this.VehicleID = this.closingDataAdvanceTable?.vehicleID;
            this.guestName = this.closingDataAdvanceTable?.guestName;
            this.DutySlipMap= this.closingDataAdvanceTable?.dutySlipMap;
            if (!this.allotmentStatus && this.closingDataAdvanceTable?.allotmentID) {
              this.allotmentStatus = 'Alloted';
            }
            this.CityName = this.closingDataAdvanceTable?.city;
            this.Package = this.closingDataAdvanceTable?.package;
            this.carBooked=this.closingDataAdvanceTable?.vehicle;
            this.carSent=this.closingDataAdvanceTable?.carSent;
            this.fuelType=this.closingDataAdvanceTable?.fuelType;
           
            this.advanceDetailsLoadData();
            this.kamCardLoadData();
            // this.loadDataforAdditionalKMHR();
            this.DutySACLoadData();
            this.salesPersonLoadData();
            this.GetBillFromTo();
            this.cdr.detectChanges();
          });
        },
        (error: HttpErrorResponse) => { this.closingDataAdvanceTable = null; }
      );
  }

  public GetBillFromTo() {
    this.clossingOneService.GetBillFromTo(this.CustomerContractID, this.PackageID,this.PackageType).subscribe
      (
        data => {
          this.billFromTo = data.billFromTo || null;
         
        },
        (error: HttpErrorResponse) => { 
          this.billFromTo = null;
          
        }
      );
  }
   public GSTDataOnClosing() {
    this.clossingOneService.getClosingGSTData(this.ReservationID).subscribe
      (
        data => {
          this.GstData = data || null;
          console.log('GST Data:', this.GstData);
          this.GstNumber = this.GstData?.gstNumber || '';
          this.StateName = this.GstData?.stateName || '';
        },
        (error: HttpErrorResponse) => { 
          this.GstData = null;
          this.GstNumber = '';
          this.StateName = '';
        }
      );
  }

  //---------- Start Toll Parking ----------
  openDutyTollParkingEntry() {
    this.runIfEditAllowed(() => {
    const dialogRef = this.dialog.open(DutyTollParking,
      {
        data:
        {
          action: 'add',
          dutySlipID: this.DutySlipID,
          goodForBillingStatusAndCancellationStatus: this.goodForBillingStatusAndCancellationStatus,
          verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus
        }
      });
    dialogRef.afterClosed().subscribe((res: any) => {
      this.TollParkingLoadData();
      this.recalculateBillQuietly();
    });
    });
  }

  public TollParkingLoadData() {
    this.dutyTollParkingEntryService.GetTollParkingInfo(this.DutySlipID).subscribe
      (
        (data: DutyTollParkingEntry[]) => {
          if (data != null) {
            this.showHideTollParkingCard = true;
          }
          this.tollParkingAdvanceTable = data;
          this.refreshClosingSectionViewDialogContext();
        },
        (error: HttpErrorResponse) => { this.tollParkingAdvanceTable = null; }
      );
  }
  //---------- End Toll Parking ----------

  //---------- Start Dispute ----------
  openDisputes() {
    this.runIfEditAllowed(() => {
    const dialogRef = this.dialog.open(FormDialogDisputeComponent,
      {
        data:
        {
          action: 'add',
          dutySlipID: this.DutySlipID,
          verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus
        }
      });
    dialogRef.afterClosed().subscribe((res: any) => {
      if (res === true) {
        this.DisputeLoadData();
        window.location.reload();
      }
    });
    });
  }

  public DisputeLoadData() {
    this.disputeService.getDisputeInfo(this.DutySlipID).subscribe
      (
        (data: Dispute[]) => {
          if (data != null) {
            this.showHideDispute = true;
          }
          this.disputeAdvanceTable = data ?? [];
          this.refreshClosingSectionViewDialogContext();
        },
        (error: HttpErrorResponse) => { this.disputeAdvanceTable = []; }
      );
  }

  disputeHistoryDetails() {
    this.dialog.open(DisputeHistoryComponent, {
      width: '500px',
      data: {
        dutySlipID: this.DutySlipID
      }
    });
  }
  //---------- End Dispute ----------

  //---------- Start Interstate Tax ----------
  dutyInterstateTax() {
    this.runIfEditAllowed(() => {
    const dialogRef = this.dialog.open(DITFormDialogComponent,
      {
        data:
        {
          action: 'add',
          dutySlipID: this.DutySlipID,
          reservationID: this.ReservationID,
          registrationNumber: this.RegistrationNumber,
          pickupDate: this.PickupDate,
          dropOffDate: this.DropOffDate,
          goodForBillingStatusAndCancellationStatus: this.goodForBillingStatusAndCancellationStatus,
          verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus
        }
      });
    dialogRef.afterClosed().subscribe((res: any) => {
      this.DutyInterStateTaxLoadData();
      this.recalculateBillQuietly();
    });
    });
  }

  public DutyInterStateTaxLoadData() {
    this.dutyInterstateTaxService.getDutyInterstateTaxEntryDetails(this.DutySlipID).subscribe
      (
        data => {
          if (data != null) {
            this.showHideaddDIT = true;
          }
          this.advanceTableDIT = data;
          this.refreshClosingSectionViewDialogContext();
        },
        (error: HttpErrorResponse) => { this.advanceTableDIT = null; }
      );
  }
  //---------- End Interstate Tax ----------

  //---------- Start Duty Expense ----------
  openDutyExpense() {
    this.runIfEditAllowed(() => {
    const dialogRef = this.dialog.open(DutyExpenseFormDialogComponent,
      {
        data:
        {
          dutySlipID: this.DutySlipID,
          record: this.advanceTableDE,
          verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus
        }
      });
    dialogRef.afterClosed().subscribe((res: any) => {
      this.dutyExpenseLoadData();
      this.recalculateBillQuietly();
    });
    });
  }

  public dutyExpenseLoadData() {
    this.dutyExpenseService.getTableDataClosing(this.DutySlipID, this.SearchActivationStatus, this.PageNumber).subscribe
      (
        data => {
          if (data != null) {
            this.showDutyExpense = true;
          }
          this.advanceTableDE = data;
          this.refreshClosingSectionViewDialogContext();
        },
        (error: HttpErrorResponse) => { this.advanceTableDE = null; }
      );
  }
  //---------- End Duty Expense ----------

  //---------- Start Duty GST Percentage ----------
  openDutyGSTPercentage() {
    this.runIfEditAllowed(() => {
    const dialogRef = this.dialog.open(DutyGSTPercentageFormDialogComponent,
      {
        data:
        {
          dutySlipID: this.DutySlipID,
          record: this.advanceTableDGP,
          verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus
        }
      });
    dialogRef.afterClosed().subscribe((saved: boolean) => {
      if (saved !== true) {
        return;
      }
      this.DutyGSTPercentageLoadData();
      this.recalculateBillQuietly();
    });
    });
  }
  DutyGSTPercentageLoadData() {
    this.dutyGSTPercentageService.getTableDataClosing(this.DutySlipID).subscribe
      (
        data => {
          if (data !== null) {
            this.showDGP = true;
          }
          this.advanceTableDGP = data;
          this.refreshClosingSectionViewDialogContext();
        },
        (error: HttpErrorResponse) => { this.advanceTableDGP = null; }
      );
  }
  //---------- End Duty GST Percentage ----------

  //---------- Start Duty State ----------
  getDutyStateBillingFlags(): { verifyDuty: boolean; goodForBilling: boolean } {
    const billing = this.advanceTableClosingOne?.closingDutySlipForBillingModel;
    return {
      verifyDuty: !!(this.verifyDuty ?? billing?.verifyDuty),
      goodForBilling: !!(this.goodForBilling ?? billing?.goodForBilling)
    };
  }

  get activeDutyNightNumberOnNights(): number | null {
    if (!this.advanceTableDutyNight) {
      return null;
    }
    const records = Array.isArray(this.advanceTableDutyNight)
      ? this.advanceTableDutyNight
      : [this.advanceTableDutyNight];
    const active = records.find((record) => isDutyNightRecordActive(record));
    return active?.numberOnNights ?? null;
  }

  get dutyNightEntryBlockedMessage(): string | null {
    const { verifyDuty, goodForBilling } = this.getDutyStateBillingFlags();
    return getDutyNightEntryBlockedMessage(verifyDuty, goodForBilling);
  }

  get isDutyNightEntryBlocked(): boolean {
    return this.dutyNightEntryBlockedMessage != null;
  }

  private guardDutyNightEntry(): boolean {
    const message = this.dutyNightEntryBlockedMessage;
    if (!message) {
      return true;
    }
    showDutyNightEntryBlockedDialog(message);
    return false;
  }

  getActiveDutyNightOverrideCount(): number | null {
    const nights = this.activeDutyNightNumberOnNights;
    return isNightCountProvided(nights) ? toNightCount(nights) : null;
  }

  private guardDutyStateEdit(): boolean {
    if (this.hasGeneratedInvoice()) {
      this.showNotification(
        'snackbar-warning',
        'Cannot change Eco Duty State after invoice has been issued for this duty.',
        'bottom',
        'center'
      );
      return false;
    }
    return this.guardEInvoiceEdit();
  }

  openDutyState() {
    this.runIfEditAllowed(() => {
    if (!this.guardDutyStateEdit()) {
      return;
    }
    const { verifyDuty, goodForBilling } = this.getDutyStateBillingFlags();
    const invoiceGenerated = this.hasGeneratedInvoice();
    this.dutyStateService.getTableDataClosing(this.DutySlipID).subscribe(
      (data) => {
        if (data !== null) {
          this.showHideDutyState = true;
        }
        this.advanceTableDutyState = this.dutyStateService.sortDutyStateRecordsNewestFirst(data);
        const latest = this.dutyStateService.getLatestDutyStateRecord(data);
        const dialogRef = this.dialog.open(DutyStateFormDialogComponent,
          {
            data:
            {
              dutySlipID: this.DutySlipID,
              record: this.advanceTableDutyState,
              advanceTable: latest,
              action: latest?.dutyStateID ? 'edit' : 'add',
              verifyDuty,
              goodForBilling,
              invoiceGenerated,
              verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus,
            }
          });
        dialogRef.afterClosed().subscribe((res: any) => {
          if (res?.resetBillingVerification) {
            this.resetBillingVerificationAfterEcoStateChange();
          } else {
            this.loadDutyStateData();
          }
        });
      },
      () => {
        const dialogRef = this.dialog.open(DutyStateFormDialogComponent,
          {
            data:
            {
              dutySlipID: this.DutySlipID,
              record: null,
              advanceTable: null,
              action: 'add',
              verifyDuty,
              goodForBilling,
              verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus,
            }
          });
        dialogRef.afterClosed().subscribe((res: any) => {
          if (res?.resetBillingVerification) {
            this.resetBillingVerificationAfterEcoStateChange();
          } else {
            this.loadDutyStateData();
          }
        });
      }
    );
    });
  }

  resetBillingVerificationAfterEcoStateChange(): void {
    this.dutySlipForBillingComponent?.resetVerificationForEcoStateChange();
    this.verifyDuty = false;
    this.goodForBilling = false;
    if (this.advanceTableClosingOne?.closingDutySlipForBillingModel) {
      this.advanceTableClosingOne.closingDutySlipForBillingModel.verifyDuty = false;
      this.advanceTableClosingOne.closingDutySlipForBillingModel.goodForBilling = false;
    }
    this.loadDutyStateData();
    this.GSTDataOnClosing();
  }

  loadDutyStateData() {
    this.dutyStateService.getTableDataClosing(this.DutySlipID).subscribe
      (
        data => {
          if (data !== null) {
            this.showHideDutyState = true;
          }
          this.advanceTableDutyState = this.dutyStateService.sortDutyStateRecordsNewestFirst(data);
          this.refreshClosingSectionViewDialogContext();
        },
        (error: HttpErrorResponse) => { this.advanceTableDutyState = null; }
      );
  }
  //---------- End Duty State ----------

  //======= Duty State Customer=======//
  openDutyStateCustomer() {
    this.runIfEditAllowed(() => {
    const dialogRef = this.dialog.open(DutyStateCustomerFormDialogComponent,
      {
        data:
        {
          dutySlipID: this.DutySlipID,
          record: this.advanceTableDutyStateCustomer,
          verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus,
          CustomerID: this.CustomerID
        }
      });
    dialogRef.afterClosed().subscribe((res: any) => {
      this.loadDutyStateDataCustomer();
      window.location.reload();
    });
    });
  }

  loadDutyStateDataCustomer() {
    this.dutyStateCustomerService.getTableDataCustomerClosing(this.DutySlipID).subscribe
      (
        data => {
          if (data !== null) {
            this.showHideDutyStateCustomer = true;
          }
          this.advanceTableDutyStateCustomer = data;
          this.refreshClosingSectionViewDialogContext();
        },
        (error: HttpErrorResponse) => { this.advanceTableDutyStateCustomer = null; }
      );
  }

  ///end Duty State Customer=======//

  //======= Duty Night=======//
  openDutyNight() {
    if (!this.guardDutyNightEntry()) {
      return;
    }
    if (this.isDutyNightEditBlocked) {
      this.showDutyNightEditBlockedMessage();
      return;
    }
    const dialogRef = this.dialog.open(DutyNightFormDialogComponent, {
      data: {
        dutySlipID: this.DutySlipID,
        advanceTable: new DutyNight({}),
        action: 'add',
        verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus,
        isDutyNightEditBlocked: this.isDutyNightEditBlocked,
      },
    });
    dialogRef.afterClosed().subscribe((result) => {
      if (result === true) {
        this.loadDutyNightData(() => {
          this.recalculateBillQuietly();
        });
      }
    });
  }

  private showDutyNightEditBlockedMessage(): void {
    const { verifyDuty, goodForBilling } = this.getDutyStateBillingFlags();
    let message = 'Duty Night changes are not allowed.';
    if (this.isEInvoiceBlockingEdits) {
      message = 'E-Invoice (IRN) is already generated and active. Duty Night changes are not allowed.';
    } else if (goodForBilling) {
      message = 'Duty is marked Good for Billing. Duty Night changes are not allowed.';
    } else if (verifyDuty) {
      message = 'Duty is verified. Duty Night changes are not allowed.';
    }
    this.showNotification('snackbar-warning', message, 'bottom', 'center');
  }

  loadDutyNightData(afterLoad?: () => void): void {
    if (!this.DutySlipID) {
      this.advanceTableDutyNight = [];
      this.showHideDutyNight = false;
      this.refreshClosingSectionViewDialogContext();
      this.cdr.detectChanges();
      afterLoad?.();
      return;
    }
    this.dutyNightService.getTableDataDutyNightClosing(this.DutySlipID).subscribe(
      (data) => {
        const records = normalizeDutyNightRecords(data);
        this.showHideDutyNight = records.length > 0;
        this.advanceTableDutyNight = records;
        this.refreshClosingSectionViewDialogContext();
        this.cdr.detectChanges();
        afterLoad?.();
      },
      () => {
        this.advanceTableDutyNight = [];
        this.showHideDutyNight = false;
        this.refreshClosingSectionViewDialogContext();
        this.cdr.detectChanges();
        afterLoad?.();
      }
    );
  }

  onDutyNightSectionChanged(): void {
    this.loadDutyNightData(() => {
      this.recalculateBillQuietly();
    });
  }

  ///end Duty Night=======//

  //---------- Start Add Discount ----------
  addDiscount() {
    this.runIfEditAllowed(() => {
    const dialogRef = this.dialog.open(DiscountDetailsDialogComponent,
      {
        data:
        {
          // advanceTable: this.advanceTable,
          // action: 'add'
          allotmentID: this.AllotmentID,
          verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus
        }
      });
    dialogRef.afterClosed().subscribe((saved: boolean) => {
      if (saved !== true) {
        return;
      }
      this.loadDataForReservationDiscountClosing();
      this.recalculateBillQuietly();
    });
    });
  }

  public loadDataForReservationDiscountClosing() {
    const allotmentID = this.AllotmentID;
    this.discountDetails.getTableDataforReservationDiscountClosing(allotmentID).subscribe
      (
        (data: DiscountDetails) => {
          if (data !== null) {
            this.showHideaddDiscount = true;
          }
          this.advanceTableDD = data;
          this.refreshClosingSectionViewDialogContext();
        },
        (error: HttpErrorResponse) => { this.advanceTableDD = null; }
      );
  }
  //---------- End Add Discount ----------

  //---------- Start Additional KM & HRs ----------
  openAdditional() {
    this.runIfEditAllowed(() => {
    const dialogRef = this.dialog.open(AdditionalDialogComponent,
      {
        data:
        {
          dutySlipID: this.DutySlipID,
          //action: 'edit',
          record: this.advanceTableAD,
          verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus
        }
      });
    dialogRef.afterClosed().subscribe((res: any) => {
      if (res === true) {
        this.loadDataforAdditionalKMHR();
        this.recalculateBillQuietly();
      }
    });
    });
  }

  public loadDataforAdditionalKMHR() {
    this.showAdditionalKms = false;
    this.additionalKmsDetailsService.getAdditionalKmsDetails(this.DutySlipID).subscribe(
      data => {
        if (data !== null && data.length > 0) {
          this.advanceTableAD = data;
          this.showAdditionalKms = this.advanceTableAD[0].additionalKMs !== 0;
        }
        this.refreshClosingSectionViewDialogContext();
      },
      (error: HttpErrorResponse) => {
        this.advanceTableAD = null;
        this.showAdditionalKms = false;
        this.refreshClosingSectionViewDialogContext();
      }
    );
  }

  //---------- Start Duty SAC ----------
  openDutySAC() {
    this.runIfEditAllowed(() => {
    const dialogRef = this.dialog.open(DutySACFormDialogComponent,
      {
        data:
        {
          dutySlipID: this.DutySlipID,
          record: this.advanceTableSAC,
          verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus
        }
      });
    dialogRef.afterClosed().subscribe((res: any) => {
      this.DutySACLoadData();
      window.location.reload();
    });
    });
  }

  //======= Duty SAC =======//

  DutySACLoadData() {
    this.dutySACService.getTableData(this.DutySlipID).subscribe
      (
        data => {
          if (data !== null) {
            this.showSAC = true;
          }
          this.advanceTableSAC = data;
          this.refreshClosingSectionViewDialogContext();
        },
        (error: HttpErrorResponse) => { this.advanceTableSAC = null; }
      );
  }
  //---------- End Duty SAC ----------
  //---------- Billing History ----------
  openBillingHistory() {
    const dialogRef = this.dialog.open(BillingHistoryComponent,
      {
        height: '65%',
        width: '50%',
        data:
        {
          dutySlipID: this.DutySlipID
        }
      });
  }
  //-------------LTR Details---------------

  public LoadLTR() {
    this.runIfEditAllowed(() => {
    this.clossingOneService.PackageTypeForLTR(this.PackageTypeID).subscribe
      (
        (data: any) => {
          var packageTypeID = data.packageTypeID;
          var packageType = data.packageType;
          if (packageType === 'Long Term Rental') {
            if (packageType === 'Long Term Rental') {
              let baseUrl = this._generalService.FormURL;
              const url = this.router.serializeUrl(
                this.router.createUrlTree(['/dutySlipLTRStatement'], {
                  queryParams: {
                    dutySlipID: this.DutySlipID,
                    reservationID: this.ReservationID,
                    customerID: this.CustomerID,
                    pickupDate: this.PickupDate,
                    packageID: this.PackageID
                  }
                })
              );

              window.open(baseUrl + url, '_blank'); // Open URL in a new tab
            }
          }
          else {
            Swal.fire({
              title:
                'This page open only for Long Term Rental.',
              icon: 'warning',
            }).then((result) => {
              if (result.value) {

              }
            });
          }
        },
        (error: HttpErrorResponse) => { this.dataSource = null; }
      );
    });
  }
  //-------------View Bill-------------------------

  // ViewBill(templateAddress) {
  //   let baseUrl = this._generalService.FormURL;

  //   // Use templateAddress directly as the route
  //   const url = this.router.serializeUrl(
  //     this.router.createUrlTree([`/${templateAddress}`], {
  //       queryParams: {
  //         invoiceID: this.invoiceID
  //       }
  //     })
  //   );

  //   window.open(baseUrl + url, '_blank');
  // }


  
     ViewBill(item)
    {
      const route = resolveViewBillRoute(item.templateAddress, item.invoiceType);
      const url = this.router.serializeUrl(this.router.createUrlTree([`/${route}`], {
        queryParams: {
          invoiceID: this.invoiceID,
        }
      }));
      window.open(this._generalService.buildAppWindowUrl(url), '_blank');
    }
  

  //  ViewBill(invoiceType)
  // {
  //   
  //   let baseUrl = this._generalService.FormURL;
  //   if(invoiceType === 'InvoiceMultyDuty')
  //   {
  //     const url = this.router.serializeUrl(this.router.createUrlTree(['/invoiceMutiDuties'], { queryParams: {
  //     invoiceID:this.invoiceID,
  //     dutySlipID:this.DutySlipID,
  //      reservationID:this.ReservationID,
  //      vehicleName:this.closingDataAdvanceTable.vehicle
  //   } }));
  //   window.open(baseUrl + url, '_blank');

  //   }
  //   else if(invoiceType === 'InvoiceSingleDuty')
  //  {
  //    const url = this.router.serializeUrl(this.router.createUrlTree(['/SingleDutySingleBillForLocal'], { queryParams: {
  //      invoiceID:this.invoiceID,
  //     dutySlipID:this.DutySlipID,
  //      reservationID:this.ReservationID,
  //      vehicleName:this.closingDataAdvanceTable.vehicle
  //     } }));
  //     window.open(baseUrl + url, '_blank');

  // } 
  // if(this.invoiceType === 'InvoiceGeneral')
  //   {
  //     const url = this.router.serializeUrl(this.router.createUrlTree(['/generalBillDetails'], { queryParams: {
  //     invoiceID:this.invoiceID,
  //     dutySlipID:this.DutySlipID,
  //      reservationID:this.ReservationID,
  //      vehicleName:this.closingDataAdvanceTable.vehicle
  //   } }));
  //   window.open(baseUrl + url, '_blank');

  //   }   
  // }
  private readRoleFlagFromStorage(key: string): boolean {
    const rawValue = localStorage.getItem(key);
    if (this.isTruthyFlag(rawValue)) {
      return true;
    }

    // Fallback: login payload on currentUser (covers stale/missing localStorage keys)
    try {
      const currentUser = JSON.parse(localStorage.getItem('currentUser') || '{}');
      const employee = currentUser?.employee ?? currentUser?.Employee ?? {};
      const camelKey = key;
      const pascalKey = key.charAt(0).toUpperCase() + key.slice(1);
      return this.isTruthyFlag(employee?.[camelKey] ?? employee?.[pascalKey]);
    } catch {
      return false;
    }
  }

  private isTruthyFlag(value: unknown): boolean {
    if (value === true || value === 1) {
      return true;
    }
    if (value == null) {
      return false;
    }
    const normalized = value.toString().trim().toLowerCase();
    return normalized === 'true' || normalized === '1' || normalized === 'yes';
  }

  get isEInvoiceBlockingEdits(): boolean {
    return this.hasActiveEInvoice === true || this.advanceTableClosingOne?.hasActiveEInvoice === true;
  }

  get isGoodForBillingBlockingEdits(): boolean {
    const billing = this.advanceTableClosingOne?.closingDutySlipForBillingModel;
    const dutySlip = this.advanceTableClosingOne?.closingDutySlipModel as any;
    const isGfb = !!(
      this.goodForBilling === true
      || billing?.goodForBilling === true
      || dutySlip?.goodForBilling === true
      || dutySlip?.GoodForBilling === true
    );
    return isGfb && !this.hasDsEditPermission;
  }

  /** Effective DS Edit permission (session flag and/or currentUser employee). */
  get hasDsEditPermission(): boolean {
    return this.canEditDSAfterGoodForBilling === true || this.readRoleFlagFromStorage('canEditDSAfterGoodForBilling');
  }

  get hasAutoBillingEditPermission(): boolean {
    return this.canEditAutoBilling === true || this.readRoleFlagFromStorage('canEditAutoBilling');
  }

  /** App-triggered auto billing locks VerifyDuty / GoodForBilling unless CanEditAutoBilling. */
  get isAutoBillingFlagsLocked(): boolean {
    return this.hasAppBillingReceipt === true && !this.hasAutoBillingEditPermission;
  }

  get isDutySlipEditBlocked(): boolean {
    return this.isEInvoiceBlockingEdits || this.isGoodForBillingBlockingEdits;
  }

  get isDutyNightEditBlocked(): boolean {
    const { verifyDuty, goodForBilling } = this.getDutyStateBillingFlags();
    return this.isEInvoiceBlockingEdits || verifyDuty || goodForBilling;
  }

  private guardEInvoiceEdit(): boolean {
    if (this.isEInvoiceBlockingEdits) {
      this.showNotification(
        'snackbar-warning',
        'E-Invoice (IRN) is already generated and active. Changes are not allowed.',
        'bottom',
        'center'
      );
      return false;
    }
    if (this.isGoodForBillingBlockingEdits) {
      this.showNotification(
        'snackbar-warning',
        'Duty slip is marked Good for Billing. Your role is not allowed to make changes.',
        'bottom',
        'center'
      );
      return false;
    }
    return true;
  }

  hasGeneratedInvoice(): boolean {
    const invoiceId =
      this.invoiceID ??
      this.advanceTableClosingOne?.invoiceID ??
      this.advanceTableClosingOne?.InvoiceID;
    return Number(invoiceId) > 0;
  }

  /** Probe duty-billing-summary so Generate Bill stays gated after refresh. */
  refreshHasActiveInvoiceCalculation(): void {
    if (this.DutySlipID == null || this.DutySlipID === '') {
      this.hasActiveInvoiceCalculation = false;
      this.dutyBillingSummary = null;
      return;
    }
    this.clossingOneService.getDutyBillingSummary(this.DutySlipID).subscribe(
      (response) => {
        this.dutyBillingSummary = response;
        this.hasActiveInvoiceCalculation = hasInvoiceCalculationResult(response);
      },
      () => {
        this.dutyBillingSummary = null;
        this.hasActiveInvoiceCalculation = false;
      }
    );
  }

  canGenerateBill(): boolean {
    if (this.isEInvoiceBlockingEdits || this.hasGeneratedInvoice()) {
      return false;
    }
    return (
      this.verifyDuty &&
      (!this.canThisRoleDoGoodForBillingOnClosingScreen || this.goodForBilling) &&
      this.hasActiveInvoiceCalculation
    );
  }

  //----------Generate Bill----------------
  public async GenerateBill() {
    if (!this.canThisRoleCreateBillOnClosingScreen || !this.canGenerateBill()) {
      return;
    }

    let acknowledgeMissingGstn = false;
    try {
      const check = await firstValueFrom(
        this.clossingOneService.checkCustomerInvoicingGstn(this.DutySlipID)
      );
      const confirmation = await confirmMissingGstnForSingleDuty(check);
      if (!confirmation.proceed) {
        return;
      }

      acknowledgeMissingGstn = confirmation.acknowledgeMissingGstn;
      await this.createBillAfterConfirmations(acknowledgeMissingGstn, false);
    } catch (error) {
      const orphanInvoice =
        error?.error?.orphanInvoice ||
        extractOrphanInvoiceNumber(extractApiErrorMessage(error));

      if (orphanInvoice) {
        const orphanInvoiceDate =
          error?.error?.orphanInvoiceDate || extractOrphanInvoiceDate(error);
        await this.handleOrphanInvoiceGenerateBill(
          orphanInvoice,
          acknowledgeMissingGstn,
          orphanInvoiceDate
        );
        return;
      }

      this.showNotification(
        'snackbar-danger',
        extractApiErrorMessage(error),
        'bottom',
        'center'
      );
    }
  }

  private async handleOrphanInvoiceGenerateBill(
    orphanInvoice: string,
    acknowledgeMissingGstn: boolean,
    orphanInvoiceDate?: string | null
  ): Promise<void> {
    const invoiceLabel = formatOrphanInvoiceLabel(orphanInvoice, orphanInvoiceDate);
    const confirm = await Swal.fire({
      title: 'Confirm',
      text: `This Duty can be attached from Backend to ${invoiceLabel}. Do you want to create a New Bill.`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes',
      cancelButtonText: 'No',
    });

    if (!confirm.isConfirmed) {
      await Swal.fire({
        title: 'Invoice not generated',
        text: `Ask Backend To repair ${invoiceLabel}`,
        icon: 'info',
        confirmButtonText: 'Ok',
      });
      return;
    }

    try {
      await this.createBillAfterConfirmations(acknowledgeMissingGstn, true);
      await Swal.fire({
        title: 'Bill created',
        text: `Ask Backend to make a 0 Value ${invoiceLabel} to maintain the Invoice Series`,
        icon: 'info',
        confirmButtonText: 'Ok',
      });
    } catch (error) {
      this.showNotification(
        'snackbar-danger',
        extractApiErrorMessage(error),
        'bottom',
        'center'
      );
    }
  }

  private async createBillAfterConfirmations(
    acknowledgeMissingGstn: boolean,
    acknowledgeOrphanAndCreateNew: boolean
  ): Promise<void> {
    const response = await firstValueFrom(
      this.clossingOneService.generateBill(
        this.DutySlipID,
        acknowledgeMissingGstn,
        acknowledgeOrphanAndCreateNew
      )
    );
    this.invoiceID = response.invoiceID;
    this.showNotification(
      'snackbar-success',
      'Updated...!!!',
      'bottom',
      'center'
    );
    this.getInvoiceType();
  }
  public getInvoiceType() {
    if (!this.canThisRoleViewBillOnClosingScreen) {
      return;
    }
    this.controlPanelDialogeService.getInvoiceType(this.invoiceID).subscribe
      (
        data => {
          this.templateAddress = data.templateAddress;
          if (this.templateAddress !== null) {
            this.ViewBill(data);
          }
        },
        (error: HttpErrorResponse) => { this.dataSourceforCard = null; }
      );
  }

  public loadDataForCard() {
    this.packageRateDetailsForClosingService.getPackageRateDetailsForClosingData(this.DutySlipID, this.ReservationID).subscribe
      (
        data => {
          this.dataSourceforCard = data;
        },
        (error: HttpErrorResponse) => { this.dataSourceforCard = null; }
      );
  }
  //---------- Start Sales Person ----------

  addSalesPerson() {
    this.runIfEditAllowed(() => {
    const dialogRef = this.dialog.open(RSPFormDialogComponent, {
      data: {
        advanceTable: this.advanceTableSP,
        action: 'add',
        reservationID: this.ReservationID
      }
    });

    dialogRef.afterClosed().subscribe((res: any) => {
      if (res) {
        this.salesPersonLoadData(); // ✅ This will reload the updated list
        // this.dataSavedMessage = true;
        this.updateData.next();
        window.location.reload();
      }
    });
    });
  }

  public salesPersonLoadData() {
    this.salesPersonService.getSalesPerson(this.ReservationID, this.SearchActivationStatus, this.PageNumber).subscribe
      (
        (data) => {
          this.advanceTableSP = data;
        },
        (error) => {
        }
      );

  }

  public loadDataClosingSalesPerson() {
    this.salesPersonService.getTableDataforClosing(this.DutySlipID).subscribe
      (
        (data: ReservationSalesPersonModel) => {
          if (data !== null) {
            this.showHideSalesPerson = true;
          }
          this.advanceTableSP = data;
        },
        (error: HttpErrorResponse) => { this.advanceTableSP = null; }
      );

  }
  //---------- End Sales Person ----------

  //------------Notification show -----------
  showNotification(colorName, text, placementFrom, placementAlign) {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName
    });
  }

  private openSummaryOfDutyDialog(): void {
    const parts: string[] = [];
    if (this.DutySlipID != null && this.DutySlipID !== '') {
      parts.push(`Duty slip ID: ${this.DutySlipID}`);
    }
    if (this.ReservationID != null) {
      parts.push(`Reservation ID: ${this.ReservationID}`);
    }
    const dialogData: SummaryOfDutyDialogData = {
      summary: this.summaryOfDutyData,
      subtitle: parts.length ? parts.join(' · ') : undefined
    };
    this.dialog.open(SummaryOfDutyDialogComponent, {
      width: '90vw',
      maxWidth: '90vw',
      maxHeight: '90vh',
      autoFocus: false,
      restoreFocus: true,
      panelClass: 'summary-of-duty-dialog-panel',
      data: dialogData
    });
  }

  /** Recalculate bill after extras / toll / interstate changes without opening Summary dialog. */
  recalculateBillQuietly(): void {
    if (!this.DutySlipID) {
      return;
    }
    this.clossingOneService.refreshActiveEInvoiceState(this.DutySlipID).subscribe({
      next: (state) => {
        this.applyActiveEInvoiceState(state);
        if (this.isEInvoiceBlockingEdits) {
          return;
        }
        this.clossingOneService.calculateBillWithSummary(this.DutySlipID).subscribe(
          response => {
            this.summaryOfDutyData = response.summary;
            this.hasActiveInvoiceCalculation = hasInvoiceCalculationResult(response.payload)
              || hasInvoiceCalculationResult(response);
            this.GetTotalTollParInStDispute();
            this.loadDataForCard();
          },
          error => {
            const errorMessage = error || 'Bill recalculation failed.';
            this.showNotification('snackbar-danger', errorMessage, 'bottom', 'center');
          }
        );
      },
      error: () => {
        if (this.isEInvoiceBlockingEdits) {
          return;
        }
        this.clossingOneService.calculateBillWithSummary(this.DutySlipID).subscribe(
          response => {
            this.summaryOfDutyData = response.summary;
            this.hasActiveInvoiceCalculation = hasInvoiceCalculationResult(response.payload)
              || hasInvoiceCalculationResult(response);
            this.GetTotalTollParInStDispute();
            this.loadDataForCard();
          },
          error => {
            const errorMessage = error || 'Bill recalculation failed.';
            this.showNotification('snackbar-danger', errorMessage, 'bottom', 'center');
          }
        );
      },
    });
  }

  onBillingChargesChanged(): void {
    const openSection = this.closingSectionViewDialogRef?.componentInstance?.data?.section;
    if (openSection === 'tollParking') {
      this.TollParkingLoadData();
    } else if (openSection === 'interstate') {
      this.DutyInterStateTaxLoadData();
    } else if (openSection === 'dutyExpense') {
      this.dutyExpenseLoadData();
    } else {
      this.TollParkingLoadData();
      this.DutyInterStateTaxLoadData();
      this.dutyExpenseLoadData();
    }
    this.recalculateBillQuietly();
  }

  //---------Calculate Bill------------------------
  public CalculateBill() {
    if (this.advanceTableClosingOne.closingDutySlipForBillingModel.verifyDuty === null && this.advanceTableClosingOne.closingDutySlipForBillingModel.goodForBilling === null) {
      Swal.fire({
        title:
          'Please checked verify duty and good for billing before calculate.',
        icon: 'warning',
      }).then((result) => {
        if (result.value) {

        }
      });

    }
    else {
      this.clossingOneService.calculateBillWithSummary(this.DutySlipID)
        .subscribe(
          response => {
            this.summaryOfDutyData = response.summary;
            this.hasActiveInvoiceCalculation = hasInvoiceCalculationResult(response.payload)
              || hasInvoiceCalculationResult(response);
            this.BookingDataOnClosing();
            this.loadDataForCard();
            this.showNotification(
              'snackbar-success',
              'Updated...!!!',
              'bottom',
              'center'
            );
            this.openSummaryOfDutyDialog();
          },
          error => {
            Swal.fire({
              title: extractApiErrorMessage(error),
              icon: 'error'
            });
          }
        )
    }

  }
  //----------------Show Map----------------
  GetDutySlipMap() {
    this.clossingOneService.getDutySlipMap(this.DutySlipID).subscribe(
      data => {

        this.dutySlipMap = data;
        this.mapOfDutySlip = this.dutySlipMap.dutySlipMap;
      }
    )
  }
  showMap() {
    window.open(this.mapOfDutySlip, '_blank');
  }
  //----------Close Panels-----------------
  closePanels() {
    this.panelExpanded = false;
  }
  submit() { }

  //======= Advance Details =======//
  advanceDetailsLoadData() {
    this.advanceDetailsClosingService.getTableData(this.ReservationID, this.SearchActivationStatus, this.PageNumber).subscribe
      (
        (data: AdvanceDetailsClosing) => {
          if (data !== null) {
            this.showAdvanceDetails = true;
          }
          this.advanceTableAdvanceDC = data;
        },
        (error: HttpErrorResponse) => { this.advanceTableAdvanceDC = null; }
      );
  }
  //======= Settled Rate To Other =======//
  settledRateLoadData() {
    this.settledRateClosingService.GetClosingSettledRate(this.DutySlipID, this.SearchActivationStatus, this.PageNumber).subscribe
      (
        (data: SettledRateClosing) => {
          if (data !== null) {
            this.showSettledRate = true;
          }
          this.advanceTableSRD = data;
          this.refreshClosingSectionViewDialogContext();
        },
        (error: HttpErrorResponse) => { this.advanceTableSRD = null; }
      );
  }
  //======= Kam Card =======//
  kamCardLoadData() {
    this.kamDetailsClosingService.getTableData(this.ReservationID, this.SearchActivationStatus, this.PageNumber).subscribe
      (
        (data: KAMDetailsClosing) => {
          if (data !== null) {
            this.showKamCard = true;
          }
          this.advanceTableKC = data;
        },
        (error: HttpErrorResponse) => { this.advanceTableKC = null; }
      );
  }

  //---------- Start Additional SMS/Email/WhatsApp Details ----------
  AdditionalSMSEmailWhatsAppDetailsLoadData() {
    this.additionalSMSEmailWhatsappService.GetAdditionalSMSEmailMessagingData(this.DutySlipID).subscribe
      (
        (data: AdditionalSMSDetails) => {
          if (data !== null) {
            this.showAdditionalSMS = true;
          }
          this.advanceTableASEW = data;
        },
        (error: HttpErrorResponse) => { this.advanceTableASEW = null; }
      );
  }
  //---------- End Additional SMS/Email/WhatsApp Details ----------

  //---------- Start Bill To Other Details ----------
  BillToOtherLoadData() {
    this.billToOtherService.GetAdditionalSMSEmailMessagingData(this.DutySlipID).subscribe
      (
        (data: BillToOther) => {
          if (data !== null) {
            this.showBillToOther = true;
          }
          this.advanceTableBD = data;
        },
        (error: HttpErrorResponse) => { this.advanceTableBD = null; }
      );
  }
  //---------- End Bill To Other Details ----------

  //---------UP and Down Key Work------------------  
  scrollToLinkButton() {
    const element = document.getElementById('linkButtonSection');
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  //-----TollParking
  showAndScrollTollParking() {
    this.openClosingSectionView('tollParking', 'Toll Parking');
  }
  ///-----Dispute
  showAndScrollOpenDisputes() {
    this.openClosingSectionView('dispute', 'Dispute');
  }
  //------DutyInterStateTax
  showAndScrollDutyInterstateTax() {
    this.openClosingSectionView('interstate', 'Interstate Tax');
  }

  //------OpenDutyExpense
  showAndScrollOpenDutyExpense() {
    this.openClosingSectionView('dutyExpense', 'Duty Expense');
  }
  //------DutyGSTPercentage
  showAndScrollDutyGSTPercentage() {
    this.openClosingSectionView('dutyGST', 'Duty GST Percentage');
  }

  //------DutyState
  showAndScrollDutyState() {
    this.openClosingSectionView('dutyState', 'Eco Duty State');
  }

  //------DutyState customer
  showAndScrollDutyStateCustomer() {
    this.openClosingSectionView('dutyStateCustomer', 'Customer Duty State');
  }

  showAndScrollDutyNight() {
    this.openClosingSectionView('dutyNight', 'Duty Night');
  }
  //------DutySAC
  showAndScrollDutySAC() {
    this.openClosingSectionView('dutySAC', 'Duty SAC');
  }

  //------AdditionalKm
  showAndScrollAdditionalKm() {
    this.openClosingSectionView('additionalKm', 'Additional KMs And Minutes');
  }

  //------Mop
  showAndScrollMOP() {
    this.openClosingSectionView('mop', 'MOP Details');
  }
  //------Add Discount
  showAndScrollAddDiscount() {
    this.openClosingSectionView('discount', 'Discount Details');
  }

  //------Customer Specific Fields
  showAndScrollCustomerSpecificFields() {
    this.openCustomerSpecificField();
  }

  //------Change Duty Type
  showAndScrollChangeDutyType() {
    this.openClosingSectionView('changeDutyType', 'Change Duty Type');
  }

  buildClosingSectionContext(): Record<string, any> {
    const billingFlags = this.getDutyStateBillingFlags();
    return {
      tollParkingAdvanceTable: this.tollParkingAdvanceTable,
      advanceTableDIT: this.advanceTableDIT,
      disputeAdvanceTable: this.disputeAdvanceTable,
      advanceTableDE: this.advanceTableDE,
      advanceTableDGP: this.advanceTableDGP,
      advanceTableDutyState: this.advanceTableDutyState,
      advanceTableDutyStateCustomer: this.advanceTableDutyStateCustomer,
      advanceTableDutyNight: this.advanceTableDutyNight,
      advanceTableSAC: this.advanceTableSAC,
      advanceTableAD: this.advanceTableAD,
      advanceTableMOP: this.advanceTableMOP,
      advanceTableSRD: this.advanceTableSRD,
      advanceTableDD: this.advanceTableDD,
      dataSourceCSF: this.dataSourceCSF,
      AllotmentID: this.AllotmentID,
      DutySlipID: this.DutySlipID,
      ReservationID: this.ReservationID,
      CustomerID: this.CustomerID,
      verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus,
      goodForBillingStatusAndCancellationStatus: this.goodForBillingStatusAndCancellationStatus,
      verifyDuty: billingFlags.verifyDuty,
      goodForBilling: billingFlags.goodForBilling,
      isDutyNightEditBlocked: this.isDutyNightEditBlocked,
      isDutyNightEntryBlocked: this.isDutyNightEntryBlocked,
      dutyNightEntryBlockedMessage: this.dutyNightEntryBlockedMessage,
      invoiceGenerated: this.hasGeneratedInvoice(),
      from: this.from
    };
  }

  refreshClosingSectionViewDialogContext(): void {
    this.closingSectionViewDialogRef?.componentInstance?.refreshContext();
  }

  onClosingSectionDataChanged(): void {
    const section = this.closingSectionViewDialogRef?.componentInstance?.data?.section;
    switch (section) {
      case 'tollParking':
        this.TollParkingLoadData();
        break;
      case 'interstate':
        this.DutyInterStateTaxLoadData();
        break;
      case 'dispute':
        this.DisputeLoadData();
        break;
      case 'dutyExpense':
        this.dutyExpenseLoadData();
        break;
      case 'dutyGST':
        this.DutyGSTPercentageLoadData();
        break;
      case 'dutyState':
        this.loadDutyStateData();
        break;
      case 'dutyStateCustomer':
        this.loadDutyStateDataCustomer();
        break;
      case 'dutyNight':
        this.onDutyNightSectionChanged();
        break;
      case 'dutySAC':
        this.DutySACLoadData();
        break;
      case 'additionalKm':
        this.loadDataforAdditionalKMHR();
        break;
      case 'settledRates':
        this.settledRateLoadData();
        break;
      case 'discount':
        this.loadDataForReservationDiscountClosing();
        break;
      case 'mop':
      case 'changeDutyType':
        this.MOPLoadData();
        break;
      case 'customerSpecific':
        this.CustomerSpecificFieldsloadData();
        break;
    }
  }

  openClosingSectionView(section: ClosingSectionKey, title: string): void {
    const dialogData: ClosingSectionViewDialogData = {
      title,
      section,
      context: this.buildClosingSectionContext(),
      getContextSnapshot: () => this.buildClosingSectionContext(),
      onBillingChargesChanged: () => this.onBillingChargesChanged(),
      onSectionDataChanged: () => this.onClosingSectionDataChanged()
    };
    this.closingSectionViewDialogRef = this.dialog.open(ClosingSectionViewDialogComponent, {
      width: '90vw',
      maxWidth: '90vw',
      maxHeight: '90vh',
      autoFocus: false,
      restoreFocus: true,
      panelClass: 'closing-section-view-dialog-panel',
      data: dialogData
    });
    this.closingSectionViewDialogRef.afterClosed().subscribe(() => {
      this.closingSectionViewDialogRef = null;
    });
  }

  CustomerSpecificFieldsloadData()
    {
      this.newFormService.GetCustomerSpecificFields(this.ReservationID).subscribe(
        (data:CustomerSpecificDetailsData)=>
        {
          if (data.reservationDetailsList[0]?.customerSpecificFieldList !== null) {
            this.showCSF= true;
          }
          this.dataSourceCSF = data.reservationDetailsList;
          this.refreshClosingSectionViewDialogContext();
        },
         (error: HttpErrorResponse) => { this.dataSourceCSF = null; }
      );
    }

      openCustomerSpecificField()
      {
        this.runIfEditAllowed(() => {
        const openDialog = () => {
          if (!this.dataSourceCSF?.length || !this.dataSourceCSF[0]) {
            this.showNotification(
              'snackbar-warning',
              'No customer specific field data available for this reservation.',
              'bottom',
              'center'
            );
            return;
          }
          const dialogRef = this.dialog.open(FormDialogComponentCSD,
            {
              width:'30%',
              data:
                {
                  dataSource:this.dataSourceCSF,
                  reservationID:this.ReservationID,
                  customerID:this.dataSourceCSF[0].customerID,
                  action:"edit",
                  from: this.from,
                  allowEditAlways: false,
                }
            });
          dialogRef.afterClosed().subscribe(() => {
            this.CustomerSpecificFieldsloadData();
          });
        };

        if (this.dataSourceCSF?.length && this.dataSourceCSF[0]) {
          openDialog();
          return;
        }

        this.newFormService.GetCustomerSpecificFields(this.ReservationID).subscribe(
          (data: CustomerSpecificDetailsData) => {
            this.dataSourceCSF = data?.reservationDetailsList;
            openDialog();
          },
          () => {
            this.dataSourceCSF = null;
            this.showNotification(
              'snackbar-warning',
              'No customer specific field data available for this reservation.',
              'bottom',
              'center'
            );
          }
        );
        });
      }

      checkVerifyDutyBeforeFormOpen() {
    this.clossingOneService.getVerifyDutydata(this.ReservationID).subscribe(
      data => {
        
      this.status=data?.status?.status || data?.status || data;
      
      
    }
    );
  }

  MOPDetails() {
    this.runIfEditAllowed(() => {
    const dialogRef = this.dialog.open(FormDialogComponent,
      {
        data:
        {
          advanceTable: this.advanceTableMOP,
          reservationID: this.ReservationID,
          contractID: this.CustomerContractID,
          action: 'edit',
          verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus
        }
      });
    dialogRef.afterClosed().subscribe((res: any) => {
      this.MOPLoadData();
      window.location.reload();
    });
    });
  }

  public MOPLoadData() {
    this.mopDetailsService.getModeOfPaymentDetails(this.ReservationID).subscribe
      (
        //  data=>   
        //  {
        //    this.advanceTableMOP = data;
        //  }, 
        (data: MOPModel) => {
          if (data !== null) {
            this.showMOPOther = true;
          }
          this.advanceTableMOP = data;
          this.refreshClosingSectionViewDialogContext();
        },
        (error: HttpErrorResponse) => { this.advanceTableMOP = null; }
      );
  }

  onDutyStatusChanged(event: { verifyDuty: boolean, goodForBilling: boolean, message: string, invoiceCalculated?: boolean }) {
    this.verifyDuty = event.verifyDuty;
    this.goodForBilling = event.goodForBilling;
    this.Message = event.message;
    this.applyEditBlockStatus();
    if (event.invoiceCalculated) {
      this.hasActiveInvoiceCalculation = true;
      this.BookingDataOnClosing();
    }
  }

  openSearchModal() {
    this.searchModal.openModal();
  }

  openDutySlipImage() {
    this.runIfEditAllowed(() => {
    this._dutySlipImageService.getAllotmentIDForDutySlipImage(this.allotmentID).subscribe(
      data => {
        this.dutySlipImageAllotmentID = data;
        if (this.dutySlipImageAllotmentID.dutySlipImage === null) {
          this.dialogRequestObject = {
            action: 'add',
            dutySlipID: this.dutySlipID,
            reservationID: this.ReservationID,
            allotmentID: this.allotmentID,
            verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus
          };
        }
        if (this.dutySlipImageAllotmentID.dutySlipImage !== null) {
          this.dialogRequestObject = {
            action: 'edit',
            dutySlipID: this.dutySlipID,
            reservationID: this.ReservationID,
            allotmentID: this.allotmentID,
            verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus
          };
        }
        let dialogRef = this.dialog.open(DutySlipImageDialog, {
          data: this.dialogRequestObject
        });
        dialogRef.afterClosed().subscribe((result: any) => {
          if (result !== undefined || result !== null) {
            this.dutySlipImage = result.dutySlipImage;
            this.loadDataForImage();
            window.location.reload();
          }

        });
      });
    });
  }


  dutySlipImage() 
  {
    this.dialog.open(DSImage, {
      // width: '250px',
    data: {
          dutySlipID: this.dutySlipID,
        }
    });
  }

  viewTripStartODOMeterImage(): void {
    this.withOdometerImageData((data) => {
      this.openOdometerImageDialog(
        'Trip Start ODO Meter Image',
        this.getOdometerImagePath(data, 'start'),
        'Trip Start ODO Meter image not available.'
      );
    });
  }

  viewTripEndODOMeterImage(): void {
    this.withOdometerImageData((data) => {
      this.openOdometerImageDialog(
        'Trip End ODO Meter Image',
        this.getOdometerImagePath(data, 'end'),
        'Trip End ODO Meter image not available.'
      );
    });
  }

  private getOdometerImagePath(
    data: OdoMeterAndManualDutySlipImage | Record<string, unknown> | null | undefined,
    field: 'start' | 'end'
  ): string | null {
    if (!data) {
      return null;
    }
    const record = data as Record<string, unknown>;
    const camelKey = field === 'start' ? 'tripStartODOMeterImage' : 'tripEndODOMeterImage';
    const pascalKey = field === 'start' ? 'TripStartODOMeterImage' : 'TripEndODOMeterImage';
    const value = record[camelKey] ?? record[pascalKey] ?? (data as OdoMeterAndManualDutySlipImage)[camelKey as keyof OdoMeterAndManualDutySlipImage];
    if (value === null || value === undefined) {
      return null;
    }
    const text = String(value).trim();
    return text !== '' ? text : null;
  }

  private isValidOdometerImagePath(path: string | null | undefined): boolean {
    const value = (path ?? '').toString().trim();
    return value !== '' && !/^(null|undefined)$/i.test(value);
  }

  private withOdometerImageData(onLoaded: (data: OdoMeterAndManualDutySlipImage) => void): void {
    if (this.oDOMAndMDSAdvanceTable) {
      onLoaded(this.oDOMAndMDSAdvanceTable);
      return;
    }
    this.odoMeterAndManualDutySlipImageService.getAllotmentIDForDutySlipImage(this.AllotmentID).subscribe(
      (data: OdoMeterAndManualDutySlipImage) => {
        this.oDOMAndMDSAdvanceTable = data;
        onLoaded(data);
      },
      () => {
        this.showNotification(
          'snackbar-warning',
          'Unable to load odometer images.',
          'bottom',
          'center'
        );
      }
    );
  }

  private openOdometerImageDialog(
    title: string,
    imagePath: string | null | undefined,
    missingMessage: string
  ): void {
    if (!this.isValidOdometerImagePath(imagePath)) {
      this.showNotification(
        'snackbar-warning',
        missingMessage,
        'bottom',
        'center'
      );
      return;
    }
    this.dialog.open(ClosingImageViewDialogComponent, {
      width: '800px',
      maxWidth: '90vw',
      data: {
        title,
        imagePath: imagePath.trim(),
      },
    });
  }

  public loadDataForImage() {
    this.odoMeterAndManualDutySlipImageService.getAllotmentIDForDutySlipImage(this.AllotmentID).subscribe
      (
        (data: OdoMeterAndManualDutySlipImage) => {
          if (data.tripEndODOMeterImage !== null || data.tripStartODOMeterImage !== null || data.dutySlipImage !== null) {
            this.showHideODOMeterCard = true;
          }
          this.oDOMAndMDSAdvanceTable = data;
        },
        (error: HttpErrorResponse) => { this.oDOMAndMDSAdvanceTable = null; }
      );
  }
  PrintDS() {
    let baseUrl = this._generalService.FormURL;
    if (this.allotmentStatus === 'Alloted') {
      const dutySlipType = (this?.dutySlipType || '').toString().trim();
      let url = '';
      if (dutySlipType === 'GeneralDutySlipWithMap') {
        url = this.router.serializeUrl(this.router.createUrlTree(['/printdutyslip'],
          { queryParams: { dutySlipID: this.dutySlipID, reservationID: this.ReservationID } }));
      }
      else if (dutySlipType === 'GeneralDutySlipWithoutMap') {
        url = this.router.serializeUrl(this.router.createUrlTree(['/PrintDutySlipWithoutMap'],
          { queryParams: { dutySlipID: this.dutySlipID, reservationID: this.ReservationID } }));
      }
      else {
        // Fallback: backend sometimes sends null dutySlipType; default to without-map format.
        url = this.router.serializeUrl(this.router.createUrlTree(['/PrintDutySlipWithoutMap'],
          { queryParams: { dutySlipID: this.dutySlipID, reservationID: this.ReservationID } }));
      }
      window.open(baseUrl + url, '_blank');
    }
    else {
      Swal.fire({
        title: '',
        icon: 'warning',
        html: `<b>Allotment Required.</b>`
      });
      return;
    }
  }

  //---------- Settled Rate ----------
   
   settledRates()
   {
    this.runIfEditAllowed(() => {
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
              status: this.verifyDutyStatusAndCacellationStatus
            }
          });
          dialogRef.afterClosed().subscribe((saved: boolean) => {
            if (saved !== true) {
              return;
            }
            this.settledRateLoadData();
            this.recalculateBillQuietly();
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
              status: this.verifyDutyStatusAndCacellationStatus
            }
          });
          dialogRef.afterClosed().subscribe((saved: boolean) => {
            if (saved !== true) {
              return;
            }
            this.settledRateLoadData();
            this.recalculateBillQuietly();
          })
        }
      }
    );  
    });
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
  //------settledRates
showAndScrollOpenSettledRates() {
  this.openClosingSectionView('settledRates', 'Settled Rate');
}

 changeDutyTypeClosingDetails() {
    this.runIfEditAllowed(() => {
    const dialogRef = this.dialog.open(CDTClosingDialogComponent,
      {
        data:
        {
          pickupDate: this.PickupDate,
          reservationID: this.ReservationID,
          customerID: this.CustomerID,
          pickupCityID: this.PickupCityID,
          vehicleID: this.VehicleID,
          vehicleCategoryID: this.VehicleCategoryID,
          verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus
        }
      });
    dialogRef.afterClosed().subscribe((saved: boolean) => {
      if (saved !== true) {
        return;
      }
      this.GetClosingData();
      this.BookingDataOnClosing();
      this.recalculateBillQuietly();
    });
    });
  }

  GetTotalTollParInStDispute() 
  {
    this.clossingOneService.GetTotalTollParInStDispute(this.DutySlipID).subscribe(
      data => {
        this.TotalTollParInStDispute = data;
        this.totalTollParking = this.TotalTollParInStDispute?.totalTollParking || 0;
        this.totalInterStateTax = this.TotalTollParInStDispute?.totalInterStateTax || 0;
        this.totalDEChargeableAmount = this.TotalTollParInStDispute?.totalDutyExpenseModel?.totalDEChargeableAmount;
        this.totalDENonChargeableAmount = this.TotalTollParInStDispute?.totalDutyExpenseModel?.totalDENonChargeableAmount;
      }
    );
  }
  public loadDataForBillNo() 
  {
     this.clossingOneService.printDutySlipInfo(this.invoiceID).subscribe
   (
     data =>   
     {
       this.dataSourceForBillNo = data;
       console.log(this.dataSourceForBillNo);
     },
     (error: HttpErrorResponse) => { this.dataSourceForBillNo = null;}
   );
 }

 //---------- Change City ----------
  ChangeCity() 
  {
    this.runIfEditAllowed(() => {
    const dialogRef = this.dialog.open(FormDialogComponentForCity,
    {
      data:
      {
        action:'edit',
        reservationID: this.ReservationID,
        pickupDate: this.PickupDate,          
        packageTypeID:this.PackageTypeID,
        customerID: this.CustomerID,
        verifyDutyStatusAndCacellationStatus: this.verifyDutyStatusAndCacellationStatus
      }
    });
    dialogRef.afterClosed().subscribe((res: any) => {
      window.location.reload();
    });
    });
  }
PrintDutyMap() {
  let baseUrl = this._generalService.FormURL;

  if (this.allotmentStatus === 'Alloted') {
    if(this.DutySlipMap!==null)
    {
      const encryptedReservationID = encodeURIComponent(this._generalService.encrypt(this.ReservationID.toString()));
    const encryptedDutySlipID = encodeURIComponent(this._generalService.encrypt(this.dutySlipID.toString()));
    const encryptedMapUrl = encodeURIComponent(this._generalService.encrypt(this.DutySlipMap.toString()));
    const url = this.router.serializeUrl(
      this.router.createUrlTree(
        ['/dutySlipMap'],
        {
          queryParams: {
            dutySlipID: encryptedDutySlipID,
            reservationID: encryptedReservationID,
            mapUrl: encryptedMapUrl
          }
        }
      )
    );

    window.open(baseUrl + url, '_blank');

    }
    else{
      Swal.fire({
      icon: 'warning',
      html: `<b>Duty Map Not Found.</b>`
    });

    }
    

  } else {
    Swal.fire({
      icon: 'warning',
      html: `<b>Allotment Required.</b>`
    });
  }
}


//---------- Change Supplier For Inventory ----------
  ChangeSupplierForInventory() 
  {
    this.runIfEditAllowed(() => {
    const dialogRef = this.dialog.open(FormDialogChangeSupplierForInventory,
    {
      data:
      {
        action:'edit',
        allotmentID: this.AllotmentID,
        reservationID: this.ReservationID
      }
    });
    dialogRef.afterClosed().subscribe((res: any) => {
      window.location.reload();
    });
    });
  }


}




