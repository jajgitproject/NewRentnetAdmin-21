// @ts-nocheck
import { ChangeDetectorRef, Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { InvoiceHomeService } from '../../invoiceHome.service';
import {
  InvoiceVoidLogDisplayResolution,
  InvoiceVoidLogEntry,
} from '../../invoice-void-log.model';

@Component({
  standalone: false,
  selector: 'app-invoice-void-log-dialog',
  templateUrl: './invoice-void-log-dialog.component.html',
  styleUrls: ['./invoice-void-log-dialog.component.sass']
})
export class InvoiceVoidLogDialogComponent {
  isLoading = true;
  rows: InvoiceVoidLogEntry[] = [];
  expandedLogId: number | null = null;

  constructor(
    public dialogRef: MatDialogRef<InvoiceVoidLogDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    private invoiceHomeService: InvoiceHomeService,
    private snackBar: MatSnackBar,
    private cdr: ChangeDetectorRef
  ) {
    this.loadLog();
  }

  loadLog(): void {
    const invoiceId = this.data?.invoiceID ?? this.data?.invoiceId ?? this.data?.InvoiceID;
    if (!invoiceId) {
      this.isLoading = false;
      return;
    }

    this.isLoading = true;
    this.invoiceHomeService.getVoidLogs(invoiceId).subscribe({
      next: (res) => {
        const list = Array.isArray(res) ? res : [];
        const resolveRequest = InvoiceVoidLogEntry.buildResolveRequest(list);
        this.invoiceHomeService.resolveVoidLogDisplay(resolveRequest).subscribe({
          next: (displayRes) => {
            this.isLoading = false;
            const display = new InvoiceVoidLogDisplayResolution(displayRes);
            this.rows = list.map((row) => new InvoiceVoidLogEntry(row, display));
            if (this.rows.length) {
              this.expandedLogId = this.rows[0].invoiceVoidLogID;
            }
            this.cdr.detectChanges();
          },
          error: () => {
            this.isLoading = false;
            this.rows = list.map((row) => new InvoiceVoidLogEntry(row));
            if (this.rows.length) {
              this.expandedLogId = this.rows[0].invoiceVoidLogID;
            }
            this.cdr.detectChanges();
          },
        });
      },
      error: () => {
        this.isLoading = false;
        this.rows = [];
        this.snackBar.open('Failed to load invoice void logs.', 'Close', { duration: 4000 });
        this.cdr.detectChanges();
      }
    });
  }

  toggleExpanded(logId: number): void {
    this.expandedLogId = this.expandedLogId === logId ? null : logId;
  }

  userDisplay(row: InvoiceVoidLogEntry): string {
    const name = (row.invoiceVoidByName || '').trim();
    if (name) {
      return name;
    }
    if (row.invoiceVoidByID) {
      return `User #${row.invoiceVoidByID}`;
    }
    return '—';
  }

  close(): void {
    this.dialogRef.close();
  }
}