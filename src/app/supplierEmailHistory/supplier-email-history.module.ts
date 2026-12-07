import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MatButtonModule } from '@angular/material/button';
import { SupplierEmailHistoryComponent } from './supplier-email-history.component';
import { SupplierEmailHistoryRoutingModule } from './supplier-email-history-routing.module';
import { SupplierEmailHistoryDialogComponent } from './supplier-email-history-dialog.component';
import { MatDialogModule } from '@angular/material/dialog';

@NgModule({
  declarations: [SupplierEmailHistoryComponent, SupplierEmailHistoryDialogComponent],
  imports: [CommonModule, SupplierEmailHistoryRoutingModule, MatButtonModule, MatDialogModule],
  exports: [SupplierEmailHistoryDialogComponent],
})
export class SupplierEmailHistoryModule {}