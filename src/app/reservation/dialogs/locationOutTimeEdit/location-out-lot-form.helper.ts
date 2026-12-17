import moment from 'moment';

export function getLotControlsDefaultNow(): { date: Date; time: Date } {
  const now = new Date();
  const date = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return { date, time: new Date(now) };
}

export function combineLotDateAndTime(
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

export function formatSavedLotDisplay(date: Date | null, time: Date | null): string | null {
  const merged = combineLotDateAndTime(date, time);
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

export function hasUsableLotParts(
  lot: { date: Date | null; time: Date | null } | null | undefined
): boolean {
  if (!lot) {
    return false;
  }
  if (lot.date && !isNaN(lot.date.getTime()) && lot.date.getFullYear() >= 1753) {
    return true;
  }
  return !!(lot.time && !isNaN(lot.time.getTime()));
}

export function buildLocationOutUpdatePayload(
  reservationID: number,
  locationOutDate: Date | null | undefined,
  locationOutTime: Date | null | undefined
): Record<string, unknown> {
  const mergedLot = combineLotDateAndTime(
    locationOutDate ? new Date(locationOutDate) : null,
    locationOutTime ? new Date(locationOutTime) : null
  );
  return {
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
}

function isSentinelCalendarYear(year: number): boolean {
  return !Number.isFinite(year) || year < 1753;
}

function firstDefined(...values: unknown[]): unknown {
  for (const value of values) {
    if (value !== null && value !== undefined && value !== '') {
      return value;
    }
  }
  return null;
}

function normalizeDateValue(value: unknown): string | null {
  if (!value) {
    return null;
  }
  if (value instanceof Date) {
    if (isNaN(value.getTime()) || isSentinelCalendarYear(value.getFullYear())) {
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
  const m = moment(value as moment.MomentInput);
  if (!m.isValid() || isSentinelCalendarYear(m.year())) {
    return null;
  }
  return m.format('YYYY-MM-DD');
}

function toOwlTimeDate(raw: unknown): Date | null {
  if (raw === null || raw === undefined || raw === '') {
    return null;
  }

  let parsed: moment.Moment | null = null;

  if (raw instanceof Date && !isNaN(raw.getTime())) {
    parsed = moment(raw);
  } else if (typeof raw === 'string' || typeof raw === 'number') {
    parsed = moment(raw as moment.MomentInput);
    if (!parsed.isValid()) {
      parsed = moment(raw as string, ['HH:mm:ss', 'HH:mm', 'h:mm A', 'hh:mm A'], true);
    }
  }

  if (!parsed || !parsed.isValid()) {
    return null;
  }

  if (
    isSentinelCalendarYear(parsed.year()) &&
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

/** Pickup minus location-out interval (same default as reservation LOT edit popup). */
export function calculateLotFromPickup(row: unknown): { date: Date | null; time: Date | null } {
  if (!row || typeof row !== 'object') {
    return { date: null, time: null };
  }
  const source = row as Record<string, unknown>;
  const pickupDateRaw =
    (source.pickup as Record<string, unknown> | undefined)?.pickupDate ??
    source.pickupDate ??
    source.PickupDate;
  const pickupTimeRaw =
    (source.pickup as Record<string, unknown> | undefined)?.pickupTime ??
    source.pickupTime ??
    source.PickupTime;
  if (!pickupDateRaw || !pickupTimeRaw) {
    return { date: null, time: null };
  }

  const pickupDate = new Date(pickupDateRaw as string | number | Date);
  const pickupTime = new Date(pickupTimeRaw as string | number | Date);
  if (isNaN(pickupDate.getTime()) || isNaN(pickupTime.getTime())) {
    return { date: null, time: null };
  }

  const interval = Number(
    source.locationOutIntervalInMinutes ?? source.LocationOutIntervalInMinutes ?? 90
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
  return combineLotDateAndTime(
    new Date(combined.getFullYear(), combined.getMonth(), combined.getDate()),
    combined
  );
}

/** Read reservation LOT from a booking / reservation row (matches control-panel LOT popup). */
export function extractReservationLotFromRow(row: unknown): {
  date: Date | null;
  time: Date | null;
} {
  if (!row || typeof row !== 'object') {
    return { date: null, time: null };
  }
  const r = row as Record<string, unknown>;
  const dateRaw = firstDefined(
    r.reservationLocationOutDate,
    r.ReservationLocationOutDate,
    r.locationOutDate,
    r.LocationOutDate,
    r.locationOutDateString,
    r.LocationOutDateString
  );
  const timeRaw = firstDefined(
    r.reservationLocationOutTime,
    r.ReservationLocationOutTime,
    r.locationOutTime,
    r.LocationOutTime,
    r.locationOutTimeString,
    r.LocationOutTimeString
  );

  const dateNorm = normalizeDateValue(dateRaw);
  let date = dateNorm ? new Date(dateNorm) : null;
  if (date && (isNaN(date.getTime()) || isSentinelCalendarYear(date.getFullYear()))) {
    date = null;
  }
  let time = toOwlTimeDate(timeRaw);

  if (!date && timeRaw) {
    const fromTime = moment(timeRaw as moment.MomentInput);
    if (fromTime.isValid()) {
      date = fromTime.clone().startOf('day').toDate();
      if (!time) {
        time = toOwlTimeDate(fromTime.toDate());
      }
    }
  }
  if (!time && dateRaw instanceof Date) {
    time = toOwlTimeDate(dateRaw);
  }
  if (!time && typeof dateRaw === 'string' && dateRaw.includes('T')) {
    const fromDateTime = moment(dateRaw);
    if (
      fromDateTime.isValid() &&
      (fromDateTime.hour() !== 0 || fromDateTime.minute() !== 0)
    ) {
      time = toOwlTimeDate(fromDateTime.toDate());
    }
  }
  if (!date && time) {
    const pickupDateRaw =
      r.pickupDate ??
      r.PickupDate ??
      (r.pickup as Record<string, unknown> | undefined)?.pickupDate ??
      (r.pickup as Record<string, unknown> | undefined)?.PickupDate;
    const pickupNorm = normalizeDateValue(pickupDateRaw);
    if (pickupNorm) {
      date = new Date(pickupNorm);
    }
  }

  return combineLotDateAndTime(date, time);
}