// @ts-nocheck
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { GenerateBillMainService } from '../../generateBillMain.service';
import { FormControl, Validators, FormGroup, FormBuilder, ValidatorFn, AbstractControl, ValidationErrors} from '@angular/forms';
import { CSGSTPercentageDropDown, GenerateBillMainModel, IGSTPercentageDropDown } from '../../generateBillMain.model';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { formatDate } from '@angular/common';
import { GeneralService } from '../../../general/general.service';
import { StateDropDown } from 'src/app/state/stateDropDown.model';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { CitiesDropDown } from 'src/app/organizationalEntity/citiesDropDown.model';
import { VehicleDropDown } from 'src/app/vehicle/vehicleDropDown.model';
import { PackageTypeDropDown } from 'src/app/packageType/packageTypeDropDown.model';
import { CustomerDropDown } from 'src/app/customer/customerDropDown.model';
import { OrganizationalEntityDropDown } from 'src/app/organizationalEntityMessage/organizationalEntityDropDown.model';
import { CustomerPersonDropDown } from 'src/app/customerPerson/customerPersonDropDown.model';
import { FormDialogComponentCustomerPerson } from 'src/app/customerPerson/dialogs/form-dialog/form-dialog.component';
import { CustomerCustomerGroupDropDown } from 'src/app/customer/customerCustomerGroupDropDown.model';
import Swal from 'sweetalert2';
// import { OpenPopUpDialogComponent } from '../../openPopUp/openPopUp.component';
// import { OpenPopUpDialogComponent } from '../../openPopUp/openPopUp.component';
import { OpenPopUpDialogComponent} from '../../openPopUp/openPopUp.component'
import { CustomerCityModel } from 'src/app/customerConfigurationInvoicing/customerConfigurationInvoicingDropDown.model';
import { MatSnackBar } from '@angular/material/snack-bar';
import { DutySACCDropDown } from 'src/app/dutySAC/dutySACDropDownModel';
import { CustomerBillToShipTo } from 'src/app/customerBillToShipTo/customerBillToShipTo.model';

@Component({
  standalone: false,
  selector: 'app-form-dialog',
  templateUrl: './form-dialog.component.html',
  styleUrls: ['./form-dialog.component.sass'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})

export class FormDialogComponent 
{
  showError: string;
  action: string;
  dialogTitle: string;
  advanceTableForm: FormGroup;
  advanceTable: GenerateBillMainModel;

  public StateList?: StateDropDown[] = [];
  filteredStateOptions: Observable<StateDropDown[]>;
  stateID: any;

  public CityList?: CustomerCityModel[] = [];
  filteredCityOptions: Observable<CustomerCityModel[]>;
  cityID: any;

  public VehicleList?: VehicleDropDown[] = [];
  filteredVehicleOptions: Observable<VehicleDropDown[]>;
  vehicleID: any;

  public PackageTypeList?:PackageTypeDropDown[]=[];
  filteredPackageTypeOptions: Observable<PackageTypeDropDown[]>;
  dutyTypeID: any;

  public CustomerList?: CustomerCustomerGroupDropDown[] = [];
  filteredCustomerOptions: Observable<CustomerCustomerGroupDropDown[]>;
  customerID: any;

  public OrganizationalEntityList?: OrganizationalEntityDropDown[] = [];
  filteredOrganizationalEntityOptions: Observable<OrganizationalEntityDropDown[]>;
  ecoBillingBranchID: any;

  public IGSTPercentageList?:IGSTPercentageDropDown[]=[];
  filteredIGSTPercentageOptions:Observable<IGSTPercentageDropDown[]>;
  igstPercentageID: any;

  public CSGSTPercentageList?:CSGSTPercentageDropDown[]=[];
  filteredCSGSTPercentageOptions:Observable<CSGSTPercentageDropDown[]>;
  csgstPercentageID: any;

  public CustomerPersonList?:CustomerPersonDropDown[] = [];
  filteredCustomerPersonOptions:Observable<CustomerPersonDropDown[]>;
  customerPersonNameID: any;

  customerDetailData: any;
  private readonly customerPersonQuickAddDialog = {
    panelClass: 'role-form-wide-dialog',
    width: '1200px',
    maxWidth: '98vw',
  };
  // customerGroup_ID: number = 14;
  // customerGroup_Name: string = "Accenture";
  customerGroupID: any;
  customerGroup: any;
  customerControl=[];
  passengerID: any;
  organizationalEntityID: any;

  public SACList: DutySACCDropDown[] = [];

  headInBillOptions = ['Ship To', 'Business Area', 'Site Address'];
  billToShipToRecords: CustomerBillToShipTo[] = [];
  billToShipToStateOptions: { stateID: number; stateName: string }[] = [];
  billToShipToCityOptions: { cityID: number; cityName: string }[] = [];
  billToShipToDisplay = {
    shipToCompany: '',
    address1: '',
    address2: '',
    pincode: '',
    gstno: '',
  };
  showBillToShipToSection = false;
  
  constructor(
  public dialogRef: MatDialogRef<FormDialogComponent>, 
  @Inject(MAT_DIALOG_DATA) public data: any,
  public advanceTableService: GenerateBillMainService,
  private fb: FormBuilder,
  private dialog: MatDialog,
    private snackBar: MatSnackBar,
  public _generalService:GeneralService)
  {
        // Set the defaults
        this.action = data.action;
        if (this.action === 'edit') 
        {
          this.advanceTable = data.advanceTable;
          this.dialogTitle = this.advanceTable.invoiceNumberWithPrefix
            ? `General Bill - ${this.advanceTable.invoiceNumberWithPrefix}`
            : 'General Bill';
          const sezFlag =
            this.advanceTable.isSEZ ?? this.advanceTable.IsSEZ;
          this.advanceTable.isSEZ = sezFlag ? 'Yes' : 'No';
          this.customerID = this.advanceTable.customerID;
          this.stateID = this.advanceTable.stateID || null;
          this.cityID = this.advanceTable.cityID || null;
        } else 
        {
          this.dialogTitle = 'General Bill';
          this.advanceTable = new GenerateBillMainModel({});
        
        }
        this.advanceTableForm = this.createContactForm();
          this.advanceTable.activationStatus=true;
        this.advanceTableForm.controls["invoiceDate"].disable();
        if (this.action === 'edit') {
          this.organizationalEntityID =
            this.advanceTable.organizationalEntityID ?? this.advanceTable.branchID;
        }
        this.lockEcoBillingBranchIfInvoiceGenerated();
        this.lockBillingAddressField();
  }

  get ecoBillingBranchLocked(): boolean {
    return this.isInvoiceNumberGenerated();
  }

  private isInvoiceNumberGenerated(): boolean {
    const raw =
      this.advanceTable?.invoiceNumberWithPrefix ??
      this.advanceTable?.InvoiceNumberWithPrefix ??
      '';
    return String(raw ?? '').trim().length > 0;
  }

  private lockEcoBillingBranchIfInvoiceGenerated(): void {
    if (!this.isInvoiceNumberGenerated()) {
      return;
    }
    const branchControl = this.advanceTableForm.get('organizationalEntityName');
    if (branchControl && !branchControl.disabled) {
      branchControl.disable({ emitEvent: false });
    }
  }

  /** Billing address is derived from Customer + State + City; not editable manually. */
  private lockBillingAddressField(): void {
    const billingAddressControl = this.advanceTableForm.get('billingAddress');
    if (billingAddressControl && !billingAddressControl.disabled) {
      billingAddressControl.disable({ emitEvent: false });
    }
  }

  private setBillingAddressFromSelection(address: string | null | undefined): void {
    const billingAddressControl = this.advanceTableForm.get('billingAddress');
    if (!billingAddressControl) {
      return;
    }
    const wasDisabled = billingAddressControl.disabled;
    if (wasDisabled) {
      billingAddressControl.enable({ emitEvent: false });
    }
    billingAddressControl.setValue(address ?? '', { emitEvent: false });
    if (wasDisabled) {
      billingAddressControl.disable({ emitEvent: false });
    }
  }
  
  createContactForm(): FormGroup 
  {
    return this.fb.group(
    {
      invoiceID: [this.advanceTable.invoiceID],
      customerID: [this.advanceTable.customerID || 0],
      customer: [this.advanceTable.customer],
      stateID: [this.advanceTable.stateID || 0],
      state: [this.advanceTable.state],
      cityID: [this.advanceTable.cityID || 0],
      city: [this.advanceTable.city],
      pinCode: [this.advanceTable.pinCode],
      billingAddress: [this.advanceTable.billingAddress],
      gst: [this.advanceTable.gstType === null ? false : (this.advanceTable.gstType === 'IGST' || this.advanceTable.gstType === 'CGSTSGST')],
      ecoBillingBranchID: [this.advanceTable.organizationalEntityID || this.organizationalEntityID],
      invoiceTemplateID: [this.advanceTable.invoiceTemplateID || 0 ],
      organizationalEntityName: [this.advanceTable.organizationalEntityName],
      monthID: [this.advanceTable.monthID || 0 ],
      monthName: [this.advanceTable.monthName],
      invoiceNarration: [this.advanceTable.invoiceNarration],
      invoiceDate: [this.advanceTable.invoiceDate],
      placeOfSupply: [this.advanceTable.placeOfSupply],
      vehicleTypeID: [this.advanceTable.vehicleTypeID || this.advanceTable.vehicleID || 0],
      vehicleID: [this.advanceTable.vehicleID || 0],
      vehicle: [this.advanceTable.vehicle],
      dutyType: [this.advanceTable.dutyType],
      billFromDate: [this.advanceTable.billFromDate],
      billToDate: [this.advanceTable.billToDate],
      gstType: [this.advanceTable.gstType],
      igstPercentageID: [this.advanceTable.igstPercentageID],
      igstPercentage: [this.advanceTable.igstPercentage],
      csgstPercentageID: [this.advanceTable.csgstPercentageID],
      csgstPercentage: [this.advanceTable.csgstPercentage],
      customerPersonNameID: [this.advanceTable.customerPersonNameID],
      customerPersonName: [this.advanceTable.customerPersonName],
      invoiceType:['InvoiceGeneral'],
      //ecoBillingBranchID: [81],
      //passengerID:[10],
      //invoiceNumberIssuedByID: [4],
      cgstPercentage: [this.advanceTable.cgstPercentage],
      sgstPercentage: [this.advanceTable.sgstPercentage],
      passengerID: [this.advanceTable.passengerID],
      passengerName: [this.advanceTable.passengerName],
      hsn: [this.advanceTable.hsn],
      isSEZ: [this.advanceTable.isSEZ],
      headInBill: [null],
      billToShipToStateID: [null],
      billToShipToCityID: [null],
      customerConfigurationBillToShipToID: [
        this.advanceTable.customerConfigurationBillToShipToID ||
          this.advanceTable.CustomerConfigurationBillToShipToID ||
          null,
      ],
    });
  }

  public ngOnInit()
  {
    this.initGuestAutocomplete();
    this.initCustomerAutocomplete();
    if (!this.customerID) {
      this.advanceTableForm.get('passengerName')?.disable({ emitEvent: false });
    }
    this.InitOrganizationalEntity();
    this.InitSAC();
    //this.InitCustomer();
    //this.InitState();
    //this.InitCity();
    this.InitIGSTPercentage();
    this.InitCSGSTPercentage();

    if (this.customerID) {
      const savedShipToId = Number(
        this.advanceTable?.customerConfigurationBillToShipToID ||
          this.advanceTable?.CustomerConfigurationBillToShipToID ||
          0
      );
      if (savedShipToId > 0) {
        this.advanceTableForm.patchValue(
          { customerConfigurationBillToShipToID: savedShipToId },
          { emitEvent: false }
        );
      }
      this.loadBillToShipToRecords(this.customerID);
      if (this.stateID) {
        this.loadIsSEZForSelectedState();
      }
    }
    
    // Watch for invoice date changes
    this.advanceTableForm.get('invoiceDate')?.valueChanges.subscribe((invoiceDate) => {
      if (invoiceDate) {
        // Set billFromDate and billToDate when invoiceDate is selected
        this.advanceTableForm.patchValue({
          billFromDate: invoiceDate,
          billToDate: invoiceDate // You can modify this if the logic differs
        });
        // Refresh Is SEZ if Customer + State already selected (date range may change match)
        if (this.customerID && this.stateID) {
          this.loadIsSEZForSelectedState();
        }
      }
    });

    // Watch for customer field changes
    this.advanceTableForm.get('customer')?.valueChanges.subscribe((customerValue) => {
      if (!customerValue || customerValue.trim() === '') {
        // Customer field is cleared, clear all address fields
        this.clearAllAddressFields();
      }
    });
    
    //this.InitPackageType();
  }

  private initGuestAutocomplete() {
    this.filteredCustomerPersonOptions = this.advanceTableForm.controls['passengerName'].valueChanges.pipe(
      startWith(this.advanceTableForm.controls['passengerName'].value || ''),
      map(value => this._filterCustomerPerson(typeof value === 'string' ? value : ''))
    );
  }

  private initCustomerAutocomplete() {
    this.filteredCustomerOptions = this.advanceTableForm.controls['customer'].valueChanges.pipe(
      startWith(this.advanceTableForm.controls['customer'].value || ''),
      map(value => this._filterCustomer(typeof value === 'string' ? value : ''))
    );
  }

  InitSAC() {
    this._generalService.GetSAC().subscribe(
      (data: DutySACCDropDown[]) => {
        this.SACList = data ?? [];
      },
      () => {
        this.SACList = [];
      }
    );
  }
  
  //------------- Guest's Drop Down -------------
  onKeyUpGuest()
  {
    const prefix = (this.advanceTableForm.get('passengerName')?.value || '').trim();
    if (!this.customerID) {
      this.CustomerPersonList = [];
      return;
    }
    if (prefix.length < 3) {
      this.CustomerPersonList = [];
      return;
    }
    this._generalService.getCustomerPersonPrefix(this.customerID, prefix).subscribe(
      data => {
        this.CustomerPersonList = data ?? [];
        this.advanceTableForm.controls['passengerName'].setValidators([
          Validators.required,
          this.customerPersonTypeValidator(this.CustomerPersonList)
        ]);
        this.advanceTableForm.controls['passengerName'].updateValueAndValidity({ emitEvent: false });
      });
  }
  private _filterCustomerPerson(value: string): CustomerPersonDropDown[] {
    const filterValue = (value || '').trim().toLowerCase();
    if (filterValue.length < 3) {
      return [];
    }
    return (this.CustomerPersonList ?? []).filter(
      data => data.customerPersonName?.toLowerCase().includes(filterValue)
    ).slice(0, 50);
  }
  getCustomerPersonID(customerPersonID: any) 
  {
    this.customerPersonNameID=customerPersonID;
    this.advanceTableForm.patchValue({customerPersonNameID:this.customerPersonNameID});
    this.advanceTableForm.patchValue({passengerID:this.customerPersonNameID});
  }
  customerPersonTypeValidator(CustomerPersonList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value?.toLowerCase();
      const match = CustomerPersonList.some(group => group.customerPersonName.toLowerCase() === value);
      return match ? null : { customerPersonNameInvalid: true };
    };
  }

  //------------- Organizational Entity's Drop Down -------------
  InitOrganizationalEntity() 
  {
    this._generalService.GetOrganizationalBranch().subscribe(
      data => {
        this.OrganizationalEntityList = data;
        this.advanceTableForm.controls['organizationalEntityName'].setValidators([Validators.required,
          this.organizationalEntityTypeValidator(this.OrganizationalEntityList)
        ]);
        this.advanceTableForm.controls['organizationalEntityName'].updateValueAndValidity();
        this.filteredOrganizationalEntityOptions =  this.advanceTableForm.controls['organizationalEntityName'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterOrganizational(value || ''))
        );
        this.lockEcoBillingBranchIfInvoiceGenerated();
      });
  }

  private _filterOrganizational(value: string): any {
    const filterValue = value.toLowerCase();
    // if (!value || value.length < 3) {
    //   return [];   
    // }
    return this.OrganizationalEntityList.filter(
      data => 
        {
        return data.organizationalEntityName.toLowerCase().indexOf(filterValue) === 0;
        });
    }

  getorganizationalEntityID(organizationalEntityID: any) 
  {
    if (this.ecoBillingBranchLocked) {
      return;
    }
    this.organizationalEntityID = organizationalEntityID;
    this.advanceTableForm.patchValue({ecoBillingBranchID:this.organizationalEntityID});
  }

  organizationalEntityTypeValidator(OrganizationalEntityList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value?.toLowerCase();
      const match = OrganizationalEntityList.some(group => group.organizationalEntityName.toLowerCase() === value);
      return match ? null : { organizationalEntityNameInvalid: true };
    };
  }

  //------------- Customer's Drop Down -------------
  private getCustomerDisplayValue(data: CustomerCustomerGroupDropDown): string {
    return (data.customerName || '') + '##' + (data.customerIdentityNumber || '');
  }

  getCustomerDropdownLabel(data: CustomerCustomerGroupDropDown): string {
    const name = data?.customerName || '';
    const newCustomerId = data?.customerID || '';
    const tally = data?.tallyCustomerID;
    const oldRentNetId =
      tally === null || tally === undefined || tally === '' || tally === 0 || tally === '0'
        ? ''
        : tally;
    return `${name} # NewRNID: ${newCustomerId} # OldRNID: ${oldRentNetId}`;
  }

  displayCustomer = (value: string): string => {
    if (!value) {
      return '';
    }
    const match = (this.CustomerList ?? []).find(
      (customer) => this.getCustomerDisplayValue(customer) === value
    );
    return match ? this.getCustomerDropdownLabel(match) : this.getCustomerNameForSearch(value);
  };

  private getCustomerNameForSearch(value: any): string {
    const raw = (value || '').toString().trim();
    if (!raw) {
      return raw;
    }
    if (raw.includes('##')) {
      return raw.split('##')[0].trim();
    }
    return raw.split(' # ')[0].trim();
  }

  onKeyUpCustomer()
  {
    const prefix = this.getCustomerNameForSearch(this.advanceTableForm.get('customer')?.value);
    if (prefix.length < 3) {
      this.CustomerList = [];
      return;
    }
    this._generalService.getCustomerPrefix(prefix).subscribe(
      data => {
        this.CustomerList = data ?? [];
        this.advanceTableForm.controls['customer'].setValidators([
          Validators.required,
          this.customerValidator(this.CustomerList)
        ]);
        this.advanceTableForm.controls['customer'].updateValueAndValidity({ emitEvent: false });
      }
    );
  }
  private _filterCustomer(value: string): CustomerCustomerGroupDropDown[] {
    const filterValue = this.getCustomerNameForSearch(value).toLowerCase();
    if (filterValue.length < 3) {
      return [];
    }
    return (this.CustomerList ?? []).filter(data => {
      const identity = (data.customerIdentityNumber || '').toString().toLowerCase();
      return data.customerName?.toLowerCase().includes(filterValue)
        || identity.includes(filterValue)
        || this.getCustomerDisplayValue(data).toLowerCase().includes(filterValue);
    }).slice(0, 50);
  };
  getCustomerID(customerID:any, customerGroupID:any, customerGroup:any)
  {     
    this.customerID=customerID;
    this.customerGroupID = customerGroupID;
    this.customerGroup = customerGroup;
    this.customerDetailData={customerGroup:this.customerGroup,customerGroupID:this.customerGroupID}
    this.advanceTableForm.patchValue({
      customerID:this.customerID,
      state: '',
      stateID: '',
      city: '',
      cityID: '',
      pinCode: '',
      isSEZ: '',
      passengerName: '',
      passengerID: null,
      customerPersonNameID: null
    });
    this.setBillingAddressFromSelection('');
    this.stateID = null;
    this.cityID = null;
    this.CustomerPersonList = [];
    this.customerPersonNameID = null;
    this.passengerID = null;
    this.advanceTableForm.get('passengerName')?.enable({ emitEvent: false });
    
    this.clearBillToShipToSection();
    this.InitState(this.customerID);
    this.loadBillToShipToRecords(this.customerID);
   // this.fetchCustomerAddressDetails(customerID);
  }

  // Method to fetch customer address details from API
  fetchCustomerAddressDetails(customerID: any) {
    
    this.advanceTableService.getCustomerAddressFromGeneral(customerID).subscribe({
      next: (data: any) => {
        
        if (data && data.length > 0) {
          this.populateCustomerAddressData(data[0]);
        } else if (data && !Array.isArray(data)) {
          // If data is not an array but an object
          this.populateCustomerAddressData(data);
        } else {
          this.tryAlternativeCustomerAPI(customerID);
        }
      },
      error: (error) => {
        console.error('Customer address API error:', error);
        this.tryAlternativeCustomerAPI(customerID);
      }
    });
  }

  // Method to populate form with customer address data
  populateCustomerAddressData(customerDetails: any) {
    
    // Auto-populate the form fields from API response
    this.advanceTableForm.patchValue({
      state: customerDetails.state || 
             customerDetails.stateName || 
             customerDetails.customerState || 
             customerDetails.billingState || '',
             
      city: customerDetails.city || 
            customerDetails.cityName || 
            customerDetails.customerCity || 
            customerDetails.billingCity || '',
            
      pinCode: customerDetails.pinCode || 
               customerDetails.pin || 
               customerDetails.zipCode || 
               customerDetails.postalCode || ''
    });
    this.setBillingAddressFromSelection(
      customerDetails.billingAddress ||
        customerDetails.address ||
        customerDetails.customerAddress ||
        customerDetails.fullAddress ||
        ''
    );

    // Update the IDs for autocomplete
    if (customerDetails.stateID || customerDetails.state_ID) {
      this.stateID = customerDetails.stateID || customerDetails.state_ID;
      this.advanceTableForm.patchValue({stateID: this.stateID});
    }
    
    if (customerDetails.cityID || customerDetails.city_ID) {
      this.cityID = customerDetails.cityID || customerDetails.city_ID;
      this.advanceTableForm.patchValue({cityID: this.cityID});
    }
    
    this.clearAddressValidationErrors();
  }

  // Try alternative customer API as fallback
  tryAlternativeCustomerAPI(customerID: any) {
    
    this._generalService.GetCustomerFieldsBasedOnCustomerID(customerID).subscribe({
      next: (data: any) => {
        
        if (data && data.length > 0) {
          this.populateCustomerAddressData(data[0]);
        } else if (data && !Array.isArray(data)) {
          this.populateCustomerAddressData(data);
        } else {
          this.setDefaultTestData(customerID);
        }
      },
      error: (error) => {
        console.error('General customer API error:', error);
        this.setDefaultTestData(customerID);
      }
    });
  }

  // Set default test data for demonstration
  setDefaultTestData(customerID: any) {
    
    this.advanceTableForm.patchValue({
      state: 'Delhi',
      city: 'New Delhi',
      pinCode: '110001'
    });
    this.setBillingAddressFromSelection(`Customer Address for ID: ${customerID}`);
    
    this.clearAddressValidationErrors();
  }

  // Method to clear validation errors for address fields
  clearAddressValidationErrors() {
    const stateControl = this.advanceTableForm.get('state');
    const cityControl = this.advanceTableForm.get('city');
    const billingAddressControl = this.advanceTableForm.get('billingAddress');
    const pinCodeControl = this.advanceTableForm.get('pinCode');

    if (stateControl && stateControl.errors) {
      stateControl.setErrors(null);
    }
    if (cityControl && cityControl.errors) {
      cityControl.setErrors(null);
    }
    if (billingAddressControl && billingAddressControl.errors) {
      billingAddressControl.setErrors(null);
    }
    if (pinCodeControl && pinCodeControl.errors) {
      pinCodeControl.setErrors(null);
    }
  }

  // Method to clear all address fields when customer is removed
  clearAllAddressFields() {
    
    // Clear the form fields
    this.advanceTableForm.patchValue({
      state: '',
      stateID: '',
      city: '',
      cityID: '',
      pinCode: '',
      customerID: '',
      isSEZ: '',
      passengerName: '',
      passengerID: null,
      customerPersonNameID: null
    });

    // Clear the component variables
    this.customerID = null;
    this.stateID = null;
    this.cityID = null;
    this.customerGroupID = null;
    this.customerGroup = null;
    this.customerDetailData = null;
    this.CustomerPersonList = [];
    this.customerPersonNameID = null;
    this.passengerID = null;
    this.advanceTableForm.get('passengerName')?.disable({ emitEvent: false });

    this.clearBillToShipToSection();
    this.setBillingAddressFromSelection('');

    // Clear validation errors
    this.clearAddressValidationErrors();
    
  }

  customerValidator(CustomerList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = (control.value || '').toString().trim().toLowerCase();
      const match = CustomerList.some(group =>
        this.getCustomerDisplayValue(group).toLowerCase() === value
        || group.customerName?.toLowerCase() === value
      );
      return match ? null : { customerInvalid: true };
    };
  }

  //------------- New Guest Form -------------
  private applyCreatedGuest(guest: { customerPersonID: number; customerPersonName: string }): void {
    if (!guest?.customerPersonID || !guest?.customerPersonName) {
      return;
    }

    const newGuest = {
      customerPersonID: guest.customerPersonID,
      customerPersonName: guest.customerPersonName,
    };
    this.CustomerPersonList = [...(this.CustomerPersonList ?? []), newGuest];
    this.advanceTableForm.patchValue({
      passengerName: guest.customerPersonName,
      customerPersonName: guest.customerPersonName,
    });
    this.getCustomerPersonID(guest.customerPersonID);
    this.advanceTableForm.controls['passengerName'].setValidators([
      Validators.required,
      this.customerPersonTypeValidator(this.CustomerPersonList)
    ]);
    this.advanceTableForm.controls['passengerName'].updateValueAndValidity({ emitEvent: false });
  }

  personShort(): void {
    if (!this.customerID || !this.customerDetailData?.customerGroupID) {
      this.dialog.open(OpenPopUpDialogComponent, {
        width: '350px',
        hasBackdrop: true,
        panelClass: 'custom-dialog',
        data: {}
      });
      return;
    }

    const customerName = this.getCustomerNameForSearch(this.advanceTableForm.get('customer')?.value);
    const guestCustomerDetail = {
      ...this.customerDetailData,
      customerID: this.customerID,
      customerName,
    };

    const dialogRef = this.dialog.open(FormDialogComponentCustomerPerson, {
      ...this.customerPersonQuickAddDialog,
      hasBackdrop: true,
      data: {
          action: 'add',
        forCP: 'CP',
        fromGeneralBill: true,
        advanceTable: guestCustomerDetail,
        CustomerGroupID: guestCustomerDetail.customerGroupID,
        CustomerGroupName: guestCustomerDetail.customerGroup,
      }
    });

    dialogRef.afterClosed().subscribe((result) => {
      if (result?.customerPersonID && result?.customerPersonName) {
        this.applyCreatedGuest(result);
      }
    });
  }

  compareById = (a: any, b: any): boolean => {
    if (a == null && b == null) {
      return true;
    }
    if (a == null || b == null) {
      return false;
    }
    return Number(a) === Number(b);
  };

  private setBillToShipToValidators(enabled: boolean): void {
    const fields = ['headInBill', 'billToShipToStateID', 'billToShipToCityID', 'customerConfigurationBillToShipToID'];
    fields.forEach((name) => {
      const control = this.advanceTableForm.get(name);
      if (!control) {
        return;
      }
      if (enabled) {
        control.setValidators([Validators.required]);
      } else {
        control.clearValidators();
      }
      control.updateValueAndValidity({ emitEvent: false });
    });
  }

  private normalizeBillToShipToRecord(raw: any): CustomerBillToShipTo {
    return new CustomerBillToShipTo(raw);
  }

  loadBillToShipToRecords(customerID: number): void {
    if (!customerID) {
      this.clearBillToShipToSection();
      return;
    }

    this.advanceTableService.getBillToShipToForCustomer(customerID).subscribe({
      next: (data) => {
        this.billToShipToRecords = (data || [])
          .map((item) => this.normalizeBillToShipToRecord(item))
          .filter(
            (item) =>
              this.isActiveBillToShipToRecord(item) &&
              Number(item.customerID) === Number(customerID)
          );
        this.showBillToShipToSection = this.billToShipToRecords.length > 0;
        // Ship to is optional — never block save when empty / deselected.
        this.setBillToShipToValidators(false);
        if (this.showBillToShipToSection) {
          this.restoreBillToShipToSelection();
        } else {
          this.clearBillToShipToFormFields();
        }
      },
      error: () => {
        this.billToShipToRecords = [];
        this.clearBillToShipToSection();
      },
    });
  }

  private restoreBillToShipToSelection(): void {
    const selectedId = Number(
      this.advanceTableForm.get('customerConfigurationBillToShipToID')?.value ||
        this.advanceTable?.customerConfigurationBillToShipToID ||
        this.advanceTable?.CustomerConfigurationBillToShipToID ||
        0
    );
    if (!selectedId) {
      return;
    }

    const match = this.billToShipToRecords.find(
      (item) => Number(item.customerConfigurationBillToShipToID) === selectedId
    );
    if (match) {
      this.applyBillToShipToSelection(match);
      return;
    }

    this.advanceTableService.getBillToShipToById(selectedId).subscribe({
      next: (data) => {
        if (!data) {
          return;
        }
        const record = this.normalizeBillToShipToRecord(data);
        if (
          !this.billToShipToRecords.some(
            (item) =>
              Number(item.customerConfigurationBillToShipToID) ===
              Number(record.customerConfigurationBillToShipToID)
          )
        ) {
          this.billToShipToRecords = [...this.billToShipToRecords, record];
        }
        this.applyBillToShipToSelection(record);
      },
    });
  }

  private applyBillToShipToSelection(match: CustomerBillToShipTo): void {
    this.advanceTableForm.patchValue(
      {
        headInBill: match.headInBill || null,
        customerConfigurationBillToShipToID: match.customerConfigurationBillToShipToID,
      },
      { emitEvent: false }
    );
    this.buildBillToShipToStateOptions();
    if (
      match.stateID &&
      !this.billToShipToStateOptions.some((option) => option.stateID === Number(match.stateID))
    ) {
      this.billToShipToStateOptions = [
        ...this.billToShipToStateOptions,
        { stateID: Number(match.stateID), stateName: match.stateName || '' },
      ].sort((a, b) => a.stateName.localeCompare(b.stateName));
    }

    this.advanceTableForm.patchValue(
      {
        billToShipToStateID: Number(match.stateID) || null,
      },
      { emitEvent: false }
    );

    this.buildBillToShipToCityOptions();
    if (
      match.cityID &&
      !this.billToShipToCityOptions.some((option) => option.cityID === Number(match.cityID))
    ) {
      this.billToShipToCityOptions = [
        ...this.billToShipToCityOptions,
        { cityID: Number(match.cityID), cityName: match.cityName || '' },
      ].sort((a, b) => a.cityName.localeCompare(b.cityName));
    }

    this.advanceTableForm.patchValue(
      {
        billToShipToCityID: Number(match.cityID) || null,
      },
      { emitEvent: false }
    );
    this.applySelectedBillToShipToRecord(match);
  }

  clearBillToShipToSection(): void {
    this.showBillToShipToSection = false;
    this.billToShipToRecords = [];
    this.clearBillToShipToFormFields();
  }

  private clearBillToShipToFormFields(): void {
    this.billToShipToStateOptions = [];
    this.billToShipToCityOptions = [];
    this.billToShipToDisplay = {
      shipToCompany: '',
      address1: '',
      address2: '',
      pincode: '',
      gstno: '',
    };
    this.advanceTableForm.patchValue(
      {
        headInBill: null,
        billToShipToStateID: null,
        billToShipToCityID: null,
        customerConfigurationBillToShipToID: null,
      },
      { emitEvent: false }
    );
    this.setBillToShipToValidators(false);
  }

  onHeadInBillChange(): void {
    this.billToShipToStateOptions = [];
    this.billToShipToCityOptions = [];
    this.billToShipToDisplay = {
      shipToCompany: '',
      address1: '',
      address2: '',
      pincode: '',
      gstno: '',
    };
    this.advanceTableForm.patchValue(
      {
        billToShipToStateID: null,
        billToShipToCityID: null,
        customerConfigurationBillToShipToID: null,
      },
      { emitEvent: false }
    );
    this.buildBillToShipToStateOptions();
  }

  onBillToShipToStateChange(): void {
    this.billToShipToCityOptions = [];
    this.billToShipToDisplay = {
      shipToCompany: '',
      address1: '',
      address2: '',
      pincode: '',
      gstno: '',
    };
    this.advanceTableForm.patchValue(
      {
        billToShipToCityID: null,
        customerConfigurationBillToShipToID: null,
      },
      { emitEvent: false }
    );
    this.buildBillToShipToCityOptions();
  }

  onBillToShipToCityChange(): void {
    const record = this.findSelectedBillToShipToRecord();
    if (record) {
      this.applySelectedBillToShipToRecord(record);
      return;
    }

    this.billToShipToDisplay = {
      shipToCompany: '',
      address1: '',
      address2: '',
      pincode: '',
      gstno: '',
    };
    this.advanceTableForm.patchValue({ customerConfigurationBillToShipToID: null }, { emitEvent: false });
  }

  private isActiveBillToShipToRecord(item: CustomerBillToShipTo): boolean {
    const status = item?.activationStatus;
    if (status === false || status === 0 || status === '0' || status === 'false') {
      return false;
    }
    if (status === true || status === 1 || status === '1' || status === 'true') {
      return true;
    }
    // Active-only API results may omit ActivationStatus in the payload.
    return true;
  }

  private getBillToShipToRecordsForCustomerAndHeadInBill(headInBill?: string, stateID?: number): CustomerBillToShipTo[] {
    const selectedHeadInBill = (headInBill ?? this.advanceTableForm.get('headInBill')?.value ?? '').trim();
    const selectedId = Number(this.advanceTableForm.get('customerConfigurationBillToShipToID')?.value || 0);
    if (!this.customerID || !selectedHeadInBill) {
      return [];
    }

    return this.billToShipToRecords.filter((item) => {
      const isSelectedSaved =
        selectedId > 0 && Number(item.customerConfigurationBillToShipToID) === selectedId;
      if (!isSelectedSaved && !this.isActiveBillToShipToRecord(item)) {
        return false;
      }
      if (Number(item.customerID) !== Number(this.customerID)) {
        return false;
      }
      if ((item.headInBill || '').trim() !== selectedHeadInBill) {
        return false;
      }
      if (stateID && Number(item.stateID) !== Number(stateID)) {
        return false;
      }
      return true;
    });
  }

  private buildBillToShipToStateOptions(): void {
    const headInBill = (this.advanceTableForm.get('headInBill')?.value || '').trim();
    if (!this.customerID || !headInBill) {
      this.billToShipToStateOptions = [];
      return;
    }

    const stateMap = new Map<number, string>();
    this.getBillToShipToRecordsForCustomerAndHeadInBill(headInBill).forEach((item) => {
      if (Number(item.stateID) > 0) {
        stateMap.set(Number(item.stateID), item.stateName || '');
      }
    });
    this.billToShipToStateOptions = Array.from(stateMap.entries())
      .map(([stateID, stateName]) => ({ stateID, stateName }))
      .sort((a, b) => a.stateName.localeCompare(b.stateName));
  }

  private buildBillToShipToCityOptions(): void {
    const headInBill = (this.advanceTableForm.get('headInBill')?.value || '').trim();
    const stateID = Number(this.advanceTableForm.get('billToShipToStateID')?.value || 0);
    if (!this.customerID || !headInBill || !stateID) {
      this.billToShipToCityOptions = [];
      return;
    }

    const cityMap = new Map<number, string>();
    this.getBillToShipToRecordsForCustomerAndHeadInBill(headInBill, stateID).forEach((item) => {
      if (Number(item.cityID) > 0) {
        cityMap.set(Number(item.cityID), item.cityName || '');
      }
    });
    this.billToShipToCityOptions = Array.from(cityMap.entries())
      .map(([cityID, cityName]) => ({ cityID, cityName }))
      .sort((a, b) => a.cityName.localeCompare(b.cityName));
  }

  private findSelectedBillToShipToRecord(): CustomerBillToShipTo | null {
    const headInBill = (this.advanceTableForm.get('headInBill')?.value || '').trim();
    const stateID = Number(this.advanceTableForm.get('billToShipToStateID')?.value || 0);
    const cityID = Number(this.advanceTableForm.get('billToShipToCityID')?.value || 0);
    if (!this.customerID || !headInBill || !stateID || !cityID) {
      return null;
    }

    const matches = this.getBillToShipToRecordsForCustomerAndHeadInBill(headInBill, stateID).filter(
      (item) => Number(item.cityID) === cityID
    );
    return matches.length ? matches[0] : null;
  }

  private applySelectedBillToShipToRecord(record: CustomerBillToShipTo): void {
    this.billToShipToDisplay = {
      shipToCompany: record.shipToCompany || '',
      address1: record.address1 || '',
      address2: record.address2 || '',
      pincode: record.pincode || '',
      gstno: record.gstno || record.gSTNO || '',
    };
    this.advanceTableForm.patchValue(
      {
        customerConfigurationBillToShipToID: record.customerConfigurationBillToShipToID,
      },
      { emitEvent: false }
    );
    this.advanceTableForm.get('customerConfigurationBillToShipToID')?.updateValueAndValidity({ emitEvent: false });
  }

  //------------- State's Drop Down -------------
  InitState(customerID)
  {
    this._generalService.getStateForCustomer(customerID).subscribe(
      data=>
        {
          this.StateList=data;
          this.advanceTableForm.controls['state'].setValidators([Validators.required,
            this.stateValidator(this.StateList)
          ]);
          this.advanceTableForm.controls['state'].updateValueAndValidity();
          this.filteredStateOptions = this.advanceTableForm.controls['state'].valueChanges.pipe(
            startWith(""),
            map(value => this._filterState(value || ''))
          );
        }
      );
  }
  private _filterState(value: string): any {
    const filterValue = value.toLowerCase();
    // if (!value || value.length < 3) {
    //   return [];   
    // }
    return this.StateList?.filter(
      data => 
      {
        return data.geoPointName.toLowerCase().indexOf(filterValue)===0;
      }
    ); 
  };
  getStateID(geoPointID: any,geoPointName:any) 
  {
    this.stateID=geoPointID;
    this.advanceTableForm.patchValue({stateID:this.stateID});
    this.advanceTableForm.patchValue({placeOfSupply:geoPointName});
    this.InitCity(this.stateID);
    this.loadIsSEZForSelectedState();
  }

  /** Is SEZ from CustomerConfigurationInvoicing (state + city + Start/End + SEZ dates), else Is Base For Invoicing */
  loadIsSEZForSelectedState() {
    if (!this.customerID || !this.stateID) {
      this.advanceTableForm.patchValue({ isSEZ: '' });
      return;
    }

    const effectiveDate = this.getEffectiveBillDateString();
    const cityId =
      this.cityID ||
      this.advanceTableForm.get('cityID')?.value ||
      0;

    this.advanceTableService
      .getIsSEZByCustomerStateAndDate(
        this.customerID,
        this.stateID,
        effectiveDate,
        Number(cityId) > 0 ? Number(cityId) : undefined
      )
      .subscribe({
      next: (data) => {
        const flag = data?.isSEZ ?? data?.IsSEZ;
        const isSEZ = flag === true;
        this.advanceTableForm.patchValue({ isSEZ: isSEZ ? 'Yes' : 'No' });
      },
      error: () => {
        this.advanceTableForm.patchValue({ isSEZ: 'No' });
      }
    });
  }

  private getEffectiveBillDateString(): string {
    const raw =
      this.advanceTableForm.get('invoiceDate')?.value ||
      this.advanceTableForm.getRawValue()?.invoiceDate ||
      this.advanceTableForm.get('billFromDate')?.value ||
      new Date();
    const billDate = raw instanceof Date ? raw : new Date(raw);
    if (Number.isNaN(billDate.getTime())) {
      return formatDate(new Date(), 'yyyy-MM-dd', 'en-IN');
    }
    return formatDate(billDate, 'yyyy-MM-dd', 'en-IN');
  }

  stateValidator(StateLists: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value?.toLowerCase();
      const match = StateLists.some(group => group.geoPointName?.toLowerCase() === value);
      return match ? null : { stateInvalid: true };
    };
  }

  //------------- City's Drop Down -------------
  InitCity(stateID){
    this._generalService.getCityForCustomer(stateID,this.customerID).subscribe(
      data=>
      {
        this.CityList=data;
        console.log("City List:", this.CityList); // Debugging log
        this.advanceTableForm.controls['city'].setValidators([Validators.required,
          this.cityValidator(this.CityList)
        ]);
        
        this.advanceTableForm.controls['city'].updateValueAndValidity();
        this.filteredCityOptions = this.advanceTableForm.controls['city'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterCity(value || ''))
        ); 
      });
  }
  private _filterCity(value: string): any {
    const filterValue = value.toLowerCase();
    // if (!value || value.length < 3) {
    //   return [];   
    // }
    return this.CityList?.filter(
      data => 
      {
        return data.geoPointName.toLowerCase().indexOf(filterValue)===0;
      }
    );
  }
  getTitle(geoPointID: any,option) 
  {
    this.cityID=geoPointID;
    this.advanceTableForm.patchValue({
      cityID: this.cityID,
      pinCode: option.billingPin
    });
    this.setBillingAddressFromSelection(option.billingAddress);
    this.loadIsSEZForSelectedState();
  }
  cityValidator(CityList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value?.toLowerCase();
      const match = CityList.some(group => group.geoPointName.toLowerCase() === value);
      return match ? null : { cityInvalid: true };
    };
  }

  //------------- Vehicle Type Autocomplete (3+ characters) -------------
  onKeyUpVehicle()
  {
    var Prefix = this.advanceTableForm.get("vehicle").value;
    if (!Prefix || Prefix.length < 3)
    {
      this.VehicleList = [];
      this.filteredVehicleOptions = this.advanceTableForm.controls['vehicle'].valueChanges.pipe(
        startWith(""),
        map(() => [])
      );
      return;
    }
    this._generalService.GetVehicleDropDownForControlPanel(Prefix).subscribe(
      data =>
      {
        this.VehicleList = data ?? [];
        this.advanceTableForm.controls['vehicle'].setValidators([
          this.vehicleValidator(this.VehicleList)
        ]);
        this.advanceTableForm.controls['vehicle'].updateValueAndValidity();
        this.filteredVehicleOptions = this.advanceTableForm.controls['vehicle'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterVehicle(value || ''))
        );
      }
    );
  }
  private _filterVehicle(value: string): any {
    const filterValue = (value || '').toLowerCase();
    return this.VehicleList?.filter(
      data =>
      {
        return data.vehicle?.toLowerCase().includes(filterValue);
      }
    ) ?? [];
  }
  getvehicleID(vehicleID: any)
  {
    this.vehicleID = vehicleID;
    this.advanceTableForm.patchValue({
      vehicleID: this.vehicleID,
      vehicleTypeID: this.vehicleID
    });
  }
  vehicleValidator(VehicleList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value?.toLowerCase();
      if (!value) {
        return null;
      }
      const match = VehicleList.some(group => group.vehicle?.toLowerCase() === value);
      return match ? null : { vehicleInvalid: true };
    };
  }

  //------------- Duty's Type Drop Down -------------
  InitPackageType()
  {
    this._generalService.GetPackageType().subscribe(
      data=>
      {
        this.PackageTypeList=data;
        this.advanceTableForm.controls['dutyType'].setValidators([Validators.required,
          this.packageTypeValidator(this.PackageTypeList)
        ]);
        this.advanceTableForm.controls['dutyType'].updateValueAndValidity();
        this.filteredPackageTypeOptions = this.advanceTableForm.controls['dutyType'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterPackageType(value || ''))
        ); 
      });
  }
  private _filterPackageType(value: string): any {
    const filterValue = value.toLowerCase();
    return this.PackageTypeList?.filter(
      data => 
      {
        return data.packageType.toLowerCase().indexOf(filterValue)===0;
      }
    );
  }  
  getPackageTypeID(packageTypeID: any) 
  {
    this.dutyTypeID=packageTypeID;
    this.advanceTableForm.patchValue({dutyTypeID:this.dutyTypeID});    
  }
  packageTypeValidator(PackageTypeList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value?.toLowerCase();
      const match = PackageTypeList.some(group => group.packageType.toLowerCase() === value);
      return match ? null : { packageTypeInvalid: true };
    };
  }

//--------- IGST Percentage Name-----------------
InitIGSTPercentage()
{
  this._generalService.GetIGSTPercentage().subscribe(
    data=>
    {
      this.IGSTPercentageList=data;
      this.filteredIGSTPercentageOptions = this.advanceTableForm.controls['igstPercentage'].valueChanges.pipe(
        startWith(""),
        map(value => this._filterIGST(value || ''))
      ); 
    });
}
private _filterIGST(value: string): any {
  const filterValue = (value).toLowerCase();
  // if (!value || value.length < 3) {
  //     return [];   
  //   }
  return this.IGSTPercentageList.filter(
    data => 
      {
        return data.igstPercentage.toLowerCase().indexOf(filterValue)===0;
      });
}
getIGSTPercentageID(igstPercentageID:any) 
{
  this.igstPercentageID=igstPercentageID;
  //this.advanceTableForm.patchValue({igstPercentageID:this.igstPercentageID});
}

//--------- CSGST Percentage Name-----------------
InitCSGSTPercentage()
{
  this._generalService.GetCSGSTPercentage().subscribe(
    data=>
    {
      this.CSGSTPercentageList=data;
      this.filteredCSGSTPercentageOptions = this.advanceTableForm.controls['csgstPercentage'].valueChanges.pipe(
        startWith(""),
        map(value => this._filterGST(value || ''))
      ); 
    });
}
private _filterGST(value: string): any {
  const filterValue = (value).toLowerCase();
  // if (!value || value.length < 3) {
  //     return [];   
  //   }
  return this.CSGSTPercentageList.filter(
    data => 
      {
        return data.csgstPercentage.toLowerCase().indexOf(filterValue)===0;
      });
}
getcsGSTPercentageID(csgstPercentageID:any) 
{
  this.csgstPercentageID=csgstPercentageID;
  //this.advanceTableForm.patchValue({csgstPercentageID:this.csgstPercentageID});
}

  public noWhitespaceValidator(control: FormControl) 
  {
    const isWhitespace = (control.value || '').trim().length === 0;
    const isValid = !isWhitespace;
    return isValid ? null : { 'whitespace': true };
  }

  submit() 
  {
  }
  onNoClick(): void 
  {
    if(this.action==='add')
    {
      this.advanceTableForm.reset();
    }
    else if(this.action==='edit')
    {
      this.dialogRef.close();
    }
  }

  private prepareSavePayload(): any
  {
    const payload = this.advanceTableForm.getRawValue();
    if (payload.customer)
    {
      payload.customer = this.getCustomerNameForSearch(payload.customer);
    }
    if (!payload.invoiceDate)
    {
      payload.invoiceDate = new Date();
    }
    if (!payload.billFromDate)
    {
      payload.billFromDate = new Date();
    }
    if (!payload.billToDate)
    {
      payload.billToDate = new Date();
    }
    if (!payload.passengerID && payload.customerPersonNameID)
    {
      payload.passengerID = payload.customerPersonNameID;
    }
    if (!payload.ecoBillingBranchID && payload.organizationalEntityID)
    {
      payload.ecoBillingBranchID = payload.organizationalEntityID;
    }
    return payload;
  }

  public Post(): void
  {
    if(this.advanceTableForm.get('gst').value === false)
    {
      this.advanceTableForm.patchValue({igstPercentage:0});
      this.advanceTableForm.patchValue({cgstPercentage:0});
      this.advanceTableForm.patchValue({sgstPercentage:0});
      this.advanceTableForm.patchValue({gstType:null});
    }
    else if(this.advanceTableForm.get('gstType').value === 'CGSTSGST')
    {
      const csgstPercentage = Number(this.advanceTableForm.get('csgstPercentage').value);
      this.advanceTableForm.patchValue({igstPercentage:0});
      this.advanceTableForm.patchValue({cgstPercentage:Number(csgstPercentage/2)});
      this.advanceTableForm.patchValue({sgstPercentage:Number(csgstPercentage/2)});
    }
    else if(this.advanceTableForm.get('gstType').value === 'IGST')
    {
      const igstPercentage = Number(this.advanceTableForm.get('igstPercentage').value);
      this.advanceTableForm.patchValue({igstPercentage:igstPercentage});
      this.advanceTableForm.patchValue({cgstPercentage:0});
      this.advanceTableForm.patchValue({sgstPercentage:0});
    }
    this.advanceTableService.add(this.prepareSavePayload())  
    .subscribe(
    response => 
    {
      console.log(response);
      this.dialogRef.close(response.invoiceNumberWithPrefix);
      this.showNotification(
                'snackbar-success',
                'Generate Bill Main Created...!!! Invoice Number: '+ response.invoiceNumberWithPrefix,
                'bottom',
                'center'
              );
    },
    error =>
    {
      const msg = error?.error?.message || 'Operation Failed.....!!!';
      this.showNotification('snackbar-danger', msg, 'bottom', 'center');
      this._generalService.sendUpdate('GenerateBillMainAll:GenerateBillMainView:Failure');
    })
  }

  public Put(): void
  {
    if(this.advanceTableForm.get('gst').value === false)
      {
        this.advanceTableForm.patchValue({igstPercentage:0});
        this.advanceTableForm.patchValue({cgstPercentage:0});
        this.advanceTableForm.patchValue({sgstPercentage:0});
        this.advanceTableForm.patchValue({gstType:null});
      }
      else if(this.advanceTableForm.get('gstType').value === 'CGSTSGST')
      {
        const csgstPercentage = Number(this.advanceTableForm.get('csgstPercentage').value);
        this.advanceTableForm.patchValue({igstPercentage:0});
        this.advanceTableForm.patchValue({cgstPercentage:Number(csgstPercentage/2)});
        this.advanceTableForm.patchValue({sgstPercentage:Number(csgstPercentage/2)});
      }
      else if(this.advanceTableForm.get('gstType').value === 'IGST')
      {
        const igstPercentage = Number(this.advanceTableForm.get('igstPercentage').value);
        this.advanceTableForm.patchValue({igstPercentage:igstPercentage});
        this.advanceTableForm.patchValue({cgstPercentage:0});
        this.advanceTableForm.patchValue({sgstPercentage:0});
      }
    this.advanceTableService.update(this.prepareSavePayload())  
    .subscribe(
    response => 
    {
      this.dialogRef.close();
      this._generalService.sendUpdate('GenerateBillMainUpdate:GenerateBillMainView:Success');
       
    },
    error =>
    {
      const msg = error?.error?.message || 'Operation Failed.....!!!';
      this.showNotification('snackbar-danger', msg, 'bottom', 'center');
      this._generalService.sendUpdate('GenerateBillMainAll:GenerateBillMainView:Failure');
    })
  }

  public confirmAdd(): void 
  {
    if(this.action=="edit")
    {
      this.Put();
    }
    else
    {
      this.Post();
    }
  }
   showNotification(colorName, text, placementFrom, placementAlign) {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName
    });
  }
}


