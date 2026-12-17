// @ts-nocheck
import { Component, Inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { InventoryHoldService } from '../../inventoryHold.service';
import { OnHoldReasonDropDown } from '../../inventoryHold.model';

@Component({
  standalone: false,
  selector: 'app-inventory-hold-status-dialog',
  templateUrl: './status-dialog.component.html',
  styleUrls: ['./status-dialog.component.sass'],
})
export class InventoryHoldStatusDialogComponent implements OnInit {
  form: FormGroup;
  reasons: OnHoldReasonDropDown[] = [];
  saving = false;
  readonly statusOptions = ['On Hold', 'Active'];

  constructor(
    private fb: FormBuilder,
    private inventoryHoldService: InventoryHoldService,
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<InventoryHoldStatusDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { vehicle: any }
  ) {
    const currentStatus = this.normalizeStatus(data?.vehicle?.status);
    this.form = this.fb.group({
      status: [currentStatus || 'On Hold', Validators.required],
      onHoldReasonID: [null],
      onHoldReasonRemark: ['', [Validators.maxLength(500)]],
    });
  }

  ngOnInit(): void {
    this.inventoryHoldService.getOnHoldReasons().subscribe(
      (list) => {
        this.reasons = (list || []).map((item) => ({
          onHoldReasonID: item.onHoldReasonID ?? item.OnHoldReasonID,
          onHoldReason: item.onHoldReason ?? item.OnHoldReason,
        }));
      },
      () => {
        this.reasons = [];
      }
    );

    this.form.get('status')?.valueChanges.subscribe(() => this.applyReasonValidators());
    this.applyReasonValidators();
  }

  private normalizeStatus(status: string): string {
    const compact = String(status || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '');
    if (compact === 'onhold') {
      return 'On Hold';
    }
    if (compact === 'active') {
      return 'Active';
    }
    return 'On Hold';
  }

  private applyReasonValidators(): void {
    const reasonControl = this.form.get('onHoldReasonID');
    if (!reasonControl) {
      return;
    }
    if (this.form.get('status')?.value === 'On Hold') {
      reasonControl.setValidators([Validators.required]);
    } else {
      reasonControl.clearValidators();
      reasonControl.setValue(null);
    }
    reasonControl.updateValueAndValidity();
  }

  onCancel(): void {
    this.dialogRef.close(false);
  }

  onSave(): void {
    this.applyReasonValidators();
    if (this.form.invalid || !this.data?.vehicle?.inventoryID) {
      this.form.markAllAsTouched();
      return;
    }

    const value = this.form.getRawValue();
    this.saving = true;
    this.inventoryHoldService
      .applyStatus({
        inventoryID: this.data.vehicle.inventoryID,
        userID: 0,
        status: value.status,
        onHoldReasonID: value.onHoldReasonID,
        onHoldReasonRemark: (value.onHoldReasonRemark || '').trim(),
      })
      .subscribe(
        () => {
          this.saving = false;
          this.snackBar.open('Inventory status updated successfully.', '', {
            duration: 2500,
            panelClass: 'snackbar-success',
          });
          this.dialogRef.close(true);
        },
        (error) => {
          this.saving = false;
          const message = this.getErrorMessage(error);
          this.snackBar.open(message, '', {
            duration: 3500,
            panelClass: 'snackbar-danger',
          });
        }
      );
  }

  private getErrorMessage(error: any): string {
    if (typeof error?.error === 'string' && error.error.trim()) {
      return error.error.trim();
    }

    const body = error?.error;
    if (body && typeof body === 'object') {
      const candidates = [
        body.message,
        body.Message,
        body.title,
        body.Title,
        body.error,
        body.Error,
      ];
      for (const candidate of candidates) {
        if (typeof candidate === 'string' && candidate.trim()) {
          return candidate.trim();
        }
      }
    }

    if (typeof error?.message === 'string' && error.message.trim()) {
      return error.message.trim();
    }

    return 'Unable to update inventory status.';
  }
}