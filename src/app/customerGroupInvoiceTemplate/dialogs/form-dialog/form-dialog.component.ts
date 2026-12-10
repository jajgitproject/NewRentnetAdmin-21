// @ts-nocheck
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Component, Inject, OnInit } from '@angular/core';
import { FormControl, Validators, FormGroup, FormBuilder, ValidatorFn, AbstractControl, ValidationErrors } from '@angular/forms';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { GeneralService } from '../../../general/general.service';
import { CustomerGroupInvoiceTemplate } from '../../customerGroupInvoiceTemplate.model';
import { CustomerGroupInvoiceTemplateService } from '../../customerGroupInvoiceTemplate.service';
import { InvoiceTemplateDropDown } from 'src/app/invoiceTemplate/invoiceTemplateDropDown.model';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import moment from 'moment';

@Component({
  standalone: false,
  selector: 'app-form-dialog',
  templateUrl: './form-dialog.component.html',
  styleUrls: ['./form-dialog.component.sass'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})
export class FormDialogComponent implements OnInit {
  action: string;
  dialogTitle: string;
  advanceTableForm: FormGroup;
  advanceTable: CustomerGroupInvoiceTemplate;
  filteredInvoiceTemplateOptions: Observable<InvoiceTemplateDropDown[]>;
  public InvoiceTemplateList?: InvoiceTemplateDropDown[] = [];
  invoiceTemplateID: any;
  CustomerGroupID: any;
  CustomerGroupName: any;
  saveDisabled: boolean = true;

  constructor(
    public dialogRef: MatDialogRef<FormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public advanceTableService: CustomerGroupInvoiceTemplateService,
    private fb: FormBuilder,
    public _generalService: GeneralService
  ) {
    this.CustomerGroupID = data.CustomerGroupID;
    this.CustomerGroupName = data.CustomerGroupName;
    this.action = data.action;
    if (this.action === 'edit') {
      this.dialogTitle = 'Customer Group Invoice Template';
      this.advanceTable = data.advanceTable;
      const startDate = moment(this.advanceTable.startDate).format('DD/MM/yyyy');
      const endDate = moment(this.advanceTable.endDate).format('DD/MM/yyyy');
      this.onBlurStartDateEdit(startDate);
      this.onBlurEndDateEdit(endDate);
    } else {
      this.dialogTitle = 'Customer Group Invoice Template';
      this.advanceTable = new CustomerGroupInvoiceTemplate({});
      this.advanceTable.activationStatus = true;
    }
    this.advanceTableForm = this.createContactForm();
    this.CustomerGroupID = data.CustomerGroupID;
  }

  createContactForm(): FormGroup {
    return this.fb.group({
      customerGroupInvoiceTemplateID: [this.advanceTable.customerGroupInvoiceTemplateID],
      invoiceTemplateID: [this.advanceTable.invoiceTemplateID],
      invoiceTemplateName: [this.advanceTable.invoiceTemplateName],
      customerGroupID: [this.advanceTable.customerGroupID],
      startDate: [this.advanceTable.startDate, [Validators.required, this._generalService.dateValidator()]],
      endDate: [this.advanceTable.endDate, [Validators.required, this._generalService.dateValidator()]],
      activationStatus: [this.advanceTable.activationStatus]
    });
  }

  onBlurStartDate(value: string): void {
    value = this._generalService.resetDateiflessthan12(value);
    const validDate = moment(value, 'DD/MM/YYYY', true).isValid();
    if (validDate) {
      const formattedDate = moment(value, 'DD/MM/YYYY').toDate();
      this.advanceTableForm.get('startDate')?.setValue(formattedDate);
    } else {
      this.advanceTableForm.get('startDate')?.setErrors({ invalidDate: true });
    }
  }

  onBlurStartDateEdit(value: string): void {
    const validDate = moment(value, 'DD/MM/YYYY', true).isValid();
    if (validDate) {
      const formattedDate = moment(value, 'DD/MM/YYYY').toDate();
      if (this.action === 'edit') {
        this.advanceTable.startDate = formattedDate;
      } else {
        this.advanceTableForm.get('startDate')?.setValue(formattedDate);
      }
    } else {
      this.advanceTableForm.get('startDate')?.setErrors({ invalidDate: true });
    }
  }

  onBlurEndDate(value: string): void {
    value = this._generalService.resetDateiflessthan12(value);
    const validDate = moment(value, 'DD/MM/YYYY', true).isValid();
    if (validDate) {
      const formattedDate = moment(value, 'DD/MM/YYYY').toDate();
      this.advanceTableForm.get('endDate')?.setValue(formattedDate);
    } else {
      this.advanceTableForm.get('endDate')?.setErrors({ invalidDate: true });
    }
  }

  onBlurEndDateEdit(value: string): void {
    const validDate = moment(value, 'DD/MM/YYYY', true).isValid();
    if (validDate) {
      const formattedDate = moment(value, 'DD/MM/YYYY').toDate();
      if (this.action === 'edit') {
        this.advanceTable.endDate = formattedDate;
      } else {
        this.advanceTableForm.get('endDate')?.setValue(formattedDate);
      }
    } else {
      this.advanceTableForm.get('endDate')?.setErrors({ invalidDate: true });
    }
  }

  ngOnInit(): void {
    this.InitInvoice();
  }

  invoiceTemplateNameValidator(InvoiceTemplateList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const value = control.value?.toLowerCase();
      const match = InvoiceTemplateList.some(group => group.invoiceTemplateName.toLowerCase() === value);
      return match ? null : { invoiceTemplateNameInvalid: true };
    };
  }

  InitInvoice() {
    this._generalService.getInvoice().subscribe(data => {
      this.InvoiceTemplateList = data;
      this.advanceTableForm.controls['invoiceTemplateName'].setValidators([
        Validators.required,
        this.invoiceTemplateNameValidator(this.InvoiceTemplateList)
      ]);
      this.advanceTableForm.controls['invoiceTemplateName'].updateValueAndValidity();
      this.filteredInvoiceTemplateOptions = this.advanceTableForm.controls['invoiceTemplateName'].valueChanges.pipe(
        startWith(''),
        map(value => this._filterCT(value || ''))
      );
    });
  }

  private _filterCT(value: string): any {
    const filterValue = value.toLowerCase();
    if (!value || value.length < 3) {
      return [];
    }
    return this.InvoiceTemplateList.filter(customer => {
      return customer.invoiceTemplateName.toLowerCase().includes(filterValue);
    });
  }

  OnInvoiceTemplateSelect(selectedInvoiceTemplate: string) {
    const InvoiceTemplateName = this.InvoiceTemplateList.find(data => data.invoiceTemplateName === selectedInvoiceTemplate);
    if (selectedInvoiceTemplate) {
      this.getInvoiceTemplateID(InvoiceTemplateName.invoiceTemplateID);
    }
  }

  getInvoiceTemplateID(invoiceTemplateID: any) {
    this.invoiceTemplateID = invoiceTemplateID;
    this.advanceTableForm.patchValue({ invoiceTemplateID: this.invoiceTemplateID });
  }

  submit() {}

  onNoClick(): void {
    if (this.action === 'add') {
      this.advanceTableForm.reset();
    } else if (this.action === 'edit') {
      this.dialogRef.close();
    }
  }

  public Post(): void {
    this.advanceTableForm.patchValue({ customerGroupID: this.data.CustomerGroupID });
    this.advanceTableService.add(this.advanceTableForm.getRawValue()).subscribe(
      () => {
        this.dialogRef.close();
        this._generalService.sendUpdate('CustomerGroupInvoiceTemplateCreate:CustomerGroupInvoiceTemplateView:Success');
        this.saveDisabled = true;
      },
      () => {
        this._generalService.sendUpdate('CustomerGroupInvoiceTemplateAll:CustomerGroupInvoiceTemplateView:Failure');
        this.saveDisabled = true;
      }
    );
  }

  public Put(): void {
    this.advanceTableForm.patchValue({ customerGroupID: this.data.CustomerGroupID });
    this.advanceTableService.update(this.advanceTableForm.getRawValue()).subscribe(
      () => {
        this.dialogRef.close();
        this._generalService.sendUpdate('CustomerGroupInvoiceTemplateUpdate:CustomerGroupInvoiceTemplateView:Success');
        this.saveDisabled = true;
      },
      () => {
        this._generalService.sendUpdate('CustomerGroupInvoiceTemplateAll:CustomerGroupInvoiceTemplateView:Failure');
        this.saveDisabled = true;
      }
    );
  }

  public confirmAdd(): void {
    this.saveDisabled = false;
    if (this.action == 'edit') {
      this.Put();
    } else {
      this.Post();
    }
  }
}