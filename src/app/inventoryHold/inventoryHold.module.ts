import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialogModule } from '@angular/material/dialog';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSelectModule } from '@angular/material/select';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { InventoryHoldRoutingModule } from './inventoryHold-routing.module';
import { InventoryHoldComponent } from './inventoryHold.component';
import { InventoryHoldService } from './inventoryHold.service';
import { InventoryHoldStatusDialogComponent } from './dialogs/status-dialog/status-dialog.component';
import { InventoryHoldHistoryDialogComponent } from './dialogs/history-dialog/history-dialog.component';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { MatAutocompleteModule } from '@angular/material/autocomplete';

@NgModule({
  declarations: [
    InventoryHoldComponent,
    InventoryHoldStatusDialogComponent,
    InventoryHoldHistoryDialogComponent,
  ],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    InventoryHoldRoutingModule,
    MatButtonModule,
    MatDialogModule,
    MatFormFieldModule,
    MatInputModule,
    MatSelectModule,
    MatSnackBarModule,
    MatProgressSpinnerModule,
    MatAutocompleteModule,
  ],
  providers: [InventoryHoldService],
})
export class InventoryHoldModule {}