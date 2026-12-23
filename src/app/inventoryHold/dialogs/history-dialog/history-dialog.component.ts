// @ts-nocheck
import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { catchError, finalize, timeout } from 'rxjs/operators';
import { InventoryHoldService } from '../../inventoryHold.service';
import {
  formatInventoryHoldDate,
  formatInventoryHoldTime,
  OnHoldHistoryItem,
} from '../../inventoryHold.model';

@Component({
  standalone: false,
  selector: 'app-inventory-hold-history-dialog',
  templateUrl: './history-dialog.component.html',
  styleUrls: ['./history-dialog.component.sass'],
})
export class InventoryHoldHistoryDialogComponent implements OnInit {
  history: OnHoldHistoryItem[] = [];
  loading = true;
  loadError = '';
  inventoryId = 0;
  registrationNumber = '';

  constructor(
    private inventoryHoldService: InventoryHoldService,
    private cdr: ChangeDetectorRef,
    public dialogRef: MatDialogRef<InventoryHoldHistoryDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { vehicle: any }
  ) {
    const vehicle = data?.vehicle || {};
    this.inventoryId = Number(vehicle.inventoryID ?? vehicle.InventoryID ?? 0);
    this.registrationNumber =
      vehicle.registrationNumber ?? vehicle.RegistrationNumber ?? '';
  }

  ngOnInit(): void {
    this.loadHistory();
  }

  loadHistory(): void {
    if (!this.inventoryId) {
      this.loading = false;
      this.loadError = 'Invalid vehicle.';
      this.cdr.detectChanges();
      return;
    }

    this.loading = true;
    this.loadError = '';
    this.history = [];
    this.cdr.detectChanges();

    this.inventoryHoldService
      .getHoldHistory(this.inventoryId)
      .pipe(
        timeout(30000),
        catchError((err) => {
          const message =
            typeof err === 'string'
              ? err
              : err?.name === 'TimeoutError'
                ? 'Timed out while loading hold history.'
                : typeof err?.error === 'string'
                  ? err.error
                  : err?.error?.message || err?.message || 'Unable to load hold history.';
          this.loadError = message;
          return of([]);
        }),
        finalize(() => {
          this.loading = false;
          this.cdr.detectChanges();
        })
      )
      .subscribe((rows) => {
        this.history = (Array.isArray(rows) ? rows : []).map(
          (row) =>
            new OnHoldHistoryItem({
              onHoldLogID: row.onHoldLogID ?? row.OnHoldLogID,
              status: row.status ?? row.Status,
              onHoldReason: row.onHoldReason ?? row.OnHoldReason,
              onHoldReasonRemark: row.onHoldReasonRemark ?? row.OnHoldReasonRemark,
              onHoldByName: row.onHoldByName ?? row.OnHoldByName,
              onHoldDate: formatInventoryHoldDate(row.onHoldDate ?? row.OnHoldDate),
              onHoldTime: formatInventoryHoldTime(row.onHoldTime ?? row.OnHoldTime),
            })
        );
        this.cdr.detectChanges();
      });
  }

  onClose(): void {
    this.dialogRef.close();
  }
}