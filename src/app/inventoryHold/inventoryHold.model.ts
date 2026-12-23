import moment from 'moment';

const ON_HOLD_TIME_PARSE_FORMATS = ['HH:mm:ss', 'H:mm:ss', 'HH:mm', 'hh:mm:ss A', moment.ISO_8601];

function parseOnHoldTime(value: unknown): moment.Moment | null {
  if (value == null || value === '') {
    return null;
  }

  if (typeof value === 'object') {
    const record = value as Record<string, unknown>;
    const hours = record.hours ?? record.Hours;
    const minutes = record.minutes ?? record.Minutes;
    const seconds = record.seconds ?? record.Seconds;
    if (hours != null && minutes != null) {
      const secondPart = seconds != null ? Number(seconds) : 0;
      return moment({
        hour: Number(hours),
        minute: Number(minutes),
        second: secondPart,
      });
    }
  }

  const text = String(value).trim();
  if (!text) {
    return null;
  }

  const strict = moment(text, ON_HOLD_TIME_PARSE_FORMATS, true);
  if (strict.isValid()) {
    return strict;
  }

  const loose = moment(text);
  return loose.isValid() ? loose : null;
}

function parseOnHoldDate(value: unknown): moment.Moment | null {
  if (value == null || value === '') {
    return null;
  }

  const parsed = moment(value);
  return parsed.isValid() ? parsed : null;
}

/** Display as DD-MMM-YYYY HH:mm (e.g. 22-Dec-2026 11:30). */
export function formatInventoryHoldDateTime(onHoldDate?: unknown, onHoldTime?: unknown): string {
  const dateMoment = parseOnHoldDate(onHoldDate);
  const timeMoment = parseOnHoldTime(onHoldTime);
  const datePart = dateMoment ? dateMoment.format('DD-MMM-YYYY') : '';
  const timePart = timeMoment ? timeMoment.format('HH:mm') : '';
  return [datePart, timePart].filter(Boolean).join(' ');
}

export function formatInventoryHoldDate(onHoldDate?: unknown): string {
  const dateMoment = parseOnHoldDate(onHoldDate);
  return dateMoment ? dateMoment.format('DD-MMM-YYYY') : '';
}

export function formatInventoryHoldTime(onHoldTime?: unknown): string {
  const timeMoment = parseOnHoldTime(onHoldTime);
  return timeMoment ? timeMoment.format('HH:mm') : '';
}

export class InventoryHoldVehicle {
  inventoryID: number;
  registrationNumber: string;
  vehicle: string;
  vehicleCategory: string;
  supplierName: string;
  locationHub: string;
  status: string;
  onHoldReason: string;
  onHoldReasonRemark: string;
  onHoldByName: string;
  onHoldDate?: string;
  onHoldTime?: string;

  constructor(item: Partial<InventoryHoldVehicle> = {}) {
    this.inventoryID = item.inventoryID ?? 0;
    this.registrationNumber = item.registrationNumber ?? '';
    this.vehicle = item.vehicle ?? '';
    this.vehicleCategory = item.vehicleCategory ?? '';
    this.supplierName = item.supplierName ?? '';
    this.locationHub = item.locationHub ?? '';
    this.status = item.status ?? '';
    this.onHoldReason = item.onHoldReason ?? '';
    this.onHoldReasonRemark = item.onHoldReasonRemark ?? '';
    this.onHoldByName = item.onHoldByName ?? '';
    this.onHoldDate = item.onHoldDate;
    this.onHoldTime = item.onHoldTime;
  }
}

export class OnHoldReasonDropDown {
  onHoldReasonID: number;
  onHoldReason: string;
}

export class OnHoldHistoryItem {
  onHoldLogID: number;
  status: string;
  onHoldReason: string;
  onHoldReasonRemark: string;
  onHoldByName: string;
  onHoldDate?: string;
  onHoldTime?: string;

  constructor(item: Partial<OnHoldHistoryItem> = {}) {
    this.onHoldLogID = item.onHoldLogID ?? 0;
    this.status = item.status ?? '';
    this.onHoldReason = item.onHoldReason ?? '';
    this.onHoldReasonRemark = item.onHoldReasonRemark ?? '';
    this.onHoldByName = item.onHoldByName ?? '';
    this.onHoldDate = item.onHoldDate;
    this.onHoldTime = item.onHoldTime;
  }
}

export class InventoryHoldApplyRequest {
  inventoryID: number;
  userID: number;
  status: string;
  onHoldReasonID?: number;
  onHoldReasonRemark?: string;
}