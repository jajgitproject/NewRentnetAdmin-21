import { Component } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormControl } from '@angular/forms';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import moment from 'moment';
import { GeneralService } from '../general/general.service';
import { SendFailureEventsDataService } from './sendFailureEventsData.service';
import { SendFailureEventsDataRow } from './sendFailureEventsData.model';
import { AcceptanceLogDialogComponent } from './dialogs/acceptance-log-dialog/acceptance-log-dialog.component';

@Component({
  standalone: false,
  selector: 'app-send-failure-events-data',
  templateUrl: './sendFailureEventsData.component.html',
  styleUrls: ['./sendFailureEventsData.component.scss'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})
export class SendFailureEventsDataComponent {
  private readonly autocompleteMinPrefixLength = 3;

  displayedColumns = [
    'travelRequestNo',
    'reservationNo',
    'customerName',
    'pickupDateTime',
    'failureReason',
    'actions'
  ];

  dataSource: SendFailureEventsDataRow[] = [];
  totalCount = 0;
  pageNumber = 0;
  pageSize = 50;
  loading = false;
  sendingId: number | null = null;
  filtersCollapsed = false;

  pickupDateFrom: Date | null = null;
  pickupDateTo: Date | null = null;
  searchTrn = '';
  searchEcoBookingNo = '';
  customerNameControl = new FormControl('');
  customerOptions: string[] = [];

  constructor(
    private service: SendFailureEventsDataService,
    private dialog: MatDialog,
    private snackBar: MatSnackBar,
    private generalService: GeneralService
  ) {}

  toggleFilters(): void {
    this.filtersCollapsed = !this.filtersCollapsed;
  }

  onCustomerInput(value: string): void {
    const prefix = this.getCustomerPrefix(value);
    if (prefix.length < this.autocompleteMinPrefixLength) {
      this.customerOptions = [];
      return;
    }

    this.service.getCustomersForAutocomplete(prefix).subscribe({
      next: (customers) => {
        const options = new Set<string>();
        (customers || []).forEach((customer) => {
          const name = String(customer?.customerName ?? customer?.CustomerName ?? '').trim();
          if (!name) {
            return;
          }
          const tally = String(
            customer?.tallyIntegrationCode ??
              customer?.TallyIntegrationCode ??
              customer?.tallyCustomerID ??
              customer?.TallyCustomerID ??
              ''
          ).trim();
          options.add(`${name}##${tally}`);
        });
        this.customerOptions = Array.from(options).sort((a, b) => a.localeCompare(b));
      }
    });
  }

  searchData(): void {
    this.pageNumber = 0;
    this.loadData();
  }

  loadData(): void {
    this.loading = true;
    this.service.search(this.buildSearchPayload()).subscribe({
      next: (res) => {
        const rows = res?.rows ?? res?.Rows ?? [];
        this.totalCount = res?.totalCount ?? res?.TotalCount ?? 0;
        this.dataSource = rows.map((r: any) => this.mapRow(r));
        this.loading = false;
      },
      error: () => {
        this.loading = false;
        this.showSnack('Search failed', 'snackbar-danger');
      }
    });
  }

  nextPage(): void {
    if ((this.pageNumber + 1) * this.pageSize >= this.totalCount) {
      return;
    }
    this.pageNumber++;
    this.loadData();
  }

  previousPage(): void {
    if (this.pageNumber <= 0) {
      return;
    }
    this.pageNumber--;
    this.loadData();
  }

  resetFilters(): void {
    this.pickupDateFrom = null;
    this.pickupDateTo = null;
    this.searchTrn = '';
    this.searchEcoBookingNo = '';
    this.customerNameControl.setValue('');
    this.pageNumber = 0;
    this.dataSource = [];
    this.totalCount = 0;
  }

  formatPickup(row: SendFailureEventsDataRow): string {
    const parts: string[] = [];
    if (row.pickupDate) {
      parts.push(moment(row.pickupDate).format('DD/MM/YYYY'));
    }
    if (row.pickupTime) {
      parts.push(moment(row.pickupTime).format('h:mm A'));
    }
    return parts.join(' ').trim() || 'N/A';
  }

  send(row: SendFailureEventsDataRow): void {
    if (!row?.integrationRequestID || this.sendingId != null) {
      return;
    }

    this.sendingId = row.integrationRequestID;
    this.service.send(row.integrationRequestID, this.generalService.getUserID()).subscribe({
      next: (res) => {
        this.sendingId = null;
        const ok = res?.success === true || res?.Success === true;
        this.showSnack(res?.message || res?.Message || (ok ? 'Sent' : 'Send failed'), ok ? 'snackbar-success' : 'snackbar-danger');
        if (ok) {
          this.loadData();
        }
      },
      error: () => {
        this.sendingId = null;
        this.showSnack('Send failed', 'snackbar-danger');
      }
    });
  }

  view(row: SendFailureEventsDataRow): void {
    this.dialog.open(AcceptanceLogDialogComponent, {
      width: '900px',
      maxWidth: '95vw',
      data: {
        reservationID: row.reservationID,
        travelRequestNo: row.customerTravelRequestNumber,
        failureReason: row.failureReason,
        aggregatorName: row.aggregatorName,
        lastApiIntegrationLogID: row.lastApiIntegrationLogID
      }
    });
  }

  private buildSearchPayload(): object {
    return {
      pickupDateFrom: this.formatDateParam(this.pickupDateFrom),
      pickupDateTo: this.formatDateParam(this.pickupDateTo),
      customerName: this.customerNameControl.value || '',
      trn: this.searchTrn?.trim() || '',
      ecoBookingNo: this.searchEcoBookingNo?.trim() || '',
      pageNumber: this.pageNumber,
      pageSize: this.pageSize
    };
  }

  private formatDateParam(value: Date | null): string {
    return value ? moment(value).format('YYYY-MM-DD') : '';
  }

  private getCustomerPrefix(input: string): string {
    const raw = String(input || '').trim();
    if (!raw) {
      return '';
    }
    return raw.split('##')[0].trim();
  }

  private mapRow(r: any): SendFailureEventsDataRow {
    return new SendFailureEventsDataRow({
      integrationRequestID: r.integrationRequestID ?? r.IntegrationRequestID,
      customerTravelRequestNumber: r.customerTravelRequestNumber ?? r.CustomerTravelRequestNumber,
      reservationID: r.reservationID ?? r.ReservationID,
      customerName: r.customerName ?? r.CustomerName,
      pickupDate: r.pickupDate ?? r.PickupDate,
      pickupTime: r.pickupTime ?? r.PickupTime,
      aggregatorName: r.aggregatorName ?? r.AggregatorName,
      failureReason: r.failureReason ?? r.FailureReason,
      lastEventStatus: r.lastEventStatus ?? r.LastEventStatus,
      lastSendDateTime: r.lastSendDateTime ?? r.LastSendDateTime,
      lastApiIntegrationLogID: r.lastApiIntegrationLogID ?? r.LastApiIntegrationLogID ?? 0
    });
  }

  private showSnack(text: string, panelClass: string): void {
    this.snackBar.open(text, 'Close', {
      duration: 3500,
      verticalPosition: 'bottom',
      horizontalPosition: 'end',
      panelClass
    });
  }
}