// @ts-nocheck
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { DriverInventoryAssociation } from '../../../driverInventoryAssociation/driverInventoryAssociation.model';

export interface InventoryOnHoldDetailsDialogData {
  row: DriverInventoryAssociation;
  heldSinceLabel?: string;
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

  close(): void {
    this.dialogRef.close();
  }
}