// @ts-nocheck
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { InventoryHoldService } from './inventoryHold.service';
import { formatInventoryHoldDateTime, InventoryHoldVehicle } from './inventoryHold.model';
import { InventoryHoldStatusDialogComponent } from './dialogs/status-dialog/status-dialog.component';
import { InventoryHoldHistoryDialogComponent } from './dialogs/history-dialog/history-dialog.component';
import { Subject, of } from 'rxjs';
import {
  catchError,
  debounceTime,
  distinctUntilChanged,
  finalize,
  map,
  switchMap,
  takeUntil,
} from 'rxjs/operators';

@Component({
  standalone: false,
  selector: 'app-inventory-hold',
  templateUrl: './inventoryHold.component.html',
  styleUrls: ['./inventoryHold.component.sass'],
})
export class InventoryHoldComponent implements OnInit, OnDestroy {
  private static readonly MIN_REGISTRATION_SEARCH_LENGTH = 4;

  registrationNumberControl = new FormControl('');
  searchLoading = false;
  vehicle: InventoryHoldVehicle | null = null;
  searched = false;
  vehicleOptions: InventoryHoldVehicle[] = [];
  vehicleSearchLoading = false;

  private readonly destroy$ = new Subject<void>();

  constructor(
    private inventoryHoldService: InventoryHoldService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.registrationNumberControl.valueChanges
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        switchMap((value) => this.loadVehicleOptionsFromInput(value)),
        takeUntil(this.destroy$)
      )
      .subscribe((options) => {
        this.vehicleOptions = options;
      });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  searchVehicle(): void {
    const raw = this.extractRegistrationSearchTerm(this.registrationNumberControl.value);
    if (!raw) {
      this.showNotification('snackbar-danger', 'Enter a registration number.', 'bottom', 'center');
      return;
    }

    if (raw.length < InventoryHoldComponent.MIN_REGISTRATION_SEARCH_LENGTH) {
      this.showNotification(
        'snackbar-danger',
        'Enter at least 4 characters from the registration number.',
        'bottom',
        'center'
      );
      return;
    }

    this.searchLoading = true;
    this.searched = true;
    this.vehicle = null;
    this.inventoryHoldService.searchByRegistrationNumber(raw).subscribe(
      (data) => {
        this.searchLoading = false;
        const matches = this.mapSearchResults(data);
        this.vehicleOptions = matches;
        if (!matches.length) {
          return;
        }
        if (matches.length === 1) {
          this.applyVehicle(matches[0]);
          return;
        }
        this.showNotification(
          'snackbar-danger',
          'Multiple vehicles match. Select one from the list.',
          'bottom',
          'center'
        );
      },
      () => {
        this.searchLoading = false;
        this.vehicle = null;
        this.vehicleOptions = [];
      }
    );
  }

  onVehicleOptionSelected(option: InventoryHoldVehicle): void {
    if (!option) {
      return;
    }
    const registration = (option.registrationNumber || '').trim().toUpperCase();
    this.registrationNumberControl.setValue(registration, { emitEvent: false });
    this.vehicleOptions = [];
    this.vehicle = null;
    this.searched = false;
  }

  displayRegistration(option: InventoryHoldVehicle | string | null): string {
    if (!option) {
      return '';
    }
    if (typeof option === 'string') {
      return option;
    }
    return (option.registrationNumber || '').toUpperCase();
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

  formatOnHoldDateTime(vehicle?: InventoryHoldVehicle | null): string {
    if (!vehicle) {
      return '—';
    }
    const formatted = formatInventoryHoldDateTime(vehicle.onHoldDate, vehicle.onHoldTime);
    return formatted || '—';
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

  private loadVehicleOptionsFromInput(value: InventoryHoldVehicle | string | null) {
    if (this.isVehicleOption(value)) {
      return of([]);
    }

    const raw = this.extractRegistrationSearchTerm(value);
    if (!raw || raw.length < InventoryHoldComponent.MIN_REGISTRATION_SEARCH_LENGTH) {
      this.vehicleSearchLoading = false;
      return of([]);
    }

    this.vehicleSearchLoading = true;
    return this.inventoryHoldService.searchByRegistrationNumber(raw).pipe(
      map((data) => this.mapSearchResults(data)),
      catchError(() => of([])),
      finalize(() => {
        this.vehicleSearchLoading = false;
      })
    );
  }

  private applyVehicle(data: InventoryHoldVehicle | Record<string, unknown>): void {
    const vehicle = data instanceof InventoryHoldVehicle ? data : this.mapSearchRow(data);
    if (!vehicle) {
      return;
    }
    this.searched = true;
    this.vehicle = vehicle;
    const registration = (vehicle.registrationNumber || '').trim().toUpperCase();
    this.registrationNumberControl.setValue(registration, { emitEvent: false });
  }

  private mapSearchResults(data: unknown): InventoryHoldVehicle[] {
    if (data === null || data === undefined) {
      return [];
    }
    const rows = Array.isArray(data) ? data : [data];
    return rows
      .map((row) => this.mapSearchRow(row))
      .filter((row): row is InventoryHoldVehicle => !!row);
  }

  private mapSearchRow(data: unknown): InventoryHoldVehicle | null {
    if (!data || typeof data !== 'object') {
      return null;
    }
    const row = data as Record<string, unknown>;
    const inventoryID = row.inventoryID ?? row.InventoryID;
    if (!inventoryID) {
      return null;
    }
    return new InventoryHoldVehicle({
      inventoryID,
      registrationNumber: row.registrationNumber ?? row.RegistrationNumber,
      vehicle: row.vehicle ?? row.Vehicle,
      vehicleCategory: row.vehicleCategory ?? row.VehicleCategory,
      supplierName: row.supplierName ?? row.SupplierName,
      locationHub: row.locationHub ?? row.LocationHub,
      status: row.status ?? row.Status,
      onHoldReason: row.onHoldReason ?? row.OnHoldReason,
      onHoldReasonRemark: row.onHoldReasonRemark ?? row.OnHoldReasonRemark,
      onHoldByName: row.onHoldByName ?? row.OnHoldByName,
      onHoldDate: row.onHoldDate ?? row.OnHoldDate,
      onHoldTime: row.onHoldTime ?? row.OnHoldTime,
    });
  }

  private extractRegistrationSearchTerm(value: InventoryHoldVehicle | string | null): string {
    if (this.isVehicleOption(value)) {
      return (value.registrationNumber || '').trim();
    }
    return (value || '').toString().trim();
  }

  private isVehicleOption(value: unknown): value is InventoryHoldVehicle {
    return !!value && typeof value === 'object' && 'inventoryID' in (value as object);
  }
}