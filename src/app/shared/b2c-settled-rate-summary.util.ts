import {
  B2cSettledRateChargeFlags,
  isFgrIncludedOnSettledRate,
} from './b2c-booking-inclusions.util';
import { hasControlPanelSettledRate } from './b2c-control-panel-booking.util';

export interface B2cActiveSettledRateSummary extends B2cSettledRateChargeFlags {
  fgrKm?: number | null;
  fgrAmount?: number | null;
}

export function settledRateRowsFromApiResponse(body: any): any[] {
  if (Array.isArray(body)) {
    return body;
  }
  if (body === null || body === undefined) {
    return [];
  }
  if (typeof body === 'object') {
    if (Array.isArray(body.data)) {
      return body.data;
    }
    if (Array.isArray(body.result)) {
      return body.result;
    }
    if (Array.isArray(body.items)) {
      return body.items;
    }
  }
  return [];
}

/** Pick the first active settled rate row from reservationSettledRate API response. */
export function pickActiveSettledRateFromApiResponse(body: any): B2cActiveSettledRateSummary | null {
  const rows = settledRateRowsFromApiResponse(body);
  const active =
    rows.find((r) => r?.activationStatus === true || r?.activationStatus === 'true' || r?.ActivationStatus === true) ??
    rows[0];
  if (!active) {
    return null;
  }
  return {
    parkingCharges: active.parkingCharges ?? active.ParkingCharges,
    tollCharges: active.tollCharges ?? active.TollCharges,
    interstateCharges: active.interstateCharges ?? active.InterstateCharges,
    airportFee: active.airportFee ?? active.AirportFee,
    fgrKm: active.fgrKm ?? active.FGRKm,
    fgrAmount: active.fgrAmount ?? active.FGRAmount,
  };
}

export function settledRateSummaryFromHeaderRow(row: any): B2cActiveSettledRateSummary | null {
  if (!hasControlPanelSettledRate(row)) {
    return null;
  }
  const hasChargeFields =
    row?.settledRateParkingCharges != null ||
    row?.settledRateTollCharges != null ||
    row?.SettledRateParkingCharges != null ||
    row?.settledRateFgrKm != null ||
    row?.SettledRateFgrKm != null ||
    row?.settledRateFgrAmount != null ||
    row?.SettledRateFgrAmount != null;
  if (!hasChargeFields && hasControlPanelSettledRate(row)) {
    return {
      parkingCharges: false,
      tollCharges: false,
      interstateCharges: false,
      airportFee: false,
      fgrKm: null,
      fgrAmount: null,
    };
  }
  if (!hasChargeFields) {
    return null;
  }
  return {
    parkingCharges: row.settledRateParkingCharges ?? row.SettledRateParkingCharges,
    tollCharges: row.settledRateTollCharges ?? row.SettledRateTollCharges,
    interstateCharges: row.settledRateInterstateCharges ?? row.SettledRateInterstateCharges,
    airportFee: row.settledRateAirportFee ?? row.SettledRateAirportFee,
    fgrKm: row.settledRateFgrKm ?? row.SettledRateFgrKm,
    fgrAmount: row.settledRateFgrAmount ?? row.SettledRateFgrAmount,
  };
}

export function fgrIncludedTooltipFromSummary(
  summary: B2cActiveSettledRateSummary | null | undefined
): 'Yes' | 'No' {
  return isFgrIncludedOnSettledRate(summary) ? 'Yes' : 'No';
}