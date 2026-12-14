// @ts-nocheck
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { B2cInclusionsExclusionsDialogComponent } from './b2c-inclusions-exclusions-dialog.component';

@NgModule({
  declarations: [B2cInclusionsExclusionsDialogComponent],
  imports: [CommonModule, MatButtonModule, MatDialogModule],
  exports: [B2cInclusionsExclusionsDialogComponent],
})
export class B2cInclusionsExclusionsDialogModule {}