// @ts-nocheck
export class EventDeligationBookingMISRow {
  reservationID: number;
  bookingNo: string;
  dutySlipNo: string;
  bookingType: string;
  serviceLocation: string;
  pickupDate: string;
  pickupTime: string;
  city: string;
  dutyType: string;
  package: string;
  pickupPlace: string;
  guestName: string;
  customerName: string;
  carBooked: string;
  carNo: string;
  driverName: string;
  driverMobileNo: string;
  dropLocation: string;
  specialInstructions: string;
  guestMobile: string;
  reportGeneratedDateTime: string;
}

export class SearchCriteria {
  UserID: number;
  ShowAllLocation: boolean | null;
  SearchFromDate: string;
  SearchToDate: string;
  SearchCustomer: string;
  SearchCity: string;
  SearchDispatchLocation: string;
  SearchBookingType: string;
  PageNumber: number;
}