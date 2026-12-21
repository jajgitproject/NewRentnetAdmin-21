// @ts-nocheck
export class EcosbcpBookingAndAllotmentMISRow {
  reservationID: number;
  dutySlipID: number;
  allotmentID: number;
  serviceLocation: string;
  bookingNo: string;
  dutyReference: string;
  ticketNo: string;
  bookingStatus: string;
  customerName: string;
  guestName: string;
  guestMobileNo: string;
  bookerName: string;
  bookerMobileNo: string;
  bookerEmailId: string;
  additionalCommunicationContacts: string;
  reportingDate: string;
  reportingTime: string;
  pickupAddress: string;
  dropAddress: string;
  dutyType: string;
  carTypeBooked: string;
  package: string;
  flightTrainNo: string;
  specialInstructions: string;
  allotmentStatus: string;
  carNo: string;
  actualCarType: string;
  chauffeurName: string;
  chauffeurMobileNo: string;
  fleetType: string;
  supplierName: string;
  supplierMobileNo: string;
  locationOutTime: string;
  chauffeurAcceptanceStatus: string;
  smsStatus: string;
  whatsAppStatus: string;
  emailStatus: string;
  dutyStatus: string;
  actualLocationOut: string;
  actualReached: string;
  actualTripStart: string;
  actualTripEnd: string;
  lastUpdatedDateTime: string;
  reportGeneratedDateTime: string;
}

export class SalesPersonDropDownModel {
  salesPersonID: number;
  salesPerson: string;

  constructor(salesPersonDropDownModel) {
    this.salesPersonID = salesPersonDropDownModel.salesPersonID || -1;
    this.salesPerson = salesPersonDropDownModel.salesPerson || '';
  }
}

export class SearchCriteria {
  SearchCustomerGroup: string;
  SearchCustomer: string;
  SearchBranch: string;
  SearchKAM: string;
  SearchBranchID: number;
  SearchKAMID: number;
  SearchCustomerPersonName: string;
  SearchDutyType: string;
  SearchFeedbackDate: string;
  SearchSlipReceipt: boolean;
  SearchClosureType: string;
  SearchDispatchLocation: string;
  SearchMOP: string;
  SearchSupplierType: string;
  SearchSupplier: string;
  SearchFromDate: string;
  SearchToDate: string;
  SearchSalesPersonName: string;
  SearchCarSent: string;
  SearchCarBook: string;
  SearchCustomerType: string;
  SearchCustomerLocationName: string;
  SearchBookingStatus: string;
  SearchImportance: string;
  SearchDSVerification: boolean;
  SearchGoodForBill: boolean;
  SearchDri: string;
  SearchCarNo: string;
  SearchSupplierO: string;
  SearchRes: string;
  SearchDuty: string;
  SearchGuestName: string;
  SearchGuestMobile: string;
  SearchCity: string;
  SearchCancellationDateFrom: string;
  SearchCancellationDateTo: string;
  SearchBookingDateFrom: string;
  SearchBookingDate: string;
  SearchChangeMOPCase: string;
  SearchLocationGroup: string;
  SearchBillFromDate: string;
  SearchBillToDate: string;
  SearchBillStatus: string;
  ShowAllLocation: boolean;
  UserID: number;
}
