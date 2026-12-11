export interface AcceptMyfKmsRow {
  dutySlipId: number;
  reservationId: number;
  pickupDate: string;
  ecoP2PKms: number | null;
  myfP2PKms: number | null;
  myfKmsAccepted: boolean;
}

export interface AcceptMyfKmsResult {
  dutySlipId: number;
  success: boolean;
  message: string;
}
