export class InventoryHoldVehicle {
  inventoryID: number;
  registrationNumber: string;
  vehicle: string;
  vehicleCategory: string;
  supplierName: string;
  locationHub: string;
  status: string;
  onHoldReason: string;
  onHoldReasonRemark: string;
  onHoldByName: string;
  onHoldDate?: string;
  onHoldTime?: string;

  constructor(item: Partial<InventoryHoldVehicle> = {}) {
    this.inventoryID = item.inventoryID ?? 0;
    this.registrationNumber = item.registrationNumber ?? '';
    this.vehicle = item.vehicle ?? '';
    this.vehicleCategory = item.vehicleCategory ?? '';
    this.supplierName = item.supplierName ?? '';
    this.locationHub = item.locationHub ?? '';
    this.status = item.status ?? '';
    this.onHoldReason = item.onHoldReason ?? '';
    this.onHoldReasonRemark = item.onHoldReasonRemark ?? '';
    this.onHoldByName = item.onHoldByName ?? '';
    this.onHoldDate = item.onHoldDate;
    this.onHoldTime = item.onHoldTime;
  }
}

export class OnHoldReasonDropDown {
  onHoldReasonID: number;
  onHoldReason: string;
}

export class OnHoldHistoryItem {
  onHoldLogID: number;
  status: string;
  onHoldReason: string;
  onHoldReasonRemark: string;
  onHoldByName: string;
  onHoldDate?: string;
  onHoldTime?: string;

  constructor(item: Partial<OnHoldHistoryItem> = {}) {
    this.onHoldLogID = item.onHoldLogID ?? 0;
    this.status = item.status ?? '';
    this.onHoldReason = item.onHoldReason ?? '';
    this.onHoldReasonRemark = item.onHoldReasonRemark ?? '';
    this.onHoldByName = item.onHoldByName ?? '';
    this.onHoldDate = item.onHoldDate;
    this.onHoldTime = item.onHoldTime;
  }
}

export class InventoryHoldApplyRequest {
  inventoryID: number;
  userID: number;
  status: string;
  onHoldReasonID?: number;
  onHoldReasonRemark?: string;
}