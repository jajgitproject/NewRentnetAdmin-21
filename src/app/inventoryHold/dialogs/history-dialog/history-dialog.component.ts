// @ts-nocheck
import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { of } from 'rxjs';
import { catchError, finalize, timeout } from 'rxjs/operators';
import { InventoryHoldService } from '../../inventoryHold.service';
import { OnHoldHistoryItem } from '../../inventoryHold.model';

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
              onHoldDate: this.formatDate(row.onHoldDate ?? row.OnHoldDate),
              onHoldTime: this.formatTime(row.onHoldTime ?? row.OnHoldTime),
            })
        );
        this.cdr.detectChanges();
      });
  }

  private formatDate(value: any): string {
    if (!value) {
      return '';
    }
    if (typeof value === 'string' && value.includes('T')) {
      return value.split('T')[0];
    }
    return String(value).split(' ')[0];
  }

  private formatTime(value: any): string {
    if (value == null || value === '') {
      return '';
    }

    if (typeof value === 'string') {
      const trimmed = value.trim();
      const withoutMs = trimmed.includes('.') ? trimmed.split('.')[0] : trimmed;
      return withoutMs.length >= 8 ? withoutMs.substring(0, 8) : withoutMs;
    }

    if (typeof value === 'object') {
      const hours = value.hours ?? value.Hours;
      const minutes = value.minutes ?? value.Minutes;
      const seconds = value.seconds ?? value.Seconds;
      if (hours != null && minutes != null && seconds != null) {
        return [hours, minutes, seconds]
          .map((part) => String(part).padStart(2, '0'))
          .join(':');
      }
    }

    const text = String(value);
    const withoutMs = text.includes('.') ? text.split('.')[0] : text;
    return withoutMs.length >= 8 ? withoutMs.substring(0, 8) : withoutMs;
  }

  onClose(): void {
    this.dialogRef.close();
  }
}