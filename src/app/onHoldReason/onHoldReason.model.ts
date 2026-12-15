// @ts-nocheck
export class OnHoldReason {
  onHoldReasonID: number;
  onHoldReason: string;
  userID: number;
  activationStatus: boolean;

  constructor(onHoldReason) {
    this.onHoldReasonID = onHoldReason.onHoldReasonID || -1;
    this.onHoldReason = onHoldReason.onHoldReason || '';
    this.activationStatus = onHoldReason.activationStatus || '';
  }
}