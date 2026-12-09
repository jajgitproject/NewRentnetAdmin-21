import { ChangeDetectorRef, Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AcceptanceLogEntry } from '../../sendFailureEventsData.model';
import { SendFailureEventsDataService } from '../../sendFailureEventsData.service';

interface AcceptanceLogViewRow extends AcceptanceLogEntry {
  requestDisplay: string;
  responseDisplay: string;
}

@Component({
  standalone: false,
  selector: 'app-acceptance-log-dialog',
  templateUrl: './acceptance-log-dialog.component.html',
  styleUrls: ['./acceptance-log-dialog.component.scss']
})
export class AcceptanceLogDialogComponent implements OnInit {
  loading = true;
  logs: AcceptanceLogViewRow[] = [];
  travelRequestNo = '';
  reservationID = 0;
  failureReason = '';
  aggregatorName = '';
  lastApiIntegrationLogID = 0;

  constructor(
    public dialogRef: MatDialogRef<AcceptanceLogDialogComponent>,
    @Inject(MAT_DIALOG_DATA)
    public data: {
      reservationID: number;
      travelRequestNo: string;
      failureReason: string;
      aggregatorName: string;
      lastApiIntegrationLogID: number;
    },
    private service: SendFailureEventsDataService,
    private cdr: ChangeDetectorRef
  ) {
    this.reservationID = data?.reservationID ?? 0;
    this.travelRequestNo = data?.travelRequestNo ?? '';
    this.failureReason = data?.failureReason ?? '';
    this.aggregatorName = data?.aggregatorName ?? '';
    this.lastApiIntegrationLogID = data?.lastApiIntegrationLogID ?? 0;
  }

  ngOnInit(): void {
    if (this.failureReason === 'Missing') {
      this.loading = false;
      this.cdr.detectChanges();
      return;
    }

    this.service
      .getAcceptanceLogs(this.reservationID, {
        failureReason: this.failureReason || 'Failed',
        apiIntegrationLogId: this.lastApiIntegrationLogID,
        travelRequestNo: this.travelRequestNo,
        aggregatorName: this.aggregatorName
      })
      .subscribe({
        next: (rows) => {
          this.logs = (Array.isArray(rows) ? rows : []).map((item) => this.mapRow(item));
          this.loading = false;
          this.cdr.detectChanges();
        },
        error: () => {
          this.loading = false;
          this.logs = [];
          this.cdr.detectChanges();
        }
      });
  }

  getStatusClass(status: string): string {
    return (status || '').toLowerCase() === 'success' ? 'text-success' : 'text-danger';
  }

  private mapRow(item: any): AcceptanceLogViewRow {
    const request = item.request ?? item.Request ?? '';
    const response = item.response ?? item.Response ?? '';
    return {
      apiIntegrationLogID: item.apiIntegrationLogID ?? item.ApiIntegrationLogID ?? 0,
      reservationID: item.reservationID ?? item.ReservationID ?? 0,
      travelRequestNo: item.travelRequestNo ?? item.TravelRequestNo ?? '',
      eventName: item.eventName ?? item.EventName ?? '',
      eventStatus: item.eventStatus ?? item.EventStatus ?? '',
      request,
      response,
      sendDateTime: item.sendDateTime ?? item.SendDateTime ?? null,
      aggregator: item.aggregator ?? item.Aggregator ?? '',
      sentBy: item.sentBy ?? item.SentBy ?? 0,
      requestDisplay: this.formatPayload(request),
      responseDisplay: this.formatPayload(response)
    };
  }

  private formatPayload(value: unknown): string {
    if (value == null) {
      return '';
    }
    if (typeof value === 'object') {
      try {
        return JSON.stringify(value, null, 2);
      } catch {
        return String(value);
      }
    }
    const text = String(value);
    if (!text.trim()) {
      return '';
    }
    try {
      return JSON.stringify(JSON.parse(text), null, 2);
    } catch {
      return text;
    }
  }
}