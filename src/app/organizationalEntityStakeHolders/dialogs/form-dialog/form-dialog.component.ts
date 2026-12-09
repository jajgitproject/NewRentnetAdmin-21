// @ts-nocheck
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Component, Inject, Input } from '@angular/core';
import { OrganizationalEntityStakeHoldersService } from '../../organizationalEntityStakeHolders.service';
import { FormControl, Validators, FormGroup, FormBuilder } from '@angular/forms';
import { OrganizationalEntityStakeHolders } from '../../organizationalEntityStakeHolders.model';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { formatDate } from '@angular/common';
import { GeneralService } from '../../../general/general.service';
//import { EmployeeDropDown } from 'src/app/general/IEmployees';
import { OrganizationalEntityDropDown } from 'src/app/general/organizationalEntityDropDown.model';
import { DepartmentDropDown } from 'src/app/general/departmentDropDown.model';
import { DesignationDropDown } from 'src/app/general/designationDropDown.model';
import { Subscription } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EmployeeDropDown } from 'src/app/employee/employeeDropDown.model';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { AbstractControl, ValidationErrors, ValidatorFn } from '@angular/forms';
import moment from 'moment';
import { ThemeService } from 'ng2-charts';
import { Employee } from 'src/app/employee/employee.model';

@Component({
  standalone: false,
    selector: 'app-form-dialog',
    templateUrl: './form-dialog.component.html',
    styleUrls: ['./form-dialog.component.sass'],
    providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
  })

export class FormDialogComponentHolder {
  employeeID: number;
  action: string;
  dialogTitle: string;
  advanceTableForm: FormGroup;
  public EmployeeList?: EmployeeDropDown[] = [];
  public OrganizationalEntityList?: OrganizationalEntityDropDown[] = [];
  public DepartmentList?: DepartmentDropDown[] = [];
  public DesginationList?: DesignationDropDown[] = [];
  filteredEmployeeOptions: Observable<EmployeeDropDown[]>;
  searchEmployee: FormControl = new FormControl();
  filteredOrganizationalEntityOptions: Observable<OrganizationalEntityDropDown[]>;
  searchOrganizationalEntity: FormControl = new FormControl();
  image: any;
  advanceTable: OrganizationalEntityStakeHolders;
  organizationalEntityID: any;
  OrganizationalEntityID: any;
  OrganizationalEntityName: any;
  isLoading: boolean = false;  
  // DesginationList: import("f:/NewRentnetAdmin/NewRentnetAdmin/RentnetAdmin/src/app/general/designationDropDown.model").DesignationDropDown[];
  constructor(
    public dialogRef: MatDialogRef<FormDialogComponentHolder>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private snackBar: MatSnackBar,
    public advanceTableService: OrganizationalEntityStakeHoldersService,
    private fb: FormBuilder,
    public _generalService: GeneralService) {
    // Set the defaults
    this.action = data.action;
    this.OrganizationalEntityID = data.organizationalEntityID || null;
    this.OrganizationalEntityName = data.organizationalEntityName || '';
    if (this.action === 'edit') {
      //this.dialogTitle = 'Edit Organizational Entity Stake Holders';
      this.dialogTitle = 'Stake Holders';
      this.advanceTable = data.advanceTable;
      this.searchEmployee.setValue(this.getEmployeeDisplayLabel(this.advanceTable.firstName, this.advanceTable.lastName));
      this.searchOrganizationalEntity.setValue(this.advanceTable.organizationalEntityName);
      this.employeeID = this.advanceTable.employeeID;
      let startDate=moment(this.advanceTable.startDate).format('DD/MM/yyyy');
    let endDate=moment(this.advanceTable.endDate).format('DD/MM/yyyy');
      this.onBlurUpdateStartDateEdit(startDate);
     this.onBlurUpdateEndDateEdit(endDate);

    } else {
      //this.dialogTitle = 'Create Organizational Entity Stake Holders';
      this.dialogTitle = 'Stake Holders';
      this.advanceTable = new OrganizationalEntityStakeHolders({});
      this.advanceTable.activationStatus = true;
      this.employeeID = data.lastid;

    }
    
    this.advanceTableForm = this.createContactForm();
  }
  public ngOnInit(): void
   {
    this.InitEmployee();
   // this.InitOrganizationalEntity();
    this.Initdepartment();
    this.InitDesignations();
    if (this.data.lastid) {
      this.advanceTableForm.patchValue({ employeeID: this.data.lastid });
      this.employeeID = this.data.lastid;
    }
  
  }

  InitEmployee() {
    this._generalService.GetEmployee().subscribe(
      data => {
        this.EmployeeList = data;
        this.advanceTableForm.controls['employee'].setValidators([Validators.required,
          this.employeeValidator(this.EmployeeList)
        ]);
        this.advanceTableForm.controls['employee'].updateValueAndValidity();

        this.filteredEmployeeOptions = this.advanceTableForm.controls['employee'].valueChanges.pipe(
          startWith(""),
          map(value => this._filter(value || ''))
        );
        if (this.employeeID) {
          this.setEmployeeDisplayName(this.employeeID);
          if (this.action !== 'edit') {
            this.applyEmployeeDepartmentAndDesignation(this.employeeID);
          }
        }
      });
  }

  private getEmployeeDisplayLabel(firstName?: string, lastName?: string): string {
    return [firstName, lastName].filter(part => part?.trim()).join(' ').trim();
  }

  private setEmployeeDisplayName(employeeID: number): void {
    const employee = this.EmployeeList?.find(e => e.employeeID === employeeID);
    if (employee) {
      this.advanceTableForm.patchValue({
        employee: this.getEmployeeDisplayLabel(employee.firstName, employee.lastName),
        employeeID
      });
    }
  }

  private _filter(value: string): any {
    const filterValue = (value || '').trim().toLowerCase();
    if (filterValue.length < 3) {
      return [];
    }
    return this.EmployeeList.filter(
      customer => {
        return customer.firstName.toLowerCase().includes(filterValue);
      }
    );
  }

  onEmployeeSelected(selectedEmployeeName: string) {
    const selectedEmployee = this.EmployeeList.find(
      data => `${data.firstName} ${data.lastName}` === selectedEmployeeName
    );
  
    if (selectedEmployee) {
      this.getTitles(selectedEmployee.employeeID);
    }
  }

  getTitles(employeeID: any) {
    this.employeeID = employeeID;
    this.advanceTableForm.patchValue({ employeeID });
    this.applyEmployeeDepartmentAndDesignation(employeeID);
  }

  private applyEmployeeDepartmentAndDesignation(employeeID: number): void {
    if (!employeeID) {
      return;
    }
    this.advanceTableService.GetEmployeeData(employeeID).subscribe(employee => {
      if (!employee) {
        return;
      }
      let departmentID = employee.departmentID;
      let designationID = employee.designationID;
      if (!departmentID && employee.department && this.DepartmentList?.length) {
        departmentID = this.DepartmentList.find(
          d => d.department?.toLowerCase() === employee.department?.toLowerCase()
        )?.departmentID;
      }
      if (!designationID && employee.designation && this.DesginationList?.length) {
        designationID = this.DesginationList.find(
          d => d.designation?.toLowerCase() === employee.designation?.toLowerCase()
        )?.designationID;
      }
      const patch: { departmentID?: number; designationID?: number } = {};
      if (departmentID) {
        patch.departmentID = departmentID;
      }
      if (designationID) {
        patch.designationID = designationID;
      }
      if (Object.keys(patch).length) {
        this.advanceTableForm.patchValue(patch);
      }
    });
  }
  employeeValidator(EmployeesList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = (control.value || '').trim().toLowerCase();
      if (!value) {
        return null;
      }
      const match = EmployeesList.some(
        employee => this.getEmployeeDisplayLabel(employee.firstName, employee.lastName).toLowerCase() === value
      );
      return match ? null : { employeeInvalid: true };
    };
  }
  
  InitOrganizationalEntity() {
    this._generalService.GetOrganizationalEntity().subscribe(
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
      });
  }

  private _filterOrganizational(value: string): any {
    const filterValue = value.toLowerCase();
    if (filterValue.length < 3) {
      return [];
    }
    return this.OrganizationalEntityList.filter(
      customer => {
        return customer.organizationalEntityName.toLowerCase().includes(filterValue);
      }
    );
  }

  onEnitySelected(selectedorganizationalEntityName: string) {
    const selectedOrganizationalEntity = this.OrganizationalEntityList.find(
      state => state.organizationalEntityName === selectedorganizationalEntityName
    );
  
    if (selectedOrganizationalEntity) {
      this.getorganizationalEntityID(selectedOrganizationalEntity.organizationalEntityID);
    }
  }

  getorganizationalEntityID(organizationalEntityID: any) {
    this.organizationalEntityID = organizationalEntityID;
  }

  organizationalEntityTypeValidator(OrganizationalEntityList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value?.toLowerCase();
      const match = OrganizationalEntityList.some(group => group.organizationalEntityName.toLowerCase() === value);
      return match ? null : { organizationalEntityNameInvalid: true };
    };
  }

  Initdepartment() {
    this._generalService.GetDepartments().subscribe(
      data => {
        this.DepartmentList = data;
        if (this.employeeID && this.action !== 'edit') {
          this.applyEmployeeDepartmentAndDesignation(this.employeeID);
        }
      });
  }

  InitDesignations() {
    this._generalService.GetDesignations().subscribe(
      data => {
        this.DesginationList = data;
        if (this.employeeID && this.action !== 'edit') {
          this.applyEmployeeDepartmentAndDesignation(this.employeeID);
        }
      });
  }
  formControl = new FormControl('',
    [
      Validators.required
      // Validators.email,
    ]);
  getErrorMessage() {
    return this.formControl.hasError('required')
      ? 'Required field'
      : this.formControl.hasError('email')
        ? 'Not a valid email'
        : '';
  }

  createContactForm(): FormGroup {
    return this.fb.group(
      {
        organizationalEntityStakeHoldersID: [this.advanceTable.organizationalEntityStakeHoldersID],
        employeeID: [this.advanceTable.employeeID],
        designationID: [this.advanceTable.designationID || null, Validators.required],
        departmentID: [this.advanceTable.departmentID || null, Validators.required],
        organizationalEntityID: [this.advanceTable.organizationalEntityID || this.OrganizationalEntityID],
        startDate: [this.advanceTable.startDate,[Validators.required, this._generalService.dateValidator()]],
        endDate: [this.advanceTable.endDate,[Validators.required, this._generalService.dateValidator()]],
        isHOD: [this.advanceTable.isHOD,],
        isResponsibleForChildEntities: [this.advanceTable.isResponsibleForChildEntities],
        activationStatus: [this.advanceTable.activationStatus],
        includeInSupplierEmailCC: [this.advanceTable.includeInSupplierEmailCC || false],
        positionType: [this.advanceTable.positionType],
        employee: [this.getEmployeeDisplayLabel(this.advanceTable.firstName, this.advanceTable.lastName)],
        organizationalEntityName:[this.advanceTable.organizationalEntityName],
      });
  }
//start date
onBlurUpdateStartDate(value: string): void {
  value= this._generalService.resetDateiflessthan12(value);

const validDate = moment(value, 'DD/MM/YYYY', true).isValid();
if (validDate) {
  const formattedDate = moment(value, 'DD/MM/YYYY').toDate();
    this.advanceTableForm.get('startDate')?.setValue(formattedDate);    
} else {
  this.advanceTableForm.get('startDate')?.setErrors({ invalidDate: true });
}
}

onBlurUpdateStartDateEdit(value: string): void {  
const validDate = moment(value, 'DD/MM/YYYY', true).isValid();
if (validDate) {
  const formattedDate = moment(value, 'DD/MM/YYYY').toDate();
  if(this.action==='edit')
  {
    this.advanceTable.startDate=formattedDate
  }
  else{
    this.advanceTableForm.get('startDate')?.setValue(formattedDate);
  }
  
} else {
  this.advanceTableForm.get('startDate')?.setErrors({ invalidDate: true });
}
}

//end date
onBlurUpdateEndDate(value: string): void {
value= this._generalService.resetDateiflessthan12(value);

const validDate = moment(value, 'DD/MM/YYYY', true).isValid();
if (validDate) {
const formattedDate = moment(value, 'DD/MM/YYYY').toDate();
  this.advanceTableForm.get('endDate')?.setValue(formattedDate);    
} else {
this.advanceTableForm.get('endDate')?.setErrors({ invalidDate: true });
}
}

onBlurUpdateEndDateEdit(value: string): void {  
const validDate = moment(value, 'DD/MM/YYYY', true).isValid();
if (validDate) {
const formattedDate = moment(value, 'DD/MM/YYYY').toDate();
if(this.action==='edit')
{
  this.advanceTable.endDate=formattedDate
}
else{
  this.advanceTableForm.get('endDate')?.setValue(formattedDate);
}

} else {
this.advanceTableForm.get('endDate')?.setErrors({ invalidDate: true });
}
}
  public noWhitespaceValidator(control: FormControl) {
    const isWhitespace = (control.value || '').trim().length === 0;
    const isValid = !isWhitespace;
    return isValid ? null : { 'whitespace': true };
  }

  submit() {
    // emppty stuff
  }
  onNoClick(): void {
    if(this.action==='add')
    {
      this.advanceTableForm.reset();
    }
    else if(this.action==='edit')
    {
      this.dialogRef.close();
    }
    
  }
  public Post(): void {
    this.isLoading = true;  // Start loading spinner

    const formData = this.advanceTableForm.getRawValue();
    formData.employeeID = this.employeeID;
    formData.organizationalEntityID = this.OrganizationalEntityID || this.advanceTable.organizationalEntityID;


    this.advanceTableService.add(formData)
      .subscribe(
        response => {
          this.isLoading = false;  // Stop loading spinner
          this.dialogRef.close();
          this._generalService.sendUpdate('OrganizationalEntityStakeHoldersCreate:OrganizationalEntityStakeHoldersView:Success');
          
          if (this.data.lastid) {
            this.showNotification(
              'snackbar-success',
              'Organizational Entity Stake Holders Created Successfully...!!!',
              'bottom',
              'center'
            );
          }
        },
        error => {
          this.isLoading = false;  // Stop loading spinner in case of error
          this._generalService.sendUpdate('OrganizationalEntityStakeHoldersAll:OrganizationalEntityStakeHoldersView:Failure');
        }
      );
  }

  // Put method
  public Put(): void {
    this.isLoading = true;  // Start loading spinner

    this.advanceTableForm.patchValue({ 
      employeeID: this.employeeID || this.advanceTable.employeeID, 
      organizationalEntityID: this.OrganizationalEntityID || this.advanceTable.organizationalEntityID, 
    });

    this.advanceTableService.update(this.advanceTableForm.getRawValue())
      .subscribe(
        response => {
          this.isLoading = false;  // Stop loading spinner
          this.dialogRef.close();
          this._generalService.sendUpdate('OrganizationalEntityStakeHoldersUpdate:OrganizationalEntityStakeHoldersView:Success');
        },
        error => {
          this.isLoading = false;  // Stop loading spinner in case of error
          this._generalService.sendUpdate('OrganizationalEntityStakeHoldersAll:OrganizationalEntityStakeHoldersView:Failure');
        }
      );
  }

  messageReceived: string;
  MessageArray: string[] = [];
  private subscriptionName: Subscription; //important to create a subscription

  showNotification(colorName, text, placementFrom, placementAlign) {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName
    });
  }
  SubscribeUpdateService() {
    this.subscriptionName = this._generalService.getUpdate().subscribe
      (
        message => {
          //message contains the data sent from service
          this.messageReceived = message.text;
          this.MessageArray = this.messageReceived.split(":");

          if (this.MessageArray.length == 3) {
            if (this.MessageArray[0] == "OrganizationalEntityStakeHoldersCreate") {
              if (this.MessageArray[1] == "OrganizationalEntityStakeHoldersView") {
                if (this.MessageArray[2] == "Success") {
                  this.showNotification(
                    'snackbar-success',
                    'Organizational Entity Stake Holders Created Successfully...!!!',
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
  public confirmAdd(): void {
    if (this.action == "edit") {
      this.Put();
    }
    else {
      this.Post();
    }
  }
}



