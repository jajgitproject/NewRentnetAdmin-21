// @ts-nocheck
import { MAT_DIALOG_DATA, MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { ChangeDetectorRef, Component, Inject, OnDestroy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatProgressSpinnerModule } from '@angular/material/progress-spinner';
import { OwlDateTimeModule, OwlNativeDateTimeModule } from '@danielmoncada/angular-datetime-picker';
import { Subject } from 'rxjs';
import { finalize, takeUntil } from 'rxjs/operators';
import { FormControl, FormGroup, FormBuilder, Validators } from '@angular/forms';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { GeneralService } from '../../../general/general.service';
import { ReservationService } from '../../reservation.service';
import { UpdatePickupModel } from '../../reservation.model';
import { MatSnackBar, MatSnackBarModule } from '@angular/material/snack-bar';
import moment from 'moment';
import { ControlPanelDetails } from 'src/app/controlPanelDesign/controlPanelDesign.model';

@Component({
  standalone: true,
    selector: 'app-locationOutTimeEdit',
    templateUrl: './locationOutTimeEdit.component.html',
    styleUrls: ['./locationOutTimeEdit.component.sass'],
    imports: [
      CommonModule,
      ReactiveFormsModule,
      MatDialogModule,
      MatFormFieldModule,
      MatInputModule,
      MatButtonModule,
      MatIconModule,
      MatDatepickerModule,
      MatProgressSpinnerModule,
      OwlDateTimeModule,
      OwlNativeDateTimeModule,
      MatSnackBarModule,
    ],
    providers: [
      ReservationService,
      { provide: MAT_DATE_LOCALE, useValue: 'en-GB' },
    ],
  })

export class LocationOutTimeEditComponent implements OnInit, OnDestroy {
  private readonly destroy$ = new Subject<void>();
  showError: string;
  action: string;
  dialogTitle: string;
  advanceTableForm: FormGroup;
  advanceTableCP: ControlPanelDetails;
  advanceTable: UpdatePickupModel;
  /** True while API save is in progress */
  isSubmitting = false;
  indeterminate = false;
  labelPosition: 'before' | 'before' = 'before';
  contractID: any;
  customerID: any;
  pickupDate: any;
  date: any;
  status: string = '';
  buttonDisabled: boolean = false;
  /** Read-only saved LOT, e.g. "15-Dec-26 10:09 AM" (control panel style). */
  savedLotDisplayText: string | null = null;
  private savedThisSession = false;
  /** After initial label load, read-only line must not change when editing date/time fields. */
  private initialSavedLabelLoadDone = false;
  /** How the read-only label was chosen (allotment may upgrade calculated → reservation once). */
  private savedLotLabelBasis: 'reservation' | 'calculated' | 'none' = 'none';
  /** Keeps label on saved values if a post-save API reload is empty (allotment). */
  private lastSavedLotForLabel: { date: Date | null; time: Date | null } | null = null;
  /** First ForBookingDetails response may replace preview label (allotment). */
  private awaitingInitialServerLabel = false;

  constructor(
    public dialogRef: MatDialogRef<LocationOutTimeEditComponent>,
    private snackBar: MatSnackBar,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public advanceTableService: ReservationService,
    private fb: FormBuilder,
    private cdr: ChangeDetectorRef,
  public _generalService: GeneralService) {

    this.dialogTitle = 'Update Location Out Date & Time';
  this.advanceTableCP = data.advanceTable;
  this.status = this.extractStatus(data?.status);

  const normalized = (this.status || '').trim().toLowerCase();

  // Only block when status was supplied and is not "changes allow"
    this.buttonDisabled = normalized.length > 0 && normalized !== 'changes allow';

    this.customerID = data.customerID;
    this.date = this.advanceTableCP?.pickup?.pickupDate;
    if (this.date) {
      var date = String(this.date).split('T');
      this.pickupDate = date[0];
    }
    this.advanceTable = new UpdatePickupModel({})
    this.advanceTableForm = this.createContactForm();
  }
  private extractStatus(input: any): string {
    try {
      if (typeof input === 'string') return input;
      if (input && typeof input.status === 'string') return input.status;
      if (input && input.status && typeof input.status.status === 'string') return input.status.status;
      return '';
    } catch { return ''; }
  }

  createContactForm(): FormGroup {
    const { date, time } = this.getCurrentDateAndTimeForControls();
    return this.fb.group(
      {
        locationOutDate: [date, Validators.required],
        locationOutTime: [time, Validators.required],
        reservationID: [this.advanceTableCP?.reservationID]
      });
  }

  /** Editable fields use today's date and current time when the popup opens. */
  private getCurrentDateAndTimeForControls(): { date: Date; time: Date } {
    const now = new Date();
    const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    return { date, time: new Date(now) };
  }

  private setEditableControlsToNow(): void {
    const { date, time } = this.getCurrentDateAndTimeForControls();
    this.advanceTableForm.patchValue({
      locationOutDate: date,
      locationOutTime: time,
    });
  }

  /**
   * Prefer Reservation.LocationOutTime (reservationLocationOutTime).
   * Control panel item.locationOutTime is DutySlip and is often empty before dispatch.
   */
  private resolveExistingLocationOutTime(): Date | null {
    const raw =
      (this.advanceTableCP as any)?.reservationLocationOutTime ??
      (this.advanceTableCP as any)?.ReservationLocationOutTime ??
      null;

    return this.toOwlTimeDate(raw);
  }

  private firstDefined(...values: any[]): any {
    for (const value of values) {
      if (value !== null && value !== undefined && value !== '') {
        return value;
      }
    }
    return null;
  }

  /** SQL / .NET empty dates often arrive as year 0001 — treat as missing for labels. */
  private isSentinelCalendarYear(year: number): boolean {
    return !Number.isFinite(year) || year < 1753;
  }

  private isUsableLotDateValue(value: Date | null | undefined): boolean {
    if (!value || isNaN(value.getTime())) {
      return false;
    }
    return !this.isSentinelCalendarYear(value.getFullYear());
  }

  private hasUsableLotParts(lot: { date: Date | null; time: Date | null } | null | undefined): boolean {
    if (!lot) {
      return false;
    }
    if (this.isUsableLotDateValue(lot.date)) {
      return true;
    }
    return !!(lot.time && !isNaN(lot.time.getTime()));
  }

  private calculateLotFromPickup(source: any): { date: Date | null; time: Date | null } {
    if (!source) {
      return { date: null, time: null };
    }
    const pickupDateRaw =
      source?.pickup?.pickupDate ?? source?.pickupDate ?? source?.PickupDate ?? null;
    const pickupTimeRaw =
      source?.pickup?.pickupTime ?? source?.pickupTime ?? source?.PickupTime ?? null;
    if (!pickupDateRaw || !pickupTimeRaw) {
      return { date: null, time: null };
    }

    const pickupDate = new Date(pickupDateRaw);
    const pickupTime = new Date(pickupTimeRaw);
    if (isNaN(pickupDate.getTime()) || isNaN(pickupTime.getTime())) {
      return { date: null, time: null };
    }

    const interval = Number(
      source?.locationOutIntervalInMinutes ?? source?.LocationOutIntervalInMinutes ?? 90
    );
    const minutesToSubtract = Number.isFinite(interval) && interval > 0 ? interval : 90;
    const combined = new Date(
      pickupDate.getFullYear(),
      pickupDate.getMonth(),
      pickupDate.getDate(),
      pickupTime.getHours(),
      pickupTime.getMinutes(),
      0,
      0
    );
    combined.setMinutes(combined.getMinutes() - minutesToSubtract);
    return this.combineLotDateAndTime(
      new Date(combined.getFullYear(), combined.getMonth(), combined.getDate()),
      combined
    );
  }

  private extractLotFromRow(row: any): { date: Date | null; time: Date | null } {
    if (!row) {
      return { date: null, time: null };
    }
    const dateRaw = this.firstDefined(
      row.locationOutDate,
      row.LocationOutDate,
      row.locationOutDateString,
      row.LocationOutDateString,
      row.reservationLocationOutDate,
      row.ReservationLocationOutDate
    );
    const timeRaw = this.firstDefined(
      row.locationOutTime,
      row.LocationOutTime,
      row.locationOutTimeString,
      row.LocationOutTimeString,
      row.reservationLocationOutTime,
      row.ReservationLocationOutTime
    );
    const dateNorm = this.normalizeDateValue(dateRaw);
    let date = dateNorm ? new Date(dateNorm) : null;
    if (date && !this.isUsableLotDateValue(date)) {
      date = null;
    }
    let time = this.toOwlTimeDate(timeRaw);

    if (!date && timeRaw) {
      const fromTime = moment(timeRaw);
      if (fromTime.isValid()) {
        date = fromTime.clone().startOf('day').toDate();
        if (!time) {
          time = this.toOwlTimeDate(fromTime.toDate());
        }
      }
    }
    if (!time && dateRaw instanceof Date) {
      time = this.toOwlTimeDate(dateRaw);
    }
    if (!time && typeof dateRaw === 'string' && dateRaw.includes('T')) {
      const fromDateTime = moment(dateRaw);
      if (fromDateTime.isValid() && (fromDateTime.hour() !== 0 || fromDateTime.minute() !== 0)) {
        time = this.toOwlTimeDate(fromDateTime.toDate());
      }
    }
    if (!date && time) {
      const pickupDateRaw =
        row.pickupDate ?? row.PickupDate ?? row.pickup?.pickupDate ?? row.pickup?.PickupDate;
      const pickupNorm = this.normalizeDateValue(pickupDateRaw);
      if (pickupNorm) {
        date = new Date(pickupNorm);
      }
    }
    return this.combineLotDateAndTime(date, time);
  }

  /** Merge editable date + time onto one calendar day (owl timer often uses "today" for the date part). */
  private combineLotDateAndTime(
    date: Date | null,
    time: Date | null
  ): { date: Date | null; time: Date | null } {
    if (!date && !time) {
      return { date: null, time: null };
    }
    if (date && time) {
      const d = moment(date);
      const t = moment(time);
      if (d.isValid() && t.isValid()) {
        const combined = d.clone().hour(t.hour()).minute(t.minute()).second(0).millisecond(0);
        return {
          date: combined.clone().startOf('day').toDate(),
          time: combined.toDate(),
        };
      }
    }
    return { date, time };
  }

  private extractExplicitLotFromAdvanceTableCp(): { date: Date | null; time: Date | null } {
    const cp = this.advanceTableCP as any;
    let dateStr = this.resolveExistingLocationOutDate();
    let time = this.resolveExistingLocationOutTime();
    // Control panel passes LOT on locationOut* when reservation* aliases are empty.
    if (!dateStr) {
      dateStr = this.normalizeDateValue(cp?.locationOutDate ?? cp?.LocationOutDate);
    }
    if (!time) {
      time = this.toOwlTimeDate(cp?.locationOutTime ?? cp?.LocationOutTime);
    }
    let date = dateStr ? new Date(dateStr) : null;
    if (date && !this.isUsableLotDateValue(date)) {
      date = null;
    }
    return this.combineLotDateAndTime(date, time);
  }

  private resolveSavedLotForLabels(
    row?: any,
    options?: { includeCalculatedFallback?: boolean }
  ): { date: Date | null; time: Date | null } {
    const includeCalculatedFallback = options?.includeCalculatedFallback !== false;
    if (row) {
      const fromBooking = this.extractLotFromRow(row);
      if (this.hasUsableLotParts(fromBooking)) {
        return fromBooking;
      }
    }
    const explicit = this.extractExplicitLotFromAdvanceTableCp();
    if (this.hasUsableLotParts(explicit)) {
      return explicit;
    }
    if (this.lastSavedLotForLabel && this.hasUsableLotParts(this.lastSavedLotForLabel)) {
      return this.lastSavedLotForLabel;
    }
    if (includeCalculatedFallback) {
      return this.calculateLotFromPickup(this.advanceTableCP);
    }
    return { date: null, time: null };
  }

  private formatSavedLotDisplay(date: Date | null, time: Date | null): string | null {
    const merged = this.combineLotDateAndTime(date, time);
    date = merged.date;
    time = merged.time;
    if (!date && !time) {
      return null;
    }
    const dateMoment = date && !isNaN(date.getTime()) ? moment(date) : null;
    const timeMoment = time && !isNaN(time.getTime()) ? moment(time) : null;
    const datePart = dateMoment?.isValid() ? dateMoment.format('DD-MMM-YY') : null;
    const timePart = timeMoment?.isValid() ? timeMoment.format('h:mm A') : null;
    if (datePart && timePart) {
      return `${datePart} ${timePart}`;
    }
    return datePart ?? timePart ?? null;
  }

  private syncSavedLabelDisplays(date: Date | null, time: Date | null): void {
    this.savedLotDisplayText = this.formatSavedLotDisplay(date, time);
  }

  /** Mirror control panel item fields after reservation LOT is known or saved. */
  private cacheReservationLotOnAdvanceTable(date: Date | null, time: Date | null): void {
    if (!this.advanceTableCP) {
      return;
    }
    const cp = this.advanceTableCP as any;
    cp.reservationLocationOutDate = date;
    cp.reservationLocationOutTime = time;
    cp.locationOutDate = date;
    cp.locationOutTime = time;
  }

  private commitSavedLotLabel(
    date: Date | null,
    time: Date | null,
    options?: { force?: boolean; basis?: 'reservation' | 'calculated' | 'none' }
  ): void {
    if (this.initialSavedLabelLoadDone && !options?.force) {
      return;
    }
    this.syncSavedLabelDisplays(date, time);
    if (this.hasUsableLotParts({ date, time })) {
      this.cacheReservationLotOnAdvanceTable(date, time);
    }
    if (options?.basis) {
      this.savedLotLabelBasis = options.basis;
    }
    this.initialSavedLabelLoadDone = true;
  }

  /** Control panel passes reservation LOT on the row; allotment header usually does not. */
  private hasExplicitReservationLotOnOpen(): boolean {
    const explicit = this.extractExplicitLotFromAdvanceTableCp();
    return this.hasUsableLotParts(explicit);
  }

  private loadSavedLabelsFromDialogData(): void {
    if (this.initialSavedLabelLoadDone) {
      return;
    }
    const explicit = this.extractExplicitLotFromAdvanceTableCp();
    if (this.hasUsableLotParts(explicit)) {
      this.commitSavedLotLabel(explicit.date, explicit.time, { basis: 'reservation' });
      return;
    }
    const calculated = this.calculateLotFromPickup(this.advanceTableCP);
    if (this.hasUsableLotParts(calculated)) {
      this.commitSavedLotLabel(calculated.date, calculated.time, { basis: 'calculated' });
    } else {
      this.syncSavedLabelDisplays(null, null);
      this.savedLotLabelBasis = 'none';
      this.initialSavedLabelLoadDone = true;
    }
  }

  private resolveExistingLocationOutDate(): string | null {
    const raw =
      (this.advanceTableCP as any)?.reservationLocationOutDate ??
      (this.advanceTableCP as any)?.ReservationLocationOutDate ??
      null;

    return this.normalizeDateValue(raw);
  }

  /** Parse API/control-panel time and normalize onto today so owl timer displays it. */
  private toOwlTimeDate(raw: any): Date | null {
    if (raw === null || raw === undefined || raw === '') {
      return null;
    }

    let parsed: moment.Moment | null = null;

    if (raw instanceof Date && !isNaN(raw.getTime())) {
      parsed = moment(raw);
    } else if (typeof raw === 'string' || typeof raw === 'number') {
      parsed = moment(raw);
      if (!parsed.isValid()) {
        parsed = moment(raw, ['HH:mm:ss', 'HH:mm', 'h:mm A', 'hh:mm A'], true);
      }
    }

    if (!parsed || !parsed.isValid()) {
      return null;
    }

    if (
      this.isSentinelCalendarYear(parsed.year()) &&
      parsed.hour() === 0 &&
      parsed.minute() === 0 &&
      parsed.second() === 0
    ) {
      return null;
    }

    const normalized = new Date();
    normalized.setHours(parsed.hours(), parsed.minutes(), parsed.seconds(), 0);
    return normalized;
  }

  private normalizeDateValue(value: any): string | null {
    if (!value) {
      return null;
    }
    if (value instanceof Date) {
      if (!this.isUsableLotDateValue(value)) {
        return null;
      }
      return moment(value).format('YYYY-MM-DD');
    }
    const asString = String(value);
    if (asString.includes('T')) {
      return asString.split('T')[0];
    }
    if (asString.includes('/')) {
      const parts = asString.split('/');
      if (parts.length === 3) {
        return `${parts[2]}-${parts[1]}-${parts[0]}`;
      }
    }
    const m = moment(value);
    if (!m.isValid()) {
      return null;
    }
    if (this.isSentinelCalendarYear(m.year())) {
      return null;
    }
    return m.format('YYYY-MM-DD');
  }

  private applySavedLabelsFromBookingRow(row: any): void {
    const fromBooking = this.extractLotFromRow(row);
    if (!this.hasUsableLotParts(fromBooking)) {
      return;
    }
    const { date, time } = fromBooking;
    const shouldPaintLabel =
      !this.initialSavedLabelLoadDone ||
      this.awaitingInitialServerLabel ||
      this.savedLotLabelBasis === 'calculated' ||
      this.savedLotLabelBasis === 'none';
    if (shouldPaintLabel) {
      this.commitSavedLotLabel(date, time, {
        basis: 'reservation',
        force: this.awaitingInitialServerLabel,
      });
      this.awaitingInitialServerLabel = false;
      return;
    }
    this.cacheReservationLotOnAdvanceTable(date, time);
  }

  private getReservationIdForLot(): number {
    const id =
      this.advanceTableCP?.reservationID ??
      this.data?.advanceTable?.reservationID ??
      this.data?.reservationID;
    const numeric = Number(id);
    return Number.isFinite(numeric) && numeric > 0 ? numeric : 0;
  }

  /** Loads saved reservation LOT for read-only labels only (does not change editable fields). */
  private reloadSavedLotLabelsFromServer(onDone?: () => void): void {
    const reservationID = this.getReservationIdForLot();
    const finish = (): void => {
      this.awaitingInitialServerLabel = false;
      if (!this.initialSavedLabelLoadDone) {
        this.loadSavedLabelsFromDialogData();
      }
      onDone?.();
    };
    if (!reservationID) {
      finish();
      return;
    }
    this.advanceTableService.getBookingDetails(reservationID)
      .pipe(takeUntil(this.destroy$))
      .subscribe(
        (data: any) => {
          if (data == null || data === '') {
            finish();
            return;
          }
          const row = Array.isArray(data) ? data[0] : data;
          if (!row) {
            finish();
            return;
          }
          this.applySavedLabelsFromBookingRow(row);
          finish();
        },
        () => {
          finish();
        }
      );
  }

  public ngOnInit(): void {
    this.setEditableControlsToNow();
    if (this.data?.bookingPreloaded) {
      this.loadSavedLabelsFromDialogData();
      return;
    }
    this.awaitingInitialServerLabel = true;
    if (this.hasExplicitReservationLotOnOpen()) {
      this.loadSavedLabelsFromDialogData();
    }
    this.reloadSavedLotLabelsFromServer();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }


  public noWhitespaceValidator(control: FormControl) {
    const isWhitespace = (control.value || '').trim().length === 0;
    const isValid = !isWhitespace;
    return isValid ? null : { 'whitespace': true };
  }

  submit(): void {
    this.confirmAdd();
  }
  onNoClick(): void {
    this.closeDialog();
  }

  closeDialog(): void {
    this.dialogRef.close(this.savedThisSession ? { saved: true } : undefined);
  }

  public Put(): void {
    const reservationID = this.getReservationIdForLot();
    if (!reservationID) {
      this.showNotification(
        'snackbar-danger',
        'Reservation not available. Cannot save LOT.',
        'bottom',
        'center'
      );
      this.isSubmitting = false;
      return;
    }

    if (this.advanceTableCP) {
      this.advanceTableCP.reservationID = reservationID;
    }
    this.advanceTableForm.patchValue({ reservationID });
    const formValue = this.advanceTableForm.getRawValue();
    const mergedLot = this.combineLotDateAndTime(
      formValue.locationOutDate,
      formValue.locationOutTime
    );
    const payload = {
      reservationID,
      locationOutDate: mergedLot.date,
      locationOutTime: mergedLot.time,
      locationOutDateString: mergedLot.date
        ? moment(mergedLot.date).format('YYYY-MM-DD')
        : null,
      locationOutTimeString: mergedLot.time
        ? moment(mergedLot.time).format('HH:mm:ss')
        : null,
    };
    this.advanceTableService.updateLocationOutEdit(payload)
      .pipe(
        takeUntil(this.destroy$),
        finalize(() => {
          this.isSubmitting = false;
          this.cdr.markForCheck();
        })
      )
      .subscribe({
        next: (response) => {
          this.savedThisSession = true;
          this.lastSavedLotForLabel = mergedLot;
          this.commitSavedLotLabel(mergedLot.date, mergedLot.time, {
            force: true,
            basis: 'reservation',
          });
          this.initialSavedLabelLoadDone = true;
          this.showNotification(
            'snackbar-success',
            'Location Out Date & Time Updated...!!!',
            'bottom',
            'center'
          );
          if (this.data?.closeDialogOnSave !== false) {
            this.dialogRef.close({ saved: true, response });
          }
        },
        error: () => {
          this.showNotification(
            'snackbar-danger',
            'Operation Failed.....!!!',
            'bottom',
            'center'
          );
        },
      });
  }
  showNotification(colorName, text, placementFrom, placementAlign) {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName
    });
  }
  public confirmAdd(): void {
    if (this.buttonDisabled || this.isSubmitting) {
      return; // blocked by status
    }
    this.isSubmitting = true;
    this.Put();
  }
}
