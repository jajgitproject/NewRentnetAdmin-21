// @ts-nocheck
export class SkfIndiaIndustrialMisSearchCriteria {
  UserID: number;
  ShowAllLocation: boolean;
  SearchCustomerGroup: string;
  SearchCustomer: string;
  SearchFromDate: string;
  SearchToDate: string;
  SearchBillFromDate: string;
  SearchBillToDate: string;
  SearchRes: string;
  SearchDuty: string;
  SearchBillNo: string;
  PageNumber?: number;
}

export interface SkfIndiaIndustrialMisRow {
  dutySlipID: number;
  reservationID: number;
  invoiceID: number;
  skfGstin: string;
  submittedTo: string;
  location: string;
  supplierName: string;
  supplierGstin: string;
  natureOfService: string;
  sacHsn: string;
  placeOfSupply: string;
  legalEntity: string;
  typeOfCar: string;
  invoiceNumberWithPrefix: string;
  invoiceDate: string;
  travelDate: string;
  empCode: string;
  costCode: string;
  nameOfUser: string;
  itineraryNumber: string;
  basicAmount: number;
  fgrKmAmount: number;
  extraKmAmount: number;
  extraHrAmount: number;
  driverAllowance: number;
  tollReceiptAmount: number;
  lineTotal: number;
  sgstAmount: number;
  cgstAmount: number;
  igstAmount: number;
  grandTotal: number;
  invoiceAmount: number;
}