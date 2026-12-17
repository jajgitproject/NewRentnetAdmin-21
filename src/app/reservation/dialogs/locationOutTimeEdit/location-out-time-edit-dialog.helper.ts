import { MatDialog, MatDialogRef } from '@angular/material/dialog';
import { LocationOutTimeEditComponent } from './locationOutTimeEdit.component';
import { ReservationService } from '../../reservation.service';

/**
 * Same reservation LOT mapping as controlPanelDialoge.locationOutTimeUpdate.
 * Allotment header rows keep duty slip on locationOut* — those are not used as reservation LOT.
 */
export function buildLocationOutAdvanceTable(row: any): Record<string, unknown> {
  if (!row) {
    return { reservationID: null };
  }
  const source = { ...row };
  const fromReservationDate =
    source.reservationLocationOutDate ?? source.ReservationLocationOutDate ?? null;
  const fromReservationTime =
    source.reservationLocationOutTime ?? source.ReservationLocationOutTime ?? null;

  const omitDutySlipFallback =
    fromReservationDate == null &&
    fromReservationTime == null &&
    (source.allotmentID != null || source.allotmentId != null);

  const fallbackDate = omitDutySlipFallback
    ? null
    : source.locationOutDate ?? source.LocationOutDate ?? null;
  const fallbackTime = omitDutySlipFallback
    ? null
    : source.locationOutTime ?? source.LocationOutTime ?? null;

  const reservationLocationOutDate = fromReservationDate ?? fallbackDate;
  const reservationLocationOutTime = fromReservationTime ?? fallbackTime;

  return {
    ...source,
    pickup: source.pickup ?? {
      pickupDate: source.pickupDate ?? source.PickupDate,
      pickupTime: source.pickupTime ?? source.PickupTime,
    },
    reservationID: source.reservationID ?? source.ReservationID,
    reservationLocationOutDate,
    reservationLocationOutTime,
    locationOutDate: reservationLocationOutDate,
    locationOutTime: reservationLocationOutTime,
  };
}

/** Apply Reservation.LocationOut* from ForBookingDetails onto an allotment / CP row. */
export function mergeReservationLotFromBooking(row: any, booking: any): any {
  if (!row) {
    return row;
  }
  if (!booking) {
    return row;
  }
  const locationOutDate =
    booking.locationOutDate ?? booking.LocationOutDate ?? null;
  const locationOutTime =
    booking.locationOutTime ?? booking.LocationOutTime ?? null;
  if (locationOutDate == null && locationOutTime == null) {
    return row;
  }
  return {
    ...row,
    reservationLocationOutDate: locationOutDate,
    reservationLocationOutTime: locationOutTime,
    locationOutDate,
    locationOutTime,
  };
}

export function openLocationOutTimeEditDialog(
  dialog: MatDialog,
  row: any,
  status?: string,
  options?: { closeDialogOnSave?: boolean; bookingPreloaded?: boolean }
): MatDialogRef<LocationOutTimeEditComponent> {
  const advanceTable = buildLocationOutAdvanceTable(row);
  return dialog.open(LocationOutTimeEditComponent, {
    width: '520px',
    maxWidth: '96vw',
    data: {
      advanceTable,
      customerID: row?.customerID ?? row?.CustomerID,
      status: status ?? '',
      closeDialogOnSave: options?.closeDialogOnSave ?? true,
      bookingPreloaded: options?.bookingPreloaded === true,
    },
  });
}

/**
 * Allotment LOT popups: load reservation LOT via ForBookingDetails first (same source as control panel).
 */
export function openAllotmentLocationOutTimeEditDialog(
  dialog: MatDialog,
  reservationService: ReservationService,
  row: any,
  status?: string,
  onClosed?: (result: unknown) => void
): void {
  const reservationID = Number(row?.reservationID ?? row?.ReservationID);
  const open = (lotRow: any, bookingPreloaded: boolean) => {
    const dialogRef = openLocationOutTimeEditDialog(dialog, lotRow, status, {
      bookingPreloaded,
    });
    if (onClosed) {
      dialogRef.afterClosed().subscribe((result) => onClosed(result));
    }
  };

  if (!Number.isFinite(reservationID) || reservationID <= 0) {
    open(row, false);
    return;
  }

  reservationService.getBookingDetails(reservationID).subscribe({
    next: (data: unknown) => {
      const booking = Array.isArray(data) ? data[0] : data;
      open(mergeReservationLotFromBooking(row, booking), true);
    },
    error: () => {
      open(row, false);
    },
  });
}