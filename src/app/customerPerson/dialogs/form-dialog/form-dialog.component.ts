// @ts-nocheck
import { MAT_DIALOG_DATA, MatDialog, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { Component, ElementRef, HostListener, Inject } from '@angular/core';
import { CustomerPersonService } from '../../customerPerson.service';
import { FormControl, Validators, FormGroup, FormBuilder, ValidationErrors, ValidatorFn, AbstractControl, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { CustomerPerson } from '../../customerPerson.model';
import { ErrorStateMatcher, MAT_DATE_LOCALE } from '@angular/material/core';
import { CommonModule, formatDate } from '@angular/common';
import { GeneralService } from '../../../general/general.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatSelectModule } from '@angular/material/select';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatTooltipModule } from '@angular/material/tooltip';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatCardModule } from '@angular/material/card';
import { CustomerPersonDropDown } from '../../customerPersonDropDown.model';
import { CurrencyDropDown } from 'src/app/general/currencyDropDown.model';
import { QualificationDropDown } from 'src/app/general/qualificationDropDown.model';
import { SalutationDropDown } from 'src/app/salutation/salutationDropDown.model';
import { CustomerDesignationDropDown } from 'src/app/customerDesignation/customerDesignationDropDown.model';
import { CustomerDepartmentDropDown } from 'src/app/customerDepartment/customerDepartmentDropDown.model';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { CustomerDropDown } from 'src/app/customer/customerDropDown.model';
import { Router } from '@angular/router';
import { CustomerDepartment } from 'src/app/customerDepartment/customerDepartment.model';
import { CustomerDesignation } from 'src/app/customerDesignation/customerDesignation.model';
//import { FormDialogComponentCustomerDepartment } from 'src/app/customerDepartment/dialogs/form-dialog/form-dialog.component';
//import { FormDialogComponentCustomerDesignation } from 'src/app/customerDesignation/dialogs/form-dialog/form-dialog.component';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormDialogComponentCustomerDepartment } from 'src/app/customerDepartment/dialogs/form-dialog/form-dialog.component';
import { FormDialogComponentCustomerDesignation } from 'src/app/customerDesignation/dialogs/form-dialog/form-dialog.component';
import { ConfirmPasswordValidator } from './confirm-password.validator';
import { CountryCodeDropDown } from 'src/app/general/countryCodeDropDown.model';
import { HttpErrorResponse } from '@angular/common/http';

export class ShowOnInvalidErrorStateMatcher implements ErrorStateMatcher {
  isErrorState(control: FormControl | null): boolean {
    return !!(control && control.invalid);
  }
}

@Component({
  standalone: true,
  selector: 'app-customerperson-form-dialog',
  templateUrl: './form-dialog.component.html',
  styleUrls: ['./form-dialog.component.scss'],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatAutocompleteModule,
    MatSelectModule,
    MatButtonModule,
    MatIconModule,
    MatProgressSpinnerModule,
    MatTooltipModule,
    MatCheckboxModule,
    MatCardModule,
  ],
  providers: [
    { provide: MAT_DATE_LOCALE, useValue: 'en-GB' },
    { provide: ErrorStateMatcher, useClass: ShowOnInvalidErrorStateMatcher }
  ]
})

export class FormDialogComponentCustomerPerson 
{
  action: string;
  dialogTitle: string;
  advanceTableForm: FormGroup;
  advanceTable: CustomerPerson;
  advanceTableCustomerDepartment: CustomerDepartment | null;
  advanceTableCustomerDesignation: CustomerDesignation | null;
  public isSaving: boolean = false; 
  saveDisabled:boolean=true;
  public SalutationList?: SalutationDropDown[] = [];
  filteredSalutationOptions: Observable<SalutationDropDown[]>;

  public CustomerList?: any[] = [];
  filteredCustomerOptions: Observable<CustomerDropDown[]>;

  salutation: FormControl = new FormControl();
  public CountryCodeList?: CountryCodeDropDown[] = [];
  filteredCountryCodeOptions: Observable<CountryCodeDropDown[]>;
  filteredCountryCodesOptions: Observable<CountryCodeDropDown[]>;
  filteredMobileCodeOptions: Observable<CountryCodeDropDown[]>;
  public CustomerDesignationList?: CustomerDesignationDropDown[] = [];
  filteredDesignationOptions: Observable<CustomerDesignationDropDown[]>;
  searchDesignationBy: FormControl = new FormControl();
  public CustomerDepartmentList?: CustomerDepartmentDropDown[] = [];
  filteredDepartmentOptions: Observable<CustomerDepartmentDropDown[]>;
  searchDepartmentBy: FormControl = new FormControl();

  image: any;
  fileUploadEl: any;
  CustomerGroupName: any;
  salutationID: any;
  customerDesignationID: any;
  customerDepartmentID: any;
  customerID: any;
  CustomerGroupID: any;
  someAction: any;
  fromGeneralBill = false;
  reservationID: any;

  /** New Passenger (CP) and Create new Booker (CB) — same compact popup from booking. */
  get isReservationQuickAdd(): boolean {
    return this.someAction === 'CP' || this.someAction === 'CB';
  }
  public formGroup: FormGroup;

  referenceID: number;
  type: string="CustomerPerson";
  public showPassword = false;
  public showConfirmPassword = false;
  public isPasswordLoading = false;
  PrimaryMobile: any;

  private sanitizeNullableText(value: any): string {
    if (value === null || value === undefined) {
      return '';
    }
    const text = String(value).trim();
    return text.toLowerCase() === 'null' ? '' : text;
  }

  constructor(
  public dialogRef: MatDialogRef<FormDialogComponentCustomerPerson>, 
  public dialog: MatDialog,
  private snackBar: MatSnackBar,
  @Inject(MAT_DIALOG_DATA) public data: any,
  public advanceTableService: CustomerPersonService,
    private fb: FormBuilder,
    private el: ElementRef,
    public router:Router,
  public _generalService:GeneralService)
  {
        // Set the defaults
        
        this.action = data.action;
        this.someAction = data.forCP;
        this.fromGeneralBill = data.fromGeneralBill === true;
        this.reservationID = data.reservationID ?? data.ReservationID ?? null;
        if (Number(this.reservationID) > 0) {
          try {
            sessionStorage.setItem('audit_reservationId', String(this.reservationID));
          } catch {}
        }
        if (this.action === 'edit') 
        {
          this.CustomerGroupID=data.CustomerGroupID;
          this.CustomerGroupName=data.CustomerGroupName;
          this.PrimaryMobile=data.PrimaryMobile;
          this.dialogTitle ='Customer Person for';       
          this.advanceTable = data.advanceTable;
          this.customerID = this.advanceTable.customerID;

          // Fallback for list APIs that send phone instead of primaryMobile
          if (!this.advanceTable.primaryMobile && data?.advanceTable?.phone) {
            this.advanceTable.primaryMobile = data.advanceTable.phone;
          }

          this.advanceTable.primaryMobile = this.sanitizeNullableText(this.advanceTable.primaryMobile);
          this.advanceTable.secondaryMobile1 = this.sanitizeNullableText(this.advanceTable.secondaryMobile1);
          this.advanceTable.secondaryMobile2 = this.sanitizeNullableText(this.advanceTable.secondaryMobile2);

           this.advanceTableForm = this.createContactForm();
      
          this.referenceID=this.advanceTable.customerPersonID;
          this.salutation.setValue(this.advanceTable.salutation)
          this.searchDesignationBy.setValue(this.advanceTable.customerDesignation)
          // this.CustomerGroupID=data.CustomerGroupID;
          // this.CustomerGroupName=data.CustomerGroupName;
          this.advanceTableForm.controls['primaryMobile'].setValue(this.advanceTable.primaryMobile);
          if (this.advanceTable.primaryMobile) {
            const mobileParts = this.advanceTable.primaryMobile.split('-');
            if (mobileParts.length > 1) {
              const countryCode = '+' + '' + mobileParts[0];
              this.advanceTable.countryCode = countryCode;
              const primaryMobile = mobileParts.slice(1).join('-');
              this.advanceTable.primaryMobile = primaryMobile;
            } else {
              this.advanceTable.countryCode = '+91';
              this.advanceTable.primaryMobile = this.advanceTable.primaryMobile;
            }
        }
        if (this.advanceTable.secondaryMobile1) {
          const mobileParts = this.advanceTable.secondaryMobile1.split('-');
          if (mobileParts.length > 1) {
            const countryCodes = '+' + '' + mobileParts[0];
            this.advanceTable.countryCodes = countryCodes;
            const secondaryMobile1 = mobileParts.slice(1).join('-');
            this.advanceTable.secondaryMobile1 = secondaryMobile1;
          }
      }
      if (this.advanceTable.secondaryMobile2) {
        const mobileParts = this.advanceTable.secondaryMobile2.split('-');
        if (mobileParts.length > 1) {
          const mobileCode = '+' + '' + mobileParts[0];
          this.advanceTable.mobileCode = mobileCode;
          const secondaryMobile2 = mobileParts.slice(1).join('-');
          this.advanceTable.secondaryMobile2 = secondaryMobile2;
        }
    }

        } 
        else if (this.action === 'add')
        {
          this.dialogTitle = this.fromGeneralBill ? 'New Guest' : 'Customer Person for';
          this.advanceTable = new CustomerPerson({});
          this.advanceTable.activationStatus=true;
          this.advanceTable.maskMobileNumber=false;
          this.advanceTable.isPostPickUpCallAllowed=false;
          this.advanceTable.sendSMSWhatsApp=true;
          this.advanceTable.reservationConfirmationWhatsApp=false;
          this.advanceTable.sendEmail=true;
          this.advanceTable.preferAppBasedDriver=this.fromGeneralBill ? false : true;
          if (this.fromGeneralBill) {
            this.advanceTable.importance = 'General';
            this.advanceTable.allowLoginToCDP = false;
            this.advanceTable.allowLoginToCustomerApp = false;
            this.advanceTable.loyalGuest = false;
            this.advanceTable.isPassenger = true;
          }
          if (data.forCP === 'CP' || data.forCP === 'CB') {
            this.customerID = data.advanceTable.customerID;
            this.advanceTable.customerName = data.advanceTable.customerName;
            this.advanceTable.customerGroupID = data.advanceTable.customerGroupID;
            this.CustomerGroupName = data.advanceTable.customerGroup;
            if (data.forCP === 'CB') {
              this.advanceTable.isBooker = true;
              this.advanceTable.isPassenger = false;
            }
            this.advanceTableForm = this.createContactForm();
          }
         
        }
        
        this.advanceTableForm = this.createContactForm();
        if (this.someAction === 'CP' || this.someAction === 'CB') {
          this.CustomerGroupID = data.advanceTable.customerGroupID;
          this.CustomerGroupName = data.advanceTable.customerGroup;
        }
        if(!data.advanceTable)
        {
          this.CustomerGroupID=data.CustomerGroupID;
          this.CustomerGroupName=data.CustomerGroupName;
        }
  }
  public ngOnInit(): void
  {
    if (this.someAction === 'CP' || this.someAction === 'CB') {
      this.advanceTableForm.controls['customerName'].disable();
    }
    if (this.fromGeneralBill) {
      this.advanceTableForm.patchValue({
        importance: 'General',
        allowLoginToCDP: false,
        allowLoginToCustomerApp: false,
        loyalGuest: false,
        maskMobileNumber: false,
        activationStatus: true,
        preferAppBasedDriver: false,
        isPassenger: true,
        isBooker: false,
        isAdmin: false,
        isContactPerson: false,
      });
    }
    this.applyQuickAddHiddenDefaults();
    this.updateCustomerDesignationValidators();
    this.InitCustomer();
    this.InitSalutation();
    if (!this.fromGeneralBill) {
      this.InitCustomerDesignation();
      this.InitCustomerDepartment();
    }
    this.InitCountryISDCode();
    if (!this.fromGeneralBill) {
      this.InitCountryISDCodes();
      this.InitCountryMobileCode();
    }
    if (this.action === 'edit' && this.referenceID) {
      this.loadPassword();
    }
  }

  public loadPassword() {
    this.isPasswordLoading = true;
    this.advanceTableService.getPassword(this.referenceID, this.type).subscribe(
      (data: any) => {
        this.isPasswordLoading = false;
        if (this.advanceTableForm.get('password')?.dirty || this.advanceTableForm.get('confirmPassword')?.dirty) {
          return;
        }
        const pass = this.extractLoadedPassword(data);
        this.advanceTable.password = pass;
        this.advanceTable.confirmPassword = pass;
        this.advanceTableForm.patchValue(
          { password: pass, confirmPassword: pass },
          { emitEvent: false }
        );
        this.advanceTableForm.get('password')?.updateValueAndValidity();
        this.advanceTableForm.get('confirmPassword')?.updateValueAndValidity();
      },
      (error: HttpErrorResponse) => {
        this.isPasswordLoading = false;
        console.error('Failed to load password:', error?.message ?? error);
        this.showNotification(
          'snackbar-warning',
          'Unable to load the saved password. Leave Password blank to keep the existing one.',
          'bottom',
          'center'
        );
      }
    );
  }

  private showPasswordWarning(response: any): boolean {
    const warning = response?.passwordWarning ?? response?.PasswordWarning;
    if (!warning) {
      return false;
    }
    this.snackBar.open(warning, '', {
      duration: 6000,
      verticalPosition: 'bottom',
      horizontalPosition: 'center',
      panelClass: 'snackbar-warning'
    });
    return true;
  }

  private extractLoadedPassword(data: any): string {
    if (data == null) {
      return '';
    }

    let pass = typeof data === 'string' ? data : (data.password ?? data.Password ?? '');
    if (pass == null) {
      return '';
    }

    pass = String(pass).trim();
    if (pass.startsWith('"') && pass.endsWith('"')) {
      try {
        const parsed = JSON.parse(pass);
        if (typeof parsed === 'string') {
          return parsed;
        }
      } catch {
        return pass.slice(1, -1);
      }
    }
    return pass;
  }
  
  InitCustomer(){
    const customerGroupId = this.data?.CustomerGroupID ?? this.CustomerGroupID;
    if (!customerGroupId) {
      return;
    }
    this._generalService.GetCustomersForCP(customerGroupId).subscribe
    (
      data=>{
        this.CustomerList = this.normalizeCustomerList(data);
        this.advanceTableForm.controls['customerName'].setValidators([Validators.required,
          this.customerValidator(this.CustomerList)
        ]);
        this.advanceTableForm.controls['customerName'].updateValueAndValidity();
      
        this.filteredCustomerOptions = this.advanceTableForm.controls["customerName"].valueChanges.pipe(
          startWith(""),
          map(value => this._filterCustomer(value || ''))
        );
        this.advanceTableForm.controls['customerName'].valueChanges.subscribe(() => {
          this.updatePrimaryEmailValidators();
        });
        this.updatePrimaryEmailValidators();
      }
    );
  }
  private _filterCustomer(value: string): any {
    const filterValue = value.toLowerCase();
    if (!value || value.length < 3)
     {
        return [];   
      }
    return this.CustomerList?.filter(
      data => 
      {
        return data.customerName.toLowerCase().includes(filterValue);
      }
    );
  }
  OnCustomerSelect(selectedCustomer: string)
  {
    const CustomerName = this.CustomerList.find(
      data => data.customerName === selectedCustomer
    );
    if (CustomerName) 
    {
      this.getCustomerID(CustomerName.customerID);
    }
    else
    {
      this.updatePrimaryEmailValidators();
    }
  }  

  private normalizeCustomerList(customers: any[]): any[] {
    return (customers || []).map((customer) => ({
      ...customer,
      customerID: customer.customerID ?? customer.CustomerID,
      customerName: customer.customerName ?? customer.CustomerName,
      isCPEmailMandatry: this.readCpEmailMandatoryFlag(customer),
      isCPEmailIDMandatory: this.readCpEmailMandatoryFlag(customer),
    }));
  }

  private readCpEmailMandatoryFlag(source: any): boolean | null {
    const value = source?.isCPEmailMandatry ?? source?.IsCPEmailMandatry
      ?? source?.isCPEmailIDMandatory ?? source?.IsCPEmailIDMandatory;
    if (value === true || value === false) {
      return value;
    }
    if (value === 1) {
      return true;
    }
    if (value === 0) {
      return false;
    }
    if (typeof value === 'string') {
      const normalized = value.trim().toLowerCase();
      if (normalized === 'true' || normalized === '1' || normalized === 'yes') {
        return true;
      }
      if (normalized === 'false' || normalized === '0' || normalized === 'no') {
        return false;
      }
    }
    return null;
  }
  getCustomerID(customerID: any) 
  {
    this.customerID=customerID;
    this.updatePrimaryEmailValidators();
  }

  private resolveSelectedCustomer(): any {
    const id = this.customerID || this.advanceTableForm?.get('customerID')?.value;
    if (id && this.CustomerList?.length) {
      const byId = this.CustomerList.find((data) => this.sameCustomerId(data.customerID, id));
      if (byId) {
        return byId;
      }
    }
    const name = this.advanceTableForm?.get('customerName')?.value;
    if (name && this.CustomerList?.length) {
      return this.CustomerList.find((data) => data.customerName === name);
    }
    return null;
  }

  private sameCustomerId(left: any, right: any): boolean {
    const leftId = Number(left);
    const rightId = Number(right);
    return Number.isFinite(leftId) && Number.isFinite(rightId) && leftId > 0 && leftId === rightId;
  }

  private isCustomerCpEmailMandatory(customer?: any): boolean {
    return this.readCpEmailMandatoryFlag(customer) === true;
  }

  private trimPrimaryEmailControl(): void {
    const control = this.advanceTableForm?.get('primaryEmail');
    if (!control || control.value == null) {
      return;
    }
    const trimmed = String(control.value).trim();
    if (trimmed !== control.value) {
      control.setValue(trimmed, { emitEvent: false });
    }
  }

  updatePrimaryEmailValidators(): void {
    const control = this.advanceTableForm?.get('primaryEmail');
    if (!control) {
      return;
    }
    const customer = this.resolveSelectedCustomer();
    if (this.isCustomerCpEmailMandatory(customer)) {
      control.setValidators([Validators.required, Validators.email]);
    } else {
      control.setValidators([Validators.email]);
    }
    control.updateValueAndValidity({ emitEvent: false });
  }

  customerValidator(CustomerList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = (control.value || '').toString().trim();
      if (!value) {
        return null;
      }
      const match = CustomerList?.some(group => group.customerName?.toLowerCase() === value.toLowerCase());
      return match ? null : { customerInvalid: true };
    };
  }

  salutationValidator(SalutationList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = (control.value || '').toString().trim();
      if (!value) {
        return null;
      }
      const match = SalutationList?.some(group => group.salutation?.toLowerCase() === value.toLowerCase());
      return match ? null : { salutationInvalid: true };
    };
  }

  InitSalutation(){
    this._generalService.GetSalutations().subscribe
    (
      data=>{
        this.SalutationList=data;
        this.advanceTableForm.controls['salutation'].setValidators([Validators.required,
          this.salutationValidator(this.SalutationList)
        ]);
        this.advanceTableForm.controls['salutation'].updateValueAndValidity();
        this.filteredSalutationOptions = this.salutation.valueChanges.pipe(
          startWith(""),
          map(value => this._filterSalutation(value || ''))
        ); 
      }
    );
  }
  private _filterSalutation(value: string): any {
    const filterValue = value.toLowerCase();
    return this.SalutationList.filter(
      data => 
      {
        return data.salutation.toLowerCase().includes(filterValue);
      });
  }
  OnSalutationSelect(selectedSalutation: string)
  {
    const SalutationName = this.SalutationList.find(
      data => data.salutation === selectedSalutation
    );
    if (selectedSalutation) 
    {
      this.getTitles(SalutationName.salutationID);
    }
  }
  getTitles(salutationID: any) {
    this.salutationID=salutationID;
  }

  // InitCountryISDCode(){
  //   this._generalService.GetCountryCode().subscribe
  //   (
  //     data=>{
  //       this.CountryCodeList=data;
  //     }
  //   );
  // }

  InitCountryISDCode(){
    this._generalService.GetCountryCodes().subscribe
    (
      data=>{
        this.CountryCodeList=data;
        this.filteredCountryCodeOptions = this.advanceTableForm.controls['countryCode'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterCountryCode(value || ''))
        ); 
      }
    );
  }
  private _filterCountryCode(value: string): any {
    const filterValue = value.toLowerCase();
    return this.CountryCodeList.filter(
      customer => 
      {
        return customer.icon.toLowerCase().indexOf(filterValue)===0 || customer.countryISOCode.toLowerCase().indexOf(filterValue)===0 || customer.countryISDCode.toLowerCase().indexOf(filterValue)===0;
      }
    );
  }

  InitCountryISDCodes(){
    this._generalService.GetCountryCodes().subscribe
    (
      data=>{
        this.CountryCodeList=data;
        this.filteredCountryCodesOptions = this.advanceTableForm.controls['countryCodes'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterCountryCodes(value || ''))
        ); 
      }
    );
  }
  private _filterCountryCodes(value: string): any {
    const filterValue = value.toLowerCase();
    return this.CountryCodeList.filter(
      customer => 
      {
        return customer.icon.toLowerCase().indexOf(filterValue)===0 || customer.countryISOCode.toLowerCase().indexOf(filterValue)===0 || customer.countryISDCode.toLowerCase().indexOf(filterValue)===0;
      }
    );
  }
  
  InitCountryMobileCode(){
    this._generalService.GetCountryCodes().subscribe
    (
      data=>{
        this.CountryCodeList=data;
        this.filteredMobileCodeOptions = this.advanceTableForm.controls['mobileCode'].valueChanges.pipe(
          startWith(""),
          map(value => this._filterCountryMobileCode(value || ''))
        ); 
      }
    );
  }
  private _filterCountryMobileCode(value: string): any {
    const filterValue = value.toLowerCase();
    return this.CountryCodeList.filter(
      customer => 
      {
        return customer.icon.toLowerCase().indexOf(filterValue)===0 || customer.countryISOCode.toLowerCase().indexOf(filterValue)===0 || customer.countryISDCode.toLowerCase().indexOf(filterValue)===0;
      }
    );
  }
  onCountryCodeSelected(event: any): void {
    // Set the form control value to the selected country's ISD code
    this.advanceTableForm.patchValue({ countryCode: event.option.value });
    
  }
  onCountryCode(event: any): void {
    // Set the form control value to the selected country's ISD code
   
    this.advanceTableForm.patchValue({ countryCodes: event.option.value });
   
  }

  onCountryCodeMobile(event: any): void {
    // Set the form control value to the selected country's ISD code
   
    this.advanceTableForm.patchValue({ mobileCode: event.option.value });
  }
  InitCustomerDesignation(){
    this._generalService.GetCustomerDesignationBasedOnCG(this.CustomerGroupID).subscribe
    (
      data=>{
        this.CustomerDesignationList=data;
        this.filteredDesignationOptions = this.advanceTableForm.controls['customerDesignation'].valueChanges.pipe(
          startWith(""),
          map(value => this._filtercustomerDesignation(value || ''))
        ); 
      }
    );
  }

  private _filtercustomerDesignation(value: string): any {
    const filterValue = value.toLowerCase();
    // if (!value || value.length < 3)
    //  {
    //     return [];   
    //   }
    return this.CustomerDesignationList?.filter(
      data => 
      {
        return data.customerDesignation.toLowerCase().includes(filterValue);
      }
    );
  }
  OncustomerDesignationSelect(selectedCustomer: string)
  {
    const customerDesignation = this.CustomerDesignationList.find(
      data => data.customerDesignation === selectedCustomer
    );
    if (customerDesignation) 
    {
      this.getDesignation(customerDesignation.customerDesignationID);
    }
  }  
  getDesignation(customerDesignationID: any) 
  {
    this.customerDesignationID=customerDesignationID;
    this.advanceTableForm.patchValue({customerDesignationID:this.customerDesignationID});
  }
  onImportanceChange(event: any): void {
    // Reset the values of the controls when Importance is changed
    this.advanceTableForm.controls['customerDesignationID'].setValue(0);
    this.advanceTableForm.controls['customerDesignation'].setValue('');
    this.updateCustomerDesignationValidators();
  }
  
  InitCustomerDepartment(){
    this._generalService.GetCustomerDepartmentBasedOnCG(this.CustomerGroupID).subscribe
    (
      data=>{
        this.CustomerDepartmentList=data;
       
      }
    );
  }
 
  formControl = new FormControl('', 
  [
    Validators.required
    // Validators.email,
  ]);
  getErrorMessage() 
  {
      return this.formControl.hasError('required')
      ? 'Required field'
      : this.formControl.hasError('email')
      ? 'Not a valid email'
      : '';
  }
  markAsTouched(controlName: string) {
    this.advanceTableForm.controls[controlName].markAsTouched();
  }
  createContactForm(): FormGroup 
  {
    return this.fb.group(
    {
      customerPersonID: [this.advanceTable?.customerPersonID],
      customerGroupID: [this.advanceTable.customerGroupID],
      customerID: [this.advanceTable.customerID],
     oldRentNetID: [
  (this.advanceTable.oldRentNetID && this.advanceTable.oldRentNetID !== 0) ? this.advanceTable.oldRentNetID : null,
  [Validators.pattern('^[0-9]+$')]
],
      confirmPassword:[this.advanceTable.confirmPassword],
      password:[this.advanceTable.password],
      customerName: [this.advanceTable.customerName, [Validators.required]],
      salutationID: [this.advanceTable.salutationID],
      salutation:[this.advanceTable.salutation, [Validators.required]],
      customerPersonName: [this.advanceTable.customerPersonName, [Validators.required]],
      gender: [this.advanceTable.gender, [Validators.required]],
      importance: [this.advanceTable.importance, [Validators.required]],
      primaryEmail: [this.advanceTable.primaryEmail],
      billingEmail: [this.advanceTable.billingEmail],
      primaryMobile: [this.sanitizeNullableText(this.advanceTable.primaryMobile)],
      secondaryMobile1: [this.sanitizeNullableText(this.advanceTable.secondaryMobile1)],
      secondaryMobile2: [this.sanitizeNullableText(this.advanceTable.secondaryMobile2)],
      isContactPerson: [this.advanceTable.isContactPerson, [Validators.required]],
      isBooker: [this.advanceTable.isBooker, [Validators.required]],
      isPassenger: [this.advanceTable.isPassenger, [Validators.required]],
      isAdmin: [this.advanceTable.isAdmin, [Validators.required]],
      maskMobileNumber: [this.advanceTable.maskMobileNumber, [Validators.required]],
      isPostPickUpCallAllowed: [this.advanceTable.isPostPickUpCallAllowed ?? false],
      isFeedbackEmailAllowed: [
        this.advanceTable.isFeedbackEmailAllowed === true || this.advanceTable.isFeedbackEmailAllowed === false
          ? this.advanceTable.isFeedbackEmailAllowed
          : ''
      ],
      sendSMSWhatsApp: [this.advanceTable.sendSMSWhatsApp, [Validators.required]],
      reservationConfirmationWhatsApp: [this.advanceTable.reservationConfirmationWhatsApp === true, [Validators.required]],
      sendEmail: [this.advanceTable.sendEmail, [Validators.required]],
      employeeCode: [this.advanceTable.employeeCode],
      costCenter: [this.advanceTable.costCenter],
      isSecurityGuard: [this.toIsSecurityGuardSelectValue(
        this.advanceTable?.isSecurityGuard ?? this.advanceTable?.IsSecurityGuard
      )],
      customerDesignationID: [this.advanceTable.customerDesignationID],
      customerDesignation: [this.advanceTable.customerDesignation],
      customerDepartmentID: [this.advanceTable.customerDepartmentID],
      preferAppBasedDriver: [this.advanceTable.preferAppBasedDriver, [Validators.required]],
      activationStatus: [this.advanceTable.activationStatus, [Validators.required]],
      loyalGuest: [this.advanceTable.loyalGuest, [Validators.required]],
      isDefaultForIntegrationRequest:[this.advanceTable.isDefaultForIntegrationRequest, [Validators.required]],
      allowLoginToCDP: [this.advanceTable.allowLoginToCDP, [Validators.required]],
      allowLoginToCustomerApp: [this.advanceTable.allowLoginToCustomerApp, [Validators.required]],
      countryCode:['+91', [Validators.required]],
      countryCodes:['+91'],
      mobileCode:['+91'],
    },
      {
        validator: ConfirmPasswordValidator("password", "confirmPassword")
      }
      );
    
  }

  public noWhitespaceValidator(control: FormControl) {
    const isWhitespace = (control.value || '').trim().length === 0;
    const isValid = !isWhitespace;
    return isValid ? null : { 'whitespace': true };
}

  submit() 
  {
    // emppty stuff
  }
  reset(): void 
  {
    this.advanceTableForm.reset();
    this.advanceTableForm.patchValue({ isFeedbackEmailAllowed: '' });
  }
  onNoClick()
  {
    this.dialogRef.close();
    this.ImagePath="";
  }
  // public Post(): void
  // {
  //   const phone1 = this.advanceTableForm.get('countryCode').value;
  //   const phone2 = this.advanceTableForm.get('primaryMobile').value;
  //   const countryCode = phone1.split('+')[1];
  //   const primaryMobile =countryCode+'-'+phone2

  //   const phone3 = this.advanceTableForm.get('countryCodes').value;
  //   const phone4 = this.advanceTableForm.get('secondaryMobile1').value;
  //   const countryCodes = phone3.split('+')[1];
  //   const secondaryMobile1 =countryCodes+'-'+phone4

  //   const phone5 = this.advanceTableForm.get('mobileCode').value;
  //   const phone6 = this.advanceTableForm.get('secondaryMobile2').value;
  //   const mobileCode = phone5.split('+')[1];
  //   const secondaryMobile2 =mobileCode+'-'+phone6

  //   this.advanceTableForm.patchValue({primaryMobile:primaryMobile});
  //   this.advanceTableForm.patchValue({secondaryMobile1:secondaryMobile1});
  //   this.advanceTableForm.patchValue({secondaryMobile2:secondaryMobile2});
  //   this.advanceTableForm.patchValue({customerGroupID:this.CustomerGroupID});
  //   this.advanceTableForm.patchValue({salutationID:this.salutationID});
  //   this.advanceTableForm.patchValue({customerID:this.customerID});
  //   if( this.someAction === 'CP')
  //     {
  //       this.advanceTableForm.patchValue({isContactPerson:false});
  //       this.advanceTableForm.patchValue({isBooker:false});
  //       this.advanceTableForm.patchValue({isPassenger:true});
  //       this.advanceTableForm.patchValue({isAdmin:false});
  //       this.advanceTableForm.patchValue({maskMobileNumber:false});
  //       this.advanceTableForm.patchValue({sendSMSWhatsApp:false});
  //       this.advanceTableForm.patchValue({sendEmail:false});
  //       this.advanceTableForm.patchValue({preferAppBasedDriver:false});
  //       this.advanceTableForm.patchValue({loyalGuest:false});
  //       this.advanceTableForm.patchValue({password:null});
  //       this.advanceTableForm.patchValue({confirmPassword:null});
  //       this.advanceTableForm.patchValue({isDefaultForIntegrationRequest:false});
  //   }

  //   this.advanceTableService.add(this.advanceTableForm.getRawValue())  
  //   .subscribe(
  //   response => 
  //   {
  //       if(response.status === "Failure") {
  //         this.showNotification(
  //           'snackbar-danger',
  //           response.message,
  //           'bottom',
  //           'center'
  //         );
  //         this.saveDisabled = true;
  //         this.isSaving = false;
  //         return;
  //       }
  //       this.dialogRef.close();
  //       // this._generalService.sendUpdate('CustomerPersonCreate:CustomerPersonView:Success');//To Send Updates  
  //       // this.saveDisabled = true;
  //       if(this.someAction==='CP')
  //       {
  //         this.saveDisabled = true;
  //         this.showNotification(
  //           'snackbar-success',
  //           'Customer Person Created...!!!',
  //           'bottom',
  //           'center'
  //         );
  //       }
  //       //  else(this.someAction==='Failure.Duplicate Name and Mobile No Found')
  //       // {
  //       //   this.saveDisabled = true;
  //       //   this.showNotification(
  //       //     'snackbar-success',
  //       //     'Customer Person Created...!!!',
  //       //     'bottom',
  //       //     'center'
  //       //   );
  //       // }
  //   },
  //   error =>
  //   {
  //     if (error.error && error.error.isDuplicate) {
  //       // Show duplicate error in snackbar
  //       this.showNotification(
  //         'snackbar-warning',
  //         error.error.message || 'Duplicate record found',
  //         'bottom',
  //         'center'
  //       );
  //     } else if(this.someAction==='CP')
  //     {
  //       this.saveDisabled = true;
  //       this.showNotification(
  //         'snackbar-danger',
  //         'Operation Failed.....!!!',
  //         'bottom',
  //         'center'
  //       );
  //     }
  //     this._generalService.sendUpdate('CustomerPersonAll:CustomerPersonView:Failure');//To Send Updates  
  //     this.saveDisabled = true;
  //   }
  // )
  // }

public Post(): void {
  this.trimPrimaryEmailControl();
  this.updatePrimaryEmailValidators();
  if (this.isCustomerCpEmailMandatory(this.resolveSelectedCustomer())) {
    const email = (this.advanceTableForm.get('primaryEmail')?.value || '').toString().trim();
    if (!email) {
      this.advanceTableForm.get('primaryEmail')?.setErrors({ required: true });
      this.advanceTableForm.get('primaryEmail')?.markAsTouched();
      this.showNotification('snackbar-warning', 'Primary Email is required', 'bottom', 'center');
      this.isSaving = false;
      return;
    }
  }

  // Helper function to format phone numbers with country code safely
  const formatPhone = (countryCodeControl: string, phoneControl: string): string => {
    const codeValue = this.advanceTableForm.get(countryCodeControl)?.value || '';
    let phoneValue = this.advanceTableForm.get(phoneControl)?.value || '';

    // Avoid double formatting if already in "code-number" format
    if (phoneValue && /^\d{1,4}-/.test(phoneValue)) {
      return phoneValue; // Already formatted
    }

    const code = codeValue.includes('+') ? codeValue.split('+')[1] : codeValue;
    return code && phoneValue ? `${code}-${phoneValue}` : phoneValue;
  };

  // Patch formatted phone numbers only if needed
  const resolvedSalutationId =
    this.salutationID ??
    this.advanceTableForm.get('salutationID')?.value ??
    this.advanceTable?.salutationID;
  const resolvedCustomerId =
    this.customerID ??
    this.advanceTableForm.get('customerID')?.value ??
    this.advanceTable?.customerID;
  const resolvedCustomerGroupId =
    this.CustomerGroupID ??
    this.advanceTableForm.get('customerGroupID')?.value ??
    this.advanceTable?.customerGroupID;

  this.advanceTableForm.patchValue({
    primaryMobile: formatPhone('countryCode', 'primaryMobile'),
    secondaryMobile1: formatPhone('countryCodes', 'secondaryMobile1'),
    secondaryMobile2: formatPhone('mobileCode', 'secondaryMobile2'),
    customerGroupID: resolvedCustomerGroupId,
    salutationID: resolvedSalutationId,
    customerID: resolvedCustomerId
  });

  // Reservation quick-add: CP = passenger, CB = booker
  if (this.someAction === 'CP') {
    const cpDefaults: any = {
      isContactPerson: false,
      isBooker: false,
      isPassenger: true,
      isAdmin: false,
      maskMobileNumber: false,
      sendSMSWhatsApp: true,
      reservationConfirmationWhatsApp: false,
      sendEmail: true,
      preferAppBasedDriver: false,
      loyalGuest: false,
      password: null,
      confirmPassword: null,
      isDefaultForIntegrationRequest: false
    };
    if (this.fromGeneralBill) {
      cpDefaults.importance = 'General';
      cpDefaults.allowLoginToCDP = false;
      cpDefaults.allowLoginToCustomerApp = false;
    }
    this.advanceTableForm.patchValue(cpDefaults);
  } else if (this.someAction === 'CB') {
    this.advanceTableForm.patchValue({
      isContactPerson: false,
      isBooker: true,
      isPassenger: false,
      isAdmin: false,
      maskMobileNumber: false,
      sendSMSWhatsApp: true,
      reservationConfirmationWhatsApp: false,
      sendEmail: true,
      preferAppBasedDriver: false,
      loyalGuest: false,
      password: null,
      confirmPassword: null,
      isDefaultForIntegrationRequest: false
    });
  }

  // Stop if form is invalid
  if (this.advanceTableForm.invalid) {
    this.showNotification('snackbar-warning', 'Please fill all required fields', 'bottom', 'center');
    return;
  }

  // Call service
  const isSecurityGuard = this.resolveIsSecurityGuardValue();
  const { isSecurityGuard: _ignoredIsSecurityGuard, ...formRest } = this.advanceTableForm.getRawValue();
  const payload = {
  ...formRest,
  oldRentNetID: this.getOldRentNetID(),
  isSecurityGuard,
  IsSecurityGuard: isSecurityGuard,
  // Booking New Passenger popup: do not send welcome credentials email
  skipWelcomeEmail: this.someAction === 'CP',
  reservationID: Number(this.reservationID) > 0 ? Number(this.reservationID) : null
};
  this.advanceTableService.add(payload).subscribe({
    next: (response) => {

      if (response.status === 'Failure') {
        this.showNotification('snackbar-danger', response.message, 'bottom', 'center');
        this.saveDisabled = true;
        this.isSaving = false;
        return;
      }

      this.isSaving = false;

      if (this.someAction === 'CP' || this.someAction === 'CB') {
        this.dialogRef.close({
          customerPersonID: response.customerPersonID,
          customerPersonName: response.customerPersonName,
        });
      } else {
        this.dialogRef.close();
      }
       this._generalService.sendUpdate('CustomerPersonCreate:CustomerPersonView:Success');//To Send Updates  
         {
          this.saveDisabled = true;
          if (!this.showPasswordWarning(response)) {
            this.showNotification(
              'snackbar-success',
              'Customer Person Created Successfully',
              'bottom',
              'center'
            );
          }
        }
    },
    //   if (this.someAction === 'CP') {
    //     this.saveDisabled = true;
    //     this.showNotification('snackbar-success', 'Customer Person Created...!!!', 'bottom', 'center');
    //   }
    // },
    error: (error) => {
      const apiMessage =
        (typeof error?.error === 'string' && error.error.trim()) ||
        error?.error?.message ||
        error?.message ||
        '';
      if (error.error?.isDuplicate) {
        this.showNotification('snackbar-warning', error.error.message || 'Duplicate record found', 'bottom', 'center');
      } else if (apiMessage) {
        this.showNotification('snackbar-danger', apiMessage, 'bottom', 'center');
      } else if (this.someAction === 'CP' || this.someAction === 'CB') {
        this.showNotification('snackbar-danger', 'Operation Failed.....!!!', 'bottom', 'center');
      } else {
        this.showNotification('snackbar-danger', 'Operation Failed.....!!!', 'bottom', 'center');
      }

      this._generalService.sendUpdate('CustomerPersonAll:CustomerPersonView:Failure');
      this.saveDisabled = true;
      this.isSaving = false;
    }
  });
}

  public Put(): void
  {
   
    this.advanceTableForm.patchValue({customerGroupID:this.advanceTable.customerGroupID});
    this.advanceTableForm.patchValue({salutationID:this.salutationID || this.advanceTable.salutationID});
    this.advanceTableForm.patchValue({customerID:this.customerID || this.advanceTable.customerID}); 
    const phone1 = this.advanceTableForm.get('countryCode').value;
    const phone2 = this.advanceTableForm.get('primaryMobile').value;
    const countryCode = phone1.split('+')[1];
    const primaryMobile =countryCode+'-'+phone2

    const phone3 = this.advanceTableForm.get('countryCodes').value;
    const phone4 = this.advanceTableForm.get('secondaryMobile1').value;
    const countryCodes = phone3.split('+')[1];
    const secondaryMobile1 =countryCodes+'-'+phone4

    const phone5 = this.advanceTableForm.get('mobileCode').value;
    const phone6 = this.advanceTableForm.get('secondaryMobile2').value;
    const mobileCode = phone5.split('+')[1];
    const secondaryMobile2 =mobileCode+'-'+phone6

    this.advanceTableForm.patchValue({primaryMobile:primaryMobile});
    this.advanceTableForm.patchValue({secondaryMobile1:secondaryMobile1});
    this.advanceTableForm.patchValue({secondaryMobile2:secondaryMobile2});
     const isSecurityGuard = this.resolveIsSecurityGuardValue();
     const { isSecurityGuard: _ignoredIsSecurityGuard, ...formRest } = this.advanceTableForm.getRawValue();
     const payload = {
  ...formRest,
  oldRentNetID: this.getOldRentNetID(),
  isSecurityGuard,
  IsSecurityGuard: isSecurityGuard,
  reservationID: Number(this.reservationID) > 0 ? Number(this.reservationID) : null
};
    this.advanceTableService.update(payload)  
    .subscribe(
    response => 
    {
      
         if (response.status === 'Failure') {
        this.showNotification('snackbar-danger', response.message, 'bottom', 'center');
        this.saveDisabled = true;
        this.isSaving = false;
        return;
      }
        this.dialogRef.close(true);
        // if(response.status === "Failure") {
        //   this.showNotification(
        //     'snackbar-danger',
        //     response.message,
        //     'bottom',
        //     'center'
        //   );
        // }
        this._generalService.sendUpdate('CustomerPersonUpdate:CustomerPersonView:Success');//To Send Updates  
         {
          this.saveDisabled = true;
          if (!this.showPasswordWarning(response)) {
            this.showNotification(
              'snackbar-success',
              'Customer Person Updated Successfully',
              'bottom',
              'center'
            );
          }
        }
    },
    error =>
    {
      if (error.error && error.error?.isDuplicate) {
        // Show duplicate error in snackbar
        this.showNotification('snackbar-warning', error.error.message || 'Duplicate record found', 'bottom', 'center');
      } else {
        this._generalService.sendUpdate('CustomerPersonAll:CustomerPersonView:Failure');//To Send Updates
      }
      this.saveDisabled = true; 
    }
  )
  }
  // public confirmAdd(): void 
  // {
  //      if(this.action=="edit")
  //      {
  //         this.Put();
  //      }
  //      else
  //      {
  //         this.Post();
  //      }
  // }
  public confirmAdd(): void
   {
    if (this.isSaving || this.isPasswordLoading) 
      {
        return; // Prevent multiple clicks if already saving
    }

    this.trimPrimaryEmailControl();
    this.updatePrimaryEmailValidators();

    if (this.isCustomerCpEmailMandatory(this.resolveSelectedCustomer())) {
      const email = (this.advanceTableForm.get('primaryEmail')?.value || '').toString().trim();
      if (!email) {
        this.advanceTableForm.get('primaryEmail')?.setErrors({ required: true });
        this.advanceTableForm.get('primaryEmail')?.markAsTouched();
      }
    }

    if (this.advanceTableForm.invalid) 
      {
        this.advanceTableForm.markAllAsTouched();
        this.saveDisabled = true;
        this.isSaving = false;
        const firstError = this.validationMessages[0];
        this.showNotification(
          'snackbar-warning',
          firstError || 'Please fill all required fields',
          'bottom',
          'center'
        );
        return;
    }

    this.saveDisabled = false;
    this.isSaving = true; // Disable the Save button

    const feedbackValue = this.advanceTableForm.get('isFeedbackEmailAllowed')?.value;
    if (feedbackValue === '' || feedbackValue === undefined) {
      this.advanceTableForm.patchValue({ isFeedbackEmailAllowed: null });
    }

    if (this.action === 'edit') {
        this.Put();
    } else {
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
  
  /////////////////for Image Upload////////////////////////////
  public response: { dbPath: '' };
  public ImagePath: string = "";
  
  public uploadFinished = (event) => 
  {
    this.response = event;
    this.ImagePath = this._generalService.getImageURL() + this.response.dbPath;
    this.advanceTableForm.patchValue({image:this.ImagePath})
  }

  openCustomerDepartment()
  {
    const dialogRef = this.dialog.open(FormDialogComponentCustomerDepartment, 
      {
        height: '80%',
        width: '40%',
        data: 
          {
            advanceTable:this.advanceTableCustomerDepartment,
            action:'add',
            ForCD:'CD',
            customerGroupID: this.CustomerGroupID,
            customerGroup: this.CustomerGroupName
          }
      });
      dialogRef.afterClosed().subscribe((res: any) => {
        this.InitCustomerDepartment();
    });
  }

  get f() { return this.formGroup?.controls; }
  
  openCustomerDesignation()
  {
    const dialogRef = this.dialog.open(FormDialogComponentCustomerDesignation, 
      {
        height: '80%',
        width: '40%',
        data: 
          {
            advanceTable:this.advanceTableCustomerDesignation,
            action:'add',
            ForCD:'CD',
            CustomerGroupID: this.CustomerGroupID,
            CustomerGroupName: this.CustomerGroupName
          }
      });
      dialogRef.afterClosed().subscribe((res: any) => {
        this.InitCustomerDesignation();
    });
  }

  onPrimaryEmailChange()
  {
    this.advanceTableForm.patchValue({billingEmail:this.advanceTableForm.value.primaryEmail});
  }
  onCustomerPersonName()
  {
   this.checkDuplicateCustomerPersonName()
  }

   onCustomerPersonEmail()
  {
   this.checkDuplicateCustomerPersonEmail()
  }

  checkDuplicateCustomerPersonName() {
  const customerPersonName = this.advanceTableForm.get('customerPersonName').value;
  let primaryMobile = this.advanceTableForm.get('primaryMobile').value;
  const customerGroupID = this.CustomerGroupID; // already available from your code

  if (customerPersonName && primaryMobile && customerGroupID) {
  
    if (!primaryMobile.startsWith('91-')) {
      primaryMobile = '91-' + primaryMobile;
    }
    this.advanceTableService
      .DuplicateCustomerPersonName(customerPersonName, primaryMobile, customerGroupID)
      .subscribe(response => {
        if (response.isDuplicate) {
          this.advanceTableForm.get('customerPersonName')?.setErrors({ duplicate: true });
          this.advanceTableForm.get('primaryMobile')?.setErrors({ duplicate: true });
        } else {
          if (this.advanceTableForm.get('customerPersonName')?.hasError('duplicate')) {
            this.advanceTableForm.get('customerPersonName')?.setErrors(null);
          }
          if (this.advanceTableForm.get('primaryMobile')?.hasError('duplicate')) {
            this.advanceTableForm.get('primaryMobile')?.setErrors(null);
          }
        }
      });
  }
}

  checkDuplicateCustomerPersonEmail() {
  const customerPersonName = this.advanceTableForm.get('customerPersonName').value;
  let primaryEmail = this.advanceTableForm.get('primaryEmail').value;
  const customerGroupID = this.CustomerGroupID; // already available from your code

  if (customerPersonName && primaryEmail && customerGroupID) {
    
    this.advanceTableService
      .duplicateCustomerPersonNameEmail(customerPersonName, primaryEmail, customerGroupID)
      .subscribe(response => {
        if (response.isDuplicate) {
          this.advanceTableForm.get('customerPersonName')?.setErrors({ duplicate: true });
          this.advanceTableForm.get('primaryEmail')?.setErrors({ duplicate: true });
        } else {
          if (this.advanceTableForm.get('customerPersonName')?.hasError('duplicate')) {
            this.advanceTableForm.get('customerPersonName')?.setErrors(null);
          }
          if (this.advanceTableForm.get('primaryEmail')?.hasError('duplicate')) {
            this.advanceTableForm.get('primaryEmail')?.setErrors(null);
            this.advanceTableForm.get('primaryEmail')?.updateValueAndValidity({ emitEvent: false });
          }
        }
      });
  }
}

  onCustomerPersonMobileEmail()
  {
   this.checkDuplicateCustomerPerson()
  }

checkDuplicateCustomerPerson() {
  const customerPersonName = this.advanceTableForm.get('customerPersonName').value;
  let primaryMobile = this.advanceTableForm.get('primaryMobile').value;
  const primaryEmail = this.advanceTableForm.get('primaryEmail').value;
  const customerGroupID = this.CustomerGroupID;

  if (customerPersonName && primaryMobile && primaryEmail && customerGroupID) {
    if (!primaryMobile.startsWith('91-')) {
      primaryMobile = '91-' + primaryMobile;

      this.advanceTableForm.get('primaryMobile')?.setValue(primaryMobile);
    }

    this.advanceTableService
      .duplicateCustomerPersonNameMobileEmail(customerPersonName, primaryMobile, primaryEmail, customerGroupID)
      .subscribe(response => {
        if (response.isDuplicate) {
          this.advanceTableForm.get('customerPersonName')?.setErrors({ duplicate: true });
          this.advanceTableForm.get('primaryMobile')?.setErrors({ duplicate: true });
          this.advanceTableForm.get('primaryEmail')?.setErrors({ duplicate: true });
        } else {
          ['customerPersonName', 'primaryMobile', 'primaryEmail'].forEach(field => {
            if (this.advanceTableForm.get(field)?.hasError('duplicate')) {
              this.advanceTableForm.get(field)?.setErrors(null);
              if (field === 'primaryEmail') {
                this.advanceTableForm.get(field)?.updateValueAndValidity({ emitEvent: false });
              }
            }
          });
        }
      });
  }
}
private getOldRentNetID(): number {
  const value = this.advanceTableForm.get('oldRentNetID')?.value;

  // Blank / null / undefined / '' → 0
  if (value === null || value === undefined || value === '') {
    return 0;
  }

  return Number(value);
}

  private toIsSecurityGuardSelectValue(value: unknown): 'Yes' | 'No' | null {
    const normalized = this.normalizeIsSecurityGuard(value);
    if (normalized === true) {
      return 'Yes';
    }
    if (normalized === false) {
      return 'No';
    }
    return null;
  }

  private normalizeIsSecurityGuard(value: unknown): boolean | null {
    if (value === true || value === false) {
      return value;
    }
    if (value === null || value === undefined || value === '') {
      return null;
    }
    if (value === 1 || value === '1' || value === 'true' || value === 'True' || value === 'yes' || value === 'Yes') {
      return true;
    }
    if (value === 0 || value === '0' || value === 'false' || value === 'False' || value === 'no' || value === 'No') {
      return false;
    }
    return null;
  }

  private resolveIsSecurityGuardValue(): boolean | null {
    return this.normalizeIsSecurityGuard(this.advanceTableForm.get('isSecurityGuard')?.value);
  }

  applyQuickAddHiddenDefaults(): void {
    if (!this.isReservationQuickAdd) {
      return;
    }

    const isBooker = this.someAction === 'CB';
    this.advanceTableForm.patchValue({
      isContactPerson: false,
      isBooker: isBooker,
      isPassenger: !isBooker,
      isAdmin: false,
      sendSMSWhatsApp: true,
      reservationConfirmationWhatsApp: false,
      sendEmail: true,
      preferAppBasedDriver: this.fromGeneralBill ? false : (this.advanceTableForm.value.preferAppBasedDriver ?? false),
      isDefaultForIntegrationRequest: false,
      activationStatus: this.advanceTableForm.value.activationStatus ?? true
    });
  }

  updateCustomerDesignationValidators(): void {
    const designationControl = this.advanceTableForm?.get('customerDesignation');
    if (!designationControl) {
      return;
    }

    if (this.advanceTableForm.value.importance === 'VIP') {
      designationControl.setValidators([Validators.required]);
    } else {
      designationControl.clearValidators();
    }
    designationControl.updateValueAndValidity({ emitEvent: false });
  }

  get validationMessages(): string[] {
    if (!this.advanceTableForm) {
      return [];
    }

    const labels: Record<string, string> = {
      customerName: 'Customer',
      salutation: 'Salutation',
      customerPersonName: 'Customer Person Name',
      gender: 'Gender',
      importance: 'Importance',
      countryCode: 'Country Code',
      primaryMobile: 'Primary Mobile',
      primaryEmail: 'Primary Email',
      isContactPerson: 'Is Contact Person',
      isBooker: 'Is Booker',
      isPassenger: 'Is Passenger',
      isAdmin: 'Is Admin',
      maskMobileNumber: 'Mask Mobile Number',
      sendSMSWhatsApp: 'Send SMS-Whats App',
      reservationConfirmationWhatsApp: 'Reservation Confirmation WhatsApp',
      sendEmail: 'Send Email',
      customerDesignation: 'Customer Designation',
      confirmPassword: 'Confirm Password',
      preferAppBasedDriver: 'Prefer App Based Driver',
      loyalGuest: 'Loyal Guest',
      isDefaultForIntegrationRequest: 'Is Default For Integration Request',
      allowLoginToCDP: 'Allow Login To CDP',
      allowLoginToCustomerApp: 'Allow Login To Customer App',
      activationStatus: 'Activation Status',
      oldRentNetID: 'Old RentNet ID'
    };

    const messages: string[] = [];
    const seen = new Set<string>();

    const hiddenQuickAddControls = [
      'isContactPerson',
      'isBooker',
      'isPassenger',
      'isAdmin',
      'sendSMSWhatsApp',
      'sendEmail',
      'preferAppBasedDriver',
      'isDefaultForIntegrationRequest',
      'password',
      'confirmPassword'
    ];

    Object.keys(this.advanceTableForm.controls).forEach((key) => {
      const control = this.advanceTableForm.get(key);
      if (!control || control.disabled || !control.errors) {
        return;
      }
      if (this.isReservationQuickAdd && hiddenQuickAddControls.includes(key)) {
        return;
      }

      const label = labels[key] || key;
      if (control.hasError('required')) {
        messages.push(`${label} is required`);
      }
      if (control.hasError('customerInvalid')) {
        messages.push('Please select a Customer from the list');
      }
      if (control.hasError('salutationInvalid')) {
        messages.push('Please select a Salutation from the list');
      }
      if (control.hasError('duplicate')) {
        messages.push(`Duplicate ${label} found in this Customer Group`);
      }
      if (control.hasError('confirmPasswordValidator')) {
        messages.push('Password and Confirm Password did not match');
      }
      if (control.hasError('pattern')) {
        messages.push(`${label} is invalid`);
      }
      if (control.hasError('email')) {
        messages.push(`${label} is not a valid email`);
      }
    });

    return messages.filter((message) => {
      if (seen.has(message)) {
        return false;
      }
      seen.add(message);
      return true;
    });
  }

}


