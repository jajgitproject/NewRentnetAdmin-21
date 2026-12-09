// @ts-nocheck
import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { SupplierEmailService } from '../supplierEmail/supplier-email.service';

@Component({
  standalone: false,
  selector: 'app-supplier-email-history-dialog',
  templateUrl: './supplier-email-history-dialog.component.html',
  styleUrls: ['./supplier-email-history-dialog.component.sass'],
})
export class SupplierEmailHistoryDialogComponent implements OnInit {
  items: any[] = [];
  loadError = '';

  constructor(
    public dialogRef: MatDialogRef<SupplierEmailHistoryDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { reservationId: number },
    private supplierEmailService: SupplierEmailService,
    private cdr: ChangeDetectorRef
  ) {}

  ngOnInit(): void {
    const reservationId = Number(this.data?.reservationId);
    if (!reservationId) {
      return;
    }
    this.supplierEmailService.getHistoryByReservation(reservationId).subscribe({
      next: (rows) => {
        this.loadError = '';
        this.items = (rows || []).map((row: any) => this.normalizeHistoryRow(row));
        this.cdr.detectChanges();
      },
      error: (err) => {
        this.items = [];
        this.loadError =
          typeof err === 'string'
            ? err
            : err?.error?.message || err?.message || 'Could not load email history.';
        this.cdr.detectChanges();
      },
    });
  }

  private normalizeHistoryRow(row: any): any {
    if (!row || typeof row !== 'object') {
      return row;
    }
    return {
      ...row,
      transactionDisplayId: row.transactionDisplayId ?? row.TransactionDisplayId,
      reservationId: row.reservationId ?? row.ReservationId,
      supplierName: row.supplierName ?? row.SupplierName,
      toEmail: row.toEmail ?? row.ToEmail,
      ccCombined: row.ccCombined ?? row.CcCombined,
      sentByName: row.sentByName ?? row.SentByName,
      sentDate: row.sentDate ?? row.SentDate,
      sentTime: row.sentTime ?? row.SentTime,
      emailStatus: row.emailStatus ?? row.EmailStatus,
      emailType: row.emailType ?? row.EmailType,
      attachmentCount: row.attachmentCount ?? row.AttachmentCount,
    };
  }

  formatAttachmentCount(item: any): string {
    const raw = item?.attachmentCount;
    if (raw === null || raw === undefined || raw === '') {
      return '—';
    }
    const count = Number(raw);
    if (Number.isNaN(count) || count < 0) {
      return '—';
    }
    if (count === 0) {
      return 'None';
    }
    return count === 1 ? '1' : String(count);
  }
}