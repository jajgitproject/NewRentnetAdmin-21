/** Lazy-route paths registered for print / view bill screens (NoSidebarLayout). */
export const KNOWN_VIEW_BILL_ROUTES = new Set([
  'AccentureSingleDuty',
  'jajSingleDutySingleBillForLocal',
  'generalBillDetails',
  'jajInvoiceMultiDuties',
  'invoiceMultiDuties',
  'SingleDutySingleBillForLocal',
  'SingleDutySingleBillForOutstation',
]);

export function resolveViewBillRoute(templateAddress: string | null | undefined, invoiceType: string | null | undefined): string {
  const fromTemplate = tryResolveFromTemplateAddress(templateAddress);
  if (fromTemplate) {
    return fromTemplate;
  }

  switch (invoiceType) {
    case 'InvoiceGeneral':
      return 'generalBillDetails';
    case 'InvoiceSingleDuty':
      return 'jajSingleDutySingleBillForLocal';
    case 'InvoiceMultyDuty':
    case 'InvoiceMultiDuty':
      return 'jajInvoiceMultiDuties';
    default:
      return 'generalBillDetails';
  }
}

function tryResolveFromTemplateAddress(templateAddress: string | null | undefined): string | null {
  const key = (templateAddress || '').trim().replace(/^\//, '');
  if (!key) {
    return null;
  }

  const lower = key.toLowerCase();
  // Configured template routes from InvoiceTemplate.Address (e.g. AccentureSingleDuty) must win before legacy fuzzy rules.
  if (lower === 'accenturesingleduty') {
    return 'AccentureSingleDuty';
  }
  if (lower === 'generalbill' || lower === 'generalbilldetails' || lower.includes('generalbill')) {
    return 'generalBillDetails';
  }
  if (
    lower === 'jajsingledutysinglebillforlocal'
    || lower === 'singledutysinglebill'
    || lower === 'singledutysinglebillforoutstation'
    || (lower.includes('singleduty') && lower !== 'accenturesingleduty')
    || (lower.includes('singlebill') && lower !== 'accenturesingleduty')
  ) {
    return 'jajSingleDutySingleBillForLocal';
  }
  if (
    lower === 'jajinvoicemultiduties'
    || lower === 'invoicemultiduties'
    || lower === 'invoicemutiduties'
    || lower.includes('multidut')
    || lower.includes('mutidut')
    || lower.includes('invoicemultidut')
  ) {
    return 'jajInvoiceMultiDuties';
  }

  for (const route of KNOWN_VIEW_BILL_ROUTES) {
    if (lower === route.toLowerCase()) {
      return route;
    }
  }

  // Unknown template address — fall back to invoice type in resolveViewBillRoute.
  return null;
}