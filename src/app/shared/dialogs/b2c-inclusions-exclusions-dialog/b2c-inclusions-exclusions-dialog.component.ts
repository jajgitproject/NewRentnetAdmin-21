// @ts-nocheck
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { B2cInclusionsExclusions } from '../../b2c-booking-inclusions.util';

export interface B2cInclusionsExclusionsDialogData {
  inclusions: string[];
  exclusions: string[];
}

@Component({
  standalone: false,
  selector: 'app-b2c-inclusions-exclusions-dialog',
  templateUrl: './b2c-inclusions-exclusions-dialog.component.html',
  styleUrls: ['./b2c-inclusions-exclusions-dialog.component.scss'],
})
export class B2cInclusionsExclusionsDialogComponent {
  inclusions: string[] = [];
  exclusions: string[] = [];

  constructor(
    public dialogRef: MatDialogRef<B2cInclusionsExclusionsDialogComponent>,
    @Inject(MAT_DIALOG_DATA) data: B2cInclusionsExclusionsDialogData | B2cInclusionsExclusions
  ) {
    this.inclusions = data?.inclusions ?? [];
    this.exclusions = data?.exclusions ?? [];
  }

  close(): void {
    this.dialogRef.close();
  }
}