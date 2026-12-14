// @ts-nocheck
import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { GtrackApiLogService } from './gtrackApiLog.service';

@Component({
  standalone: false,
  selector: 'app-gtrack-api-log',
  templateUrl: './gtrackApiLog.component.html',
  styleUrls: ['./gtrackApiLog.component.scss'],
})
export class GtrackApiLogComponent implements OnInit {
  apiNames = [
    'eco_vehicle_status.php',
    'eco_booking.php',
    'eco_kmapidate.php',
    'diagnosticapi.php',
    'bulklatlongapi.php',
  ];
  apiName = '';
  reservationId = '';
  pickupFrom: Date | null = null;
  pickupTo: Date | null = null;
  loading = false;
  rows: any[] = [];
  columns = [
    'apiName',
    'reservationId',
    'registrationNumber',
    'pickupDate',
    'requestDateTime',
    'status',
    'requestParameters',
    'responseBody',
  ];

  constructor(
    private service: GtrackApiLogService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.search();
  }

  search(): void {
    this.loading = true;
    this.service
      .search({
        apiName: this.apiName || undefined,
        reservationId: this.parseId(this.reservationId),
        pickupFrom: this.formatDate(this.pickupFrom),
        pickupTo: this.formatDate(this.pickupTo),
      })
      .subscribe(
        (data) => {
          this.loading = false;
          this.rows = Array.isArray(data) ? data : [];
        },
        () => {
          this.loading = false;
          this.rows = [];
          this.snackBar.open('Could not load GTrack API logs.', '', { duration: 3000 });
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
