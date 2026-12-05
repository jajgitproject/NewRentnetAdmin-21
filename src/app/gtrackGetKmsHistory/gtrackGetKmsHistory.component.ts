// @ts-nocheck
import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { GtrackGetKmsHistoryService } from './gtrackGetKmsHistory.service';

@Component({
  standalone: false,
  selector: 'app-gtrack-get-kms-history',
  templateUrl: './gtrackGetKmsHistory.component.html',
  styleUrls: ['./gtrackGetKmsHistory.component.scss'],
})
export class GtrackGetKmsHistoryComponent implements OnInit {
  fromDate: Date | null = null;
  toDate: Date | null = null;
  reservationId = '';
  dutySlipId = '';
  loading = false;
  rows: any[] = [];
  columns = [
    'reservationId',
    'dutySlipId',
    'customerName',
    'guestName',
    'registrationNumber',
    'retrievedP2PKms',
    'fromDateTime',
    'toDateTime',
    'requestDateTime',
    'status',
    'source',
    'message',
  ];

  constructor(
    private service: GtrackGetKmsHistoryService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    const today = new Date();
    this.toDate = today;
    this.fromDate = new Date(today.getFullYear(), today.getMonth(), today.getDate() - 7);
    this.search();
  }

  search(): void {
    this.loading = true;
    this.service
      .search({
        fromDate: this.formatDate(this.fromDate),
        toDate: this.formatDate(this.toDate),
        reservationId: this.parseId(this.reservationId),
        dutySlipId: this.parseId(this.dutySlipId),
        pageNumber: 1,
        pageSize: 100,
      })
      .subscribe(
        (data) => {
          this.loading = false;
          this.rows = Array.isArray(data) ? data : [];
        },
        () => {
          this.loading = false;
          this.rows = [];
          this.snackBar.open('Could not load Get KMS history.', '', { duration: 3000 });
        }
      );
  }

  private parseId(value: string): number | undefined {
    const n = Number(String(value || '').trim());
    return n > 0 ? n : undefined;
  }

  private formatDate(value: Date | null): string | undefined {
    if (!value) {
      return undefined;
    }
    const y = value.getFullYear();
    const m = String(value.getMonth() + 1).padStart(2, '0');
    const d = String(value.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  }
}
