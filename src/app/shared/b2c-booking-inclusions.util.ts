export interface B2cSettledRateChargeFlags {
  parkingCharges?: boolean | null;
  tollCharges?: boolean | null;
  interstateCharges?: boolean | null;
  airportFee?: boolean | null;
}

export interface B2cInclusionsExclusions {
  inclusions: string[];
  exclusions: string[];
}

const CHARGES: { label: string; key: keyof B2cSettledRateChargeFlags }[] = [
  { label: 'Parking Charges', key: 'parkingCharges' },
  { label: 'Toll Charges', key: 'tollCharges' },
  { label: 'Interstate Charges', key: 'interstateCharges' },
  { label: 'Airport Fee', key: 'airportFee' },
];

/** Mirrors BookingInclusionsHelper.BuildInclusionsExclusionsHtml logic. */
export function buildInclusionsExclusions(
  settled: B2cSettledRateChargeFlags | null | undefined
): B2cInclusionsExclusions {
  const chargeInclusions = CHARGES.filter((c) => settled?.[c.key] === true).map((c) => c.label);
  const exclusions = CHARGES.filter((c) => settled?.[c.key] !== true).map((c) => c.label);

  const inclusions = ['5% GST', ...chargeInclusions];
  return {
    inclusions,
    exclusions: exclusions.length ? exclusions : ['None'],
  };
}

export function fgrFieldHasData(value: unknown): boolean {
  if (value === null || value === undefined) {
    return false;
  }
  if (typeof value === 'string' && value.trim() === '') {
    return false;
  }
  return true;
}

export function isFgrIncludedOnSettledRate(settled: {
  fgrKm?: number | null;
  fgrHours?: number | null;
  FGRKm?: number | null;
  FGRHours?: number | null;
} | null | undefined): boolean {
  if (!settled) {
    return false;
  }
  const km = settled.fgrKm ?? settled.FGRKm;
  const hours = settled.fgrHours ?? settled.FGRHours;
  return fgrFieldHasData(km) && fgrFieldHasData(hours);
}