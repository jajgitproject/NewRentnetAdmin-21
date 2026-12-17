// @ts-nocheck
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DriverInventoryAssociation } from '../../../driverInventoryAssociation/driverInventoryAssociation.model';
import { InventoryOnHoldAlertComponent } from '../inventory-on-hold-alert/inventory-on-hold-alert.component';

export interface InventoryOnHoldDetailsDialogData {
  row: DriverInventoryAssociation;
  heldSinceLabel?: string;
  holdReasonLabel?: string;
  holdByLabel?: string;
  holdRemarkLabel?: string;
}

@Component({
  standalone: false,
  selector: 'app-inventory-on-hold-details-dialog',
  templateUrl: './inventory-on-hold-details-dialog.component.html',
  styleUrls: ['./inventory-on-hold-details-dialog.component.scss'],
})
export class InventoryOnHoldDetailsDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<InventoryOnHoldDetailsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: InventoryOnHoldDetailsDialogData
  ) {}

  get row(): DriverInventoryAssociation {
    return this.data?.row;
  }

  get registrationNumber(): string {
    return (
      this.row?.inventoryName ||
      this.row?.inventory ||
      this.row?.registrationNumber ||
      ''
    );
  }

  get heldSinceLabel(): string {
    return this.data?.heldSinceLabel || '—';
  }

  get holdReasonLabel(): string {
    return this.data?.holdReasonLabel ?? this.formatOnHoldReason(this.row);
  }

  get holdByLabel(): string {
    return (this.row?.onHoldByName ?? this.data?.holdByLabel ?? '—').toString() || '—';
  }

  get holdRemarkLabel(): string {
    const remark = (this.row?.onHoldReasonRemark ?? this.data?.holdRemarkLabel ?? '').toString().trim();
    const reason = (this.row?.onHoldReason ?? '').toString().trim();
    if (!remark || remark === reason) {
      return '';
    }
    return remark;
  }

  private formatOnHoldReason(row: DriverInventoryAssociation): string {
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

  close(): void {
    this.dialogRef.close();
  }
}