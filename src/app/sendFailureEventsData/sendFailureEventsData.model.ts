export class SendFailureEventsDataRow {
  integrationRequestID: number;
  customerTravelRequestNumber: string;
  reservationID: number;
  customerName: string;
  pickupDate: string | Date;
  pickupTime: string | Date;
  aggregatorName: string;
  failureReason: string;
  lastEventStatus: string;
  lastSendDateTime: string | Date;
  lastApiIntegrationLogID: number;

  constructor(row?: Partial<SendFailureEventsDataRow>) {
    this.integrationRequestID = row?.integrationRequestID ?? 0;
    this.customerTravelRequestNumber = row?.customerTravelRequestNumber ?? '';
    this.reservationID = row?.reservationID ?? 0;
    this.customerName = row?.customerName ?? '';
    this.pickupDate = row?.pickupDate;
    this.pickupTime = row?.pickupTime;
    this.aggregatorName = row?.aggregatorName ?? '';
    this.failureReason = row?.failureReason ?? '';
    this.lastEventStatus = row?.lastEventStatus ?? '';
    this.lastSendDateTime = row?.lastSendDateTime;
    this.lastApiIntegrationLogID = row?.lastApiIntegrationLogID ?? 0;
  }
}

export class AcceptanceLogEntry {
  apiIntegrationLogID: number;
  reservationID: number;
  travelRequestNo: string;
  eventName: string;
  eventStatus: string;
  request: string;
  response: string;
  sendDateTime: string | Date;
  aggregator: string;
  sentBy: number;
}