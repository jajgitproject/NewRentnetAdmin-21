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

export function isFgrIncludedOnSettledRate(settled: {
  fgrKm?: number | null;
  fgrAmount?: number | null;
  FGRKm?: number | null;
  FGRAmount?: number | null;
} | null | undefined): boolean {
  if (!settled) {
    return false;
  }
  const km = Number(settled.fgrKm ?? settled.FGRKm ?? 0);
  const amount = Number(settled.fgrAmount ?? settled.FGRAmount ?? 0);
  return km > 0 || amount > 0;
}