export function isB2cControlPanelBooking(row: any): boolean {
  const name = (row?.customerName ?? '').toString().trim();
  const detail = (row?.reservationSourceDetail ?? row?.ReservationSourceDetail ?? '')
    .toString()
    .trim();
  return name === 'ECO MOBILITY B2C' || detail.length > 0;
}

export function hasControlPanelSettledRate(row: any): boolean {
  return (
    row?.hasSettledRate === true ||
    row?.hasSettledRate === 1 ||
    row?.hasSettledRate === '1' ||
    row?.HasSettledRate === true
  );
}

export function showB2cSettledRateExtras(row: any): boolean {
  return isB2cControlPanelBooking(row) && hasControlPanelSettledRate(row);
}