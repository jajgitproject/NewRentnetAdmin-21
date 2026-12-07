// @ts-nocheck
import { Component, OnInit } from '@angular/core';
import { SupplierEmailService } from '../supplierEmail/supplier-email.service';

@Component({
  standalone: false,
  selector: 'app-supplier-email-history',
  templateUrl: './supplier-email-history.component.html',
  styleUrls: ['./supplier-email-history.component.sass'],
})
export class SupplierEmailHistoryComponent implements OnInit {
  items: any[] = [];
  totalRecords = 0;
  pageNumber = 0;

  constructor(private supplierEmailService: SupplierEmailService) {}

  ngOnInit(): void {
    this.loadPage();
  }

  loadPage(): void {
    this.supplierEmailService.getHistoryPage(this.pageNumber).subscribe((data) => {
      const rows = data?.items ?? [];
      this.items = (rows || []).map((row: any) => this.normalizeHistoryRow(row));
      this.totalRecords = data?.totalRecords ?? 0;
    });
  }

  previousPage(): void {
    if (this.pageNumber > 0) {
      this.pageNumber -= 1;
      this.loadPage();
    }
  }

  nextPage(): void {
    this.pageNumber += 1;
    this.loadPage();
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