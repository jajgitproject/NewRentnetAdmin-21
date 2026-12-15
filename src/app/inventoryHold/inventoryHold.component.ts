// @ts-nocheck
import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { InventoryHoldService } from './inventoryHold.service';
import { InventoryHoldVehicle } from './inventoryHold.model';
import { InventoryHoldStatusDialogComponent } from './dialogs/status-dialog/status-dialog.component';
import { InventoryHoldHistoryDialogComponent } from './dialogs/history-dialog/history-dialog.component';

@Component({
  standalone: false,
  selector: 'app-inventory-hold',
  templateUrl: './inventoryHold.component.html',
  styleUrls: ['./inventoryHold.component.sass'],
})
export class InventoryHoldComponent implements OnInit {
  registrationNumberControl = new FormControl('');
  searchLoading = false;
  vehicle: InventoryHoldVehicle | null = null;
  searched = false;

  constructor(
    private inventoryHoldService: InventoryHoldService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {}

  searchVehicle(): void {
    const raw = (this.registrationNumberControl.value || '').trim();
    if (!raw) {
      this.showNotification('snackbar-danger', 'Enter a registration number.', 'bottom', 'center');
      return;
    }

    this.searchLoading = true;
    this.searched = true;
    this.vehicle = null;
    this.inventoryHoldService.searchByRegistrationNumber(raw).subscribe(
      (data) => {
        this.searchLoading = false;
        if (!data) {
          return;
        }
        this.vehicle = new InventoryHoldVehicle({
          inventoryID: data.inventoryID ?? data.InventoryID,
          registrationNumber: data.registrationNumber ?? data.RegistrationNumber,
          vehicle: data.vehicle ?? data.Vehicle,
          vehicleCategory: data.vehicleCategory ?? data.VehicleCategory,
          supplierName: data.supplierName ?? data.SupplierName,
          locationHub: data.locationHub ?? data.LocationHub,
          status: data.status ?? data.Status,
          onHoldReason: data.onHoldReason ?? data.OnHoldReason,
          onHoldReasonRemark: data.onHoldReasonRemark ?? data.OnHoldReasonRemark,
          onHoldByName: data.onHoldByName ?? data.OnHoldByName,
          onHoldDate: data.onHoldDate ?? data.OnHoldDate,
          onHoldTime: data.onHoldTime ?? data.OnHoldTime,
        });
      },
      () => {
        this.searchLoading = false;
        this.vehicle = null;
      }
    );
  }

  openHistoryDialog(): void {
    if (!this.vehicle?.inventoryID) {
      return;
    }

    this.dialog.open(InventoryHoldHistoryDialogComponent, {
      width: '960px',
      maxWidth: '96vw',
      data: { vehicle: this.vehicle },
    });
  }

  openStatusDialog(): void {
    if (!this.vehicle?.inventoryID) {
      return;
    }

    const dialogRef = this.dialog.open(InventoryHoldStatusDialogComponent, {
      width: '520px',
      disableClose: true,
      data: { vehicle: this.vehicle },
    });

    dialogRef.afterClosed().subscribe((saved) => {
      if (saved) {
        this.searchVehicle();
      }
    });
  }

  isOnHold(status?: string): boolean {
    const normalized = String(status || '')
      .trim()
      .toLowerCase()
      .replace(/\s+/g, '');
    return normalized === 'onhold';
  }

  showNotification(colorName, text, placementFrom, placementAlign): void {
    this.snackBar.open(text, '', {
      duration: 2500,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName,
    });
  }
}