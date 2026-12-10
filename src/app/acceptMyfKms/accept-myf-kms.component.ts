import { SelectionModel } from '@angular/cdk/collections';
import { Component } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { GeneralService } from '../general/general.service';
import { AcceptMyfKmsRow } from './accept-myf-kms.model';
import { AcceptMyfKmsService } from './accept-myf-kms.service';

@Component({
  standalone: false,
  selector: 'app-accept-myf-kms',
  templateUrl: './accept-myf-kms.component.html',
  styleUrls: ['./accept-myf-kms.component.scss'],
})
export class AcceptMyfKmsComponent {
  dutySlipText = '';
  reservationText = '';
  rows: AcceptMyfKmsRow[] = [];
  displayedColumns = [
    'select',
    'dutySlipId',
    'reservationId',
    'pickupDate',
    'ecoP2PKms',
    'myfP2PKms',
    'myfKmsAccepted',
  ];
  selection = new SelectionModel<AcceptMyfKmsRow>(true, []);
  searching = false;
  accepting = false;

  constructor(
    private acceptMyfKmsService: AcceptMyfKmsService,
    private generalService: GeneralService,
    private snackBar: MatSnackBar
  ) {}

  search(): void {
    const dutySlipIds = this.parseIds(this.dutySlipText);
    const reservationIds = this.parseIds(this.reservationText);
    if (dutySlipIds.length > 100 || reservationIds.length > 100) {
      this.snackBar.open('Enter at most 100 duty slip IDs or booking numbers.', '', { duration: 4000 });
      return;
    }
    if (dutySlipIds.length === 0 && reservationIds.length === 0) {
      this.snackBar.open('Enter a duty slip number or a booking number.', '', { duration: 3000 });
      return;
    }

    this.searching = true;
    this.selection.clear();
    this.acceptMyfKmsService.search(dutySlipIds, reservationIds).subscribe({
      next: (rows) => {
        this.rows = rows || [];
        this.searching = false;
        if (this.rows.length === 0) {
          this.snackBar.open('No duties matched that search.', '', { duration: 3000 });
        }
      },
      error: (error) => {
        this.searching = false;
        this.snackBar.open(this.errorMessage(error, 'Search failed.'), '', { duration: 4000 });
      },
    });
  }

  accept(): void {
    const dutySlipIds = this.selection.selected.map((row) => row.dutySlipId);
    if (dutySlipIds.length === 0) {
      this.snackBar.open('Select at least one duty.', '', { duration: 3000 });
      return;
    }

    this.accepting = true;
    this.acceptMyfKmsService.accept(dutySlipIds, this.generalService.getUserID()).subscribe({
      next: (response) => {
        this.accepting = false;
        const results = response?.results || [];
        const failed = results.filter((item) => !item.success);
        if (failed.length === 0) {
          this.snackBar.open('MYF P2P kilometres accepted.', '', { duration: 3000 });
        } else {
          this.snackBar.open(failed.map((item) => item.dutySlipId + ': ' + item.message).join(' '), '', {
            duration: 6000,
          });
        }
        this.search();
      },
      error: (error) => {
        this.accepting = false;
        this.snackBar.open(this.errorMessage(error, 'Accept failed.'), '', { duration: 4000 });
      },
    });
  }

  allSelected(): boolean {
    return this.rows.length > 0 && this.selection.selected.length === this.rows.length;
  }

  toggleAll(): void {
    if (this.allSelected()) {
      this.selection.clear();
      return;
    }
    this.selection.select(...this.rows);
  }

  private parseIds(value: string): number[] {
    return (value || '')
      .split(/[^0-9]+/)
      .map((part) => Number(part))
      .filter((id) => id > 0);
  }

  private errorMessage(error: any, fallback: string): string {
    return error?.error?.message || error?.message || fallback;
  }
}
