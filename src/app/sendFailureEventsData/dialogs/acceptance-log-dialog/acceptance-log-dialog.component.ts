import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { AcceptanceLogEntry } from '../../sendFailureEventsData.model';
import { SendFailureEventsDataService } from '../../sendFailureEventsData.service';

@Component({
  standalone: false,
  selector: 'app-acceptance-log-dialog',
  templateUrl: './acceptance-log-dialog.component.html',
  styleUrls: ['./acceptance-log-dialog.component.scss']
})
export class AcceptanceLogDialogComponent implements OnInit {
  loading = true;
  logs: AcceptanceLogEntry[] = [];
  travelRequestNo = '';
  reservationID = 0;

  constructor(
    public dialogRef: MatDialogRef<AcceptanceLogDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: { reservationID: number; travelRequestNo: string },
    private service: SendFailureEventsDataService
  ) {
    this.reservationID = data?.reservationID ?? 0;
    this.travelRequestNo = data?.travelRequestNo ?? '';
  }

  ngOnInit(): void {
    this.service.getAcceptanceLogs(this.reservationID).subscribe({
      next: (rows) => {
        this.logs = (Array.isArray(rows) ? rows : []).map((item) => this.mapRow(item));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
      }
    });
  }

  getStatusClass(status: string): string {
    return (status || '').toLowerCase() === 'success' ? 'text-success' : 'text-danger';
  }

  parseJson(value: any): any {
    if (value == null) {
      return null;
    }
    if (typeof value === 'object') {
      return value;
    }
    try {
      return JSON.parse(value);
    } catch {
      return value;
    }
  }

  private mapRow(item: any): AcceptanceLogEntry {
    return {
      apiIntegrationLogID: item.apiIntegrationLogID ?? item.ApiIntegrationLogID ?? 0,
      reservationID: item.reservationID ?? item.ReservationID ?? 0,
      travelRequestNo: item.travelRequestNo ?? item.TravelRequestNo ?? '',
      eventName: item.eventName ?? item.EventName ?? '',
      eventStatus: item.eventStatus ?? item.EventStatus ?? '',
      request: item.request ?? item.Request ?? '',
      response: item.response ?? item.Response ?? '',
      sendDateTime: item.sendDateTime ?? item.SendDateTime ?? null,
      aggregator: item.aggregator ?? item.Aggregator ?? '',
      sentBy: item.sentBy ?? item.SentBy ?? 0
    };
  }
}