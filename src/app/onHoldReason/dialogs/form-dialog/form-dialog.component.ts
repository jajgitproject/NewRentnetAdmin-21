// @ts-nocheck
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { FormControl, Validators, FormGroup, FormBuilder } from '@angular/forms';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { GeneralService } from '../../../general/general.service';
import { OnHoldReasonService } from '../../onHoldReason.service';
import { OnHoldReason } from '../../onHoldReason.model';

@Component({
  standalone: false,
  selector: 'app-form-dialog',
  templateUrl: './form-dialog.component.html',
  styleUrls: ['./form-dialog.component.sass'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }],
})
export class FormDialogComponent {
  action: string;
  dialogTitle: string;
  advanceTableForm: FormGroup;
  advanceTable: OnHoldReason;
  saveDisabled: boolean = true;

  constructor(
    public dialogRef: MatDialogRef<FormDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public advanceTableService: OnHoldReasonService,
    private fb: FormBuilder,
    public _generalService: GeneralService
  ) {
    this.action = data.action;
    if (this.action === 'edit') {
      this.dialogTitle = 'On Hold Reason';
      this.advanceTable = data.advanceTable;
    } else {
      this.dialogTitle = 'On Hold Reason';
      this.advanceTable = new OnHoldReason({});
      this.advanceTable.activationStatus = true;
    }
    this.advanceTableForm = this.createContactForm();
  }

  createContactForm(): FormGroup {
    return this.fb.group({
      onHoldReasonID: [this.advanceTable.onHoldReasonID],
      onHoldReason: [
        this.advanceTable.onHoldReason,
        [Validators.required, this.noWhitespaceValidator],
      ],
      activationStatus: [this.advanceTable.activationStatus],
    });
  }

  public noWhitespaceValidator(control: FormControl) {
    const isWhitespace = (control.value || '').trim().length === 0;
    const isValid = !isWhitespace;
    return isValid ? null : { whitespace: true };
  }

  submit() {}

  onNoClick(): void {
    if (this.action === 'add') {
      this.advanceTableForm.reset();
      this.advanceTableForm.patchValue({ activationStatus: true });
    } else if (this.action === 'edit') {
      this.dialogRef.close();
    }
  }

  public Post(): void {
    this.advanceTableService.add(this.advanceTableForm.getRawValue()).subscribe(
      (response) => {
        this.dialogRef.close();
        this._generalService.sendUpdate(
          'OnHoldReasonCreate:OnHoldReasonView:Success'
        );
        this.saveDisabled = true;
      },
      (error) => {
        this._generalService.sendUpdate('OnHoldReasonAll:OnHoldReasonView:Failure');
        this.saveDisabled = true;
      }
    );
  }

  public Put(): void {
    this.advanceTableService
      .update(this.advanceTableForm.getRawValue())
      .subscribe(
        (response) => {
          this.dialogRef.close();
          this._generalService.sendUpdate(
            'OnHoldReasonUpdate:OnHoldReasonView:Success'
          );
          this.saveDisabled = true;
        },
        (error) => {
          this._generalService.sendUpdate(
            'OnHoldReasonAll:OnHoldReasonView:Failure'
          );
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