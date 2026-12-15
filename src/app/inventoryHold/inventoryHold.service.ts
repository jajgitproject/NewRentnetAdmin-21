// @ts-nocheck
import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { GeneralService } from '../general/general.service';
import { InventoryHoldApplyRequest, OnHoldReasonDropDown } from './inventoryHold.model';

@Injectable()
export class InventoryHoldService {
  private readonly API_URL: string;

  constructor(
    private httpClient: HttpClient,
    public generalService: GeneralService
  ) {
    this.API_URL = generalService.BaseURL + 'inventoryHold';
  }

  getOnHoldReasons(): Observable<OnHoldReasonDropDown[]> {
    return this.httpClient.get<OnHoldReasonDropDown[]>(
      `${this.API_URL}/onHoldReason/ForDropDown`
    );
  }

  searchByRegistrationNumber(registrationNumber: string): Observable<any> {
    const encoded = encodeURIComponent(registrationNumber || 'null');
    return this.httpClient.get(`${this.API_URL}/search/${encoded}`);
  }

  getHoldHistory(inventoryId: number): Observable<any[]> {
    return this.httpClient.get<any[]>(`${this.API_URL}/history/${inventoryId}`);
  }

  applyStatus(request: InventoryHoldApplyRequest): Observable<any> {
    const userID = this.generalService.getUserID();
    const reasonId = Number(request.onHoldReasonID);
    const payload = {
      inventoryID: request.inventoryID,
      userID,
      status: request.status,
      onHoldReasonID:
        request.status === 'On Hold' && reasonId > 0 ? reasonId : null,
      onHoldReasonRemark: request.onHoldReasonRemark ?? '',
    };
    return this.httpClient.post(`${this.API_URL}/applyStatus`, payload);
  }
}