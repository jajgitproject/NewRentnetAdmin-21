// @ts-nocheck

function isGeneratedIrnStatus(status: string): boolean {
  return String(status || '').trim().toLowerCase() === 'generated';
}

function hasInvoiceEInvoice(invoiceIrn: string, invoiceIrnStatus: string): boolean {
  if (String(invoiceIrn || '').trim()) {
    return true;
  }
  return isGeneratedIrnStatus(invoiceIrnStatus);
}

export function getCreditNoteDynamicsSyncBlockReason(row: {
  creditNoteSyncStatus?: string;
  approvalStatus?: string;
  invoiceSyncStatus?: string;
  isGstCreditNote?: boolean;
  irnStatus?: string;
  invoiceIRN?: string;
  invoiceIrn?: string;
  invoiceIRNStatus?: string;
  invoiceIrnStatus?: string;
}): string {
  if (!row) {
    return 'This credit note cannot be sent to Dynamics';
  }
  if (String(row.creditNoteSyncStatus || '').toLowerCase() === 'successful') {
    return 'Already synced successfully to Dynamics';
  }
  if (String(row.approvalStatus || '').toLowerCase() !== 'approved') {
    return 'Credit note must be approved before syncing to Dynamics';
  }
  if (String(row.invoiceSyncStatus || '').toLowerCase() !== 'successful') {
    return 'Parent invoice must be synced successfully to Dynamics before this credit note can be sent';
  }
  if (row.isGstCreditNote) {
    const invoiceIrn = row.invoiceIRN ?? row.invoiceIrn ?? '';
    const invoiceIrnStatus = row.invoiceIRNStatus ?? row.invoiceIrnStatus ?? '';
    if (!hasInvoiceEInvoice(invoiceIrn, invoiceIrnStatus)) {
      return 'GST customer requires e-invoice (IRN generated) on the parent invoice before syncing the credit note to Dynamics';
    }
    if (!isGeneratedIrnStatus(row.irnStatus)) {
      return 'GST customer requires E-Credit Note before syncing the credit note to Dynamics';
    }
  }
  return '';
}

export class SendCreditNotesToDynamicsCreditNote {
  invoiceCreditNoteID: number;
  invoiceID: number;
  customerID: number;
  customerName: string;
  customerGroupID: number;
  customerGroup: string;
  branchID: number;
  branchName: string;
  creditNoteDate: Date;
  creditNoteAmount: number;
  creditNoteNumberWithPrefix: string;
  invoiceNumberWithPrefix: string;
  invoiceType: string;
  approvalStatus: string;
  irn: string;
  irnStatus: string;
  invoiceIrn: string;
  invoiceIrnStatus: string;
  customerGSTNumber: string;
  creditNoteGstStatus: string;
  isGstCreditNote: boolean;
  creditNoteSyncStatus: string;
  invoiceSyncStatus: string;
  canSelectForDynamics: boolean;

  constructor(row: any) {
    this.invoiceCreditNoteID = Number(row?.invoiceCreditNoteID ?? row?.InvoiceCreditNoteID ?? 0) || 0;
    this.invoiceID = Number(row?.invoiceID ?? row?.InvoiceID ?? 0) || 0;
    this.customerID = row?.customerID || 0;
    this.customerName = row?.customerName || '';
    this.customerGroupID = row?.customerGroupID || 0;
    this.customerGroup = row?.customerGroup || '';
    this.branchID = row?.branchID || 0;
    this.branchName = row?.branchName || '';
    this.creditNoteDate = row?.creditNoteDate || '';
    this.creditNoteAmount = row?.creditNoteAmount || 0;
    this.creditNoteNumberWithPrefix = row?.creditNoteNumberWithPrefix || '';
    this.invoiceNumberWithPrefix = row?.invoiceNumberWithPrefix || '';
    this.invoiceType = row?.invoiceType || '';
    this.approvalStatus = row?.approvalStatus || '';
    this.irn = row?.irn || row?.iRN || '';
    this.irnStatus = row?.irnStatus || row?.IRNStatus || '';
    this.invoiceIrn = row?.invoiceIRN ?? row?.invoiceIrn ?? row?.InvoiceIRN ?? '';
    this.invoiceIrnStatus = row?.invoiceIRNStatus ?? row?.invoiceIrnStatus ?? row?.InvoiceIRNStatus ?? '';
    this.customerGSTNumber = (row?.customerGSTNumber || '').trim();
    this.creditNoteGstStatus = row?.creditNoteGstStatus || (this.customerGSTNumber ? 'GST' : 'NonGST');
    this.isGstCreditNote = row?.isGstCreditNote === true || this.creditNoteGstStatus === 'GST';
    this.creditNoteSyncStatus = row?.creditNoteSyncStatus || 'Unprocessed';
    this.invoiceSyncStatus = row?.invoiceSyncStatus || row?.InvoiceSyncStatus || 'Unprocessed';
    this.canSelectForDynamics = true;
    if (row?.canSelectForDynamics === true || row?.CanSelectForDynamics === true) {
      this.canSelectForDynamics = true;
    } else if (row?.canSelectForDynamics === false || row?.CanSelectForDynamics === false) {
      this.canSelectForDynamics = false;
    } else {
      this.canSelectForDynamics = !getCreditNoteDynamicsSyncBlockReason(this);
    }
  }
}