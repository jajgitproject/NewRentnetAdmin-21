// @ts-nocheck
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable, of, throwError } from 'rxjs';
import { catchError, map, switchMap, timeout } from 'rxjs/operators';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { GeneralService } from '../general/general.service';
import { SummaryOfDutyData } from '../summaryOfDuty/summary-of-duty.model';
import {
  buildMergedInvoiceCalculationPayload,
  hasInvoiceCalculationResult,
  invoiceCalculationNeedsFullDetailMerge,
  mapInvoiceCalculationToSummaryOfDuty,
  summaryOfDutyHasDisplayableData,
  unwrapInvoiceCalculationPayload
} from '../summaryOfDuty/invoice-calculation-to-summary-of-duty.mapper';
import { ChangeSupplierForInventoryModel } from './clossingOne.model';
import {
  CustomerInvoicingGstDutyCheckResult
} from '../shared/customer-invoicing-gstn-confirm.util';

export const SUMMARY_LOAD_FAILED_MESSAGE =
  'Bill calculated but summary could not be loaded. Check rate card / GST configuration.';

export interface CalculateBillSummaryResult {
  message: string;
  payload: Record<string, unknown>;
  summary: SummaryOfDutyData;
}

export interface ActiveEInvoiceState {
  hasActiveEInvoice: boolean;
  hasActiveInvoice: boolean;
  irn: string | null;
}

@Injectable()
export class ClossingOneService 
{
  private API_URL:string = '';
  private API_URL_ClosingData:string = '';
  private API_URL_ReservationInfo ='';
  private API_CalculateBill:string = '';
  private API_GenerateBill:string = '';
  private API_CheckCustomerInvoicingGstn:string = '';
  private API_URL_CurrentDutyInfo:string = '';
  private API_URL_Bill:string = '';
  isTblLoading = true;
  date : any;
  Result:string='Failure';
  constructor(private httpClient: HttpClient, public generalService: GeneralService) 
  {
    this.API_URL=generalService.BaseURL+ "Closing";
    this.API_URL_ClosingData=generalService.BaseURL+ "dutySlipForBilling";
    this.API_URL_ReservationInfo=generalService.BaseURL+ "reservation";
    this.API_GenerateBill =generalService.BaseURL+ "InvoiceGeneral/createInvoiceSingleDuty";
    this.API_CheckCustomerInvoicingGstn = generalService.BaseURL + 'InvoiceGeneral/checkCustomerInvoicingGstn';
    this.API_CalculateBill =generalService.BaseURL+ "InvoiceCalculation/calculate";
    this.API_URL_CurrentDutyInfo=generalService.BaseURL+ "currentDuty";
    this.API_URL_Bill = generalService.BaseURL + 'invoicecalculation';
  }

  getClosingData(AllotmentID:any):  Observable<any> 
  {
    return this.httpClient.get(this.API_URL_ClosingData+ '/'+ 'GetClosingData' + '/' +AllotmentID);
  }
   getClosingGSTData(ReservationID:any):  Observable<any> 
  {
    return this.httpClient.get(this.API_URL_ClosingData+ '/'+ 'GetGSTData' + '/' +ReservationID);
  }
  
  GetClosingData(DutySlipID:any): Observable<any> {
    return this.httpClient.get<any>(this.API_URL +"/"+DutySlipID);
  }

  getMyfLatLonEligibility(dutySlipID: number | string): Observable<any> {
    return this.httpClient.get(this.API_URL + '/myfLatLon/' + dutySlipID);
  }

  sendMyfLatLon(dutySlipID: number | string): Observable<any> {
    return this.httpClient.post(this.API_URL + '/sendMyfLatLon/' + dutySlipID, {});
  }

  getTravellerClosingEmail(dutySlipID: number | string): Observable<any> {
    return this.httpClient.get(this.API_URL + '/travellerClosingEmail/' + dutySlipID);
  }

  sendTravellerClosingEmail(dutySlipID: number | string, travellerEmail: string): Observable<any> {
    const userID = this.generalService.getUserID();
    return this.httpClient.post(
      this.API_URL + '/sendTravellerClosingEmail/' + dutySlipID,
      { travellerEmail, userID }
    ).pipe(timeout(180000));
  }

  sendDutySlipOnEmail(dutySlipID: number | string): Observable<any> {
    const userID = this.generalService.getUserID();
    return this.httpClient.post(
      this.API_URL + '/sendDutySlipEmail/' + dutySlipID + '/' + userID,
      {}
    ).pipe(timeout(180000));
  }

  sendMyfClosed(dutySlipID: number | string): Observable<any> {
    return this.httpClient.post(this.API_URL + '/sendMyfClosed/' + dutySlipID, {});
  }

  sendVendorClosingData(dutySlipID: number | string): Observable<any> {
    const id = Number(dutySlipID);
    return this.httpClient.post(this.generalService.BaseURL + 'SendVendorClosingData/start', {
      dutySlipIds: [id],
      batchSize: 1,
      batchCreatedByID: this.generalService.getUserID()
    });
  }

  applyMyfClosingKm(dutySlipID: number | string, myf: any): Observable<any> {
    return this.httpClient.post(this.API_URL + '/applyMyfClosingKm/' + dutySlipID, myf || {});
  }

  hasMyfLatLonSent(dutySlipID: number | string): Observable<any> {
    return this.httpClient.get(this.API_URL + '/hasMyfLatLonSent/' + dutySlipID);
  }

  hasMyfClosingDataSent(dutySlipID: number | string): Observable<any> {
    return this.httpClient.get(this.API_URL + '/hasMyfClosingDataSent/' + dutySlipID);
  }

  sendMoveInSyncOnGfb(dutySlipID: number | string): Observable<any> {
    return this.httpClient.post(this.API_URL + '/sendMoveInSyncOnGfb/' + dutySlipID, {});
  }

  getTableDataForDriver(dutySlipID: number | string): Observable<any> {
    return this.httpClient.get(this.API_URL_CurrentDutyInfo + '/GetDataforDriver/' + dutySlipID);
  }

  getTableDataForApp(dutySlipID: number | string): Observable<any> {
    return this.httpClient.get(this.API_URL_CurrentDutyInfo + '/GetDataforApp/' + dutySlipID);
  }

  /** Re-fetch IRN block state from the server (used before saves and on poll). */
  refreshActiveEInvoiceState(dutySlipID: number | string): Observable<ActiveEInvoiceState> {
    return this.httpClient.get<any>(this.API_URL + '/eInvoiceState/' + dutySlipID).pipe(
      map((data) => ({
        hasActiveEInvoice:
          data?.hasActiveEInvoice === true || data?.HasActiveEInvoice === true,
        hasActiveInvoice:
          data?.hasActiveInvoice === true || data?.HasActiveInvoice === true,
        irn: data?.irn ?? data?.IRN ?? null,
      })),
      catchError(() =>
        of({
          hasActiveEInvoice: false,
          hasActiveInvoice: false,
          irn: null,
        })
      )
    );
  }

   GetBillFromTo(CustomerContractID:number,PackageID:number,PackageType:string): Observable<any> {
    return this.httpClient.get<any>(this.API_URL + "/" + 'GetBillFromTo' + "/" + CustomerContractID + "/" + PackageID + "/" + PackageType);
  }
   PackageTypeForLTR(PackageTypeID:Number)
  {
    return this.httpClient.get(this.API_URL_ReservationInfo + "/"+'getPackageTypeForLTR'+ "/"+ PackageTypeID);
  }
  generateBill(
    dutySlipID: any,
    acknowledgeMissingGstn = false,
    acknowledgeOrphanAndCreateNew = false
  ): Observable<any> {
    let userID = this.generalService.getUserID();
    const params: string[] = [];
    if (acknowledgeMissingGstn) {
      params.push('acknowledgeMissingGstn=true');
    }
    if (acknowledgeOrphanAndCreateNew) {
      params.push('acknowledgeOrphanAndCreateNew=true');
    }
    const query = params.length ? '?' + params.join('&') : '';
    return this.httpClient.get(this.API_GenerateBill + '/' + dutySlipID + '/' + userID + query);
  }

  checkCustomerInvoicingGstn(dutySlipID: number | string): Observable<CustomerInvoicingGstDutyCheckResult> {
    return this.httpClient.get<CustomerInvoicingGstDutyCheckResult>(
      `${this.API_CheckCustomerInvoicingGstn}/${dutySlipID}`
    );
  }
 calculateBill(dutySlipID:any):  Observable<any> 
  { 
    return this.httpClient.get(this.API_CalculateBill+'/'+dutySlipID);
  }

  /**
   * Calculate bill, merge duty-billing-summary when needed, and map to Summary of Duty rows.
   * Throws a string error when calculate returns empty/204 or summary cannot be built.
   */
  calculateBillWithSummary(dutySlipID: number | string): Observable<CalculateBillSummaryResult> {
    return this.calculateBill(dutySlipID).pipe(
      switchMap((calcRes) => {
        if (!hasInvoiceCalculationResult(calcRes)) {
          return throwError(
            () => 'Bill calculation returned no data. Check rate card / GST configuration.'
          );
        }
        const calc = unwrapInvoiceCalculationPayload(calcRes);
        if (!invoiceCalculationNeedsFullDetailMerge(calc)) {
          return of(calcRes);
        }
        return this.getDutyBillingSummary(dutySlipID).pipe(
          map((summaryRes) => buildMergedInvoiceCalculationPayload(calcRes, summaryRes)),
          switchMap((merged) =>
            merged == null ? throwError(() => SUMMARY_LOAD_FAILED_MESSAGE) : of(merged)
          ),
          catchError(() => throwError(() => SUMMARY_LOAD_FAILED_MESSAGE))
        );
      }),
      switchMap((response) => {
        const payload =
          response != null && typeof response === 'object'
            ? (unwrapInvoiceCalculationPayload(response) ?? (response as Record<string, unknown>))
            : null;
        if (payload == null) {
          return throwError(() => SUMMARY_LOAD_FAILED_MESSAGE);
        }
        const summary = mapInvoiceCalculationToSummaryOfDuty(payload);
        if (!summaryOfDutyHasDisplayableData(summary)) {
          return throwError(() => SUMMARY_LOAD_FAILED_MESSAGE);
        }
        const raw = response as Record<string, unknown>;
        const message = String(raw?.message ?? raw?.Message ?? '');
        return of({ message, payload, summary });
      })
    );
  }

  /** Full persisted calculation for Summary of Duty: `GET invoicecalculation/duty-billing-summary/{DutySlipID}`. */
  getDutyBillingSummary(dutySlipID: number | string): Observable<any> {
    return this.httpClient.get(this.API_URL_Bill + '/duty-billing-summary/' + dutySlipID);
  }

  /** True when an active InvoiceCalculation exists for the duty (uses duty-billing-summary). */
  hasActiveInvoiceCalculation(dutySlipID: number | string): Observable<boolean> {
    return this.getDutyBillingSummary(dutySlipID).pipe(
      map((response) => hasInvoiceCalculationResult(response)),
      catchError(() => of(false))
    );
  }

  /** Full invoice calculation row + nested models (same as `GetInvoiceCalculationByDutySlipID`). */
  getInvoiceCalculationFullByDutySlipId(dutySlipID: number | string): Observable<any> {
    return this.httpClient.get(this.API_URL_Bill + '/getinvoice/' + dutySlipID);
  }

  updateClosingAllowances(
    dutySlipID: number | string,
    payload: { totalDriverAllowanceDays: number }
  ): Observable<any> {
    return this.httpClient.put(
      `${this.API_URL_Bill}/closing-allowances/${dutySlipID}`,
      payload
    );
  }

  /** GST row only: `GET invoicecalculation/gst/dutyslip/{dutySlipId}` (same data as `invoiceGSTModel` on getinvoice). */
  getInvoiceGstByDutySlipId(dutySlipID: number | string): Observable<any> {
    return this.httpClient.get(this.API_URL_Bill + '/gst/dutyslip/' + dutySlipID);
  }

  /** GST row by `InvoiceCalculationID`: `GET invoicecalculation/gst/bycalculation/{id}`. */
  getInvoiceGstByInvoiceCalculationId(invoiceCalculationID: number | string): Observable<any> {
    return this.httpClient.get(this.API_URL_Bill + '/gst/bycalculation/' + invoiceCalculationID);
  }

  getAppBillingReceiptByDutySlipId(dutySlipID: number | string): Observable<any> {
    return this.httpClient.get(this.generalService.BaseURL + 'appBillingReceipt/' + dutySlipID);
  }
   getDutySlipMap(dutySlipID:any): Observable<any> {
    return this.httpClient.get<any>(this.API_URL_CurrentDutyInfo +'/' +dutySlipID);
  }
     getVerifyDutydata(reservationID:any): Observable<any>{
      return this.httpClient.get(this.API_URL+ "/" + 'GetVerifyDutyStatus' + "/" + reservationID);
  }
  

  GetTotalTollParInStDispute(DutySlipID:any):  Observable<any> 
  {
    return this.httpClient.get(this.API_URL + '/' + 'TotalTollParInStDispute' + '/' + DutySlipID);
  }
  printDutySlipInfo(invoiceID: number): Observable<any> {
    return this.httpClient.get(this.API_URL_Bill + "/"+'getinvoice'+ "/" + invoiceID);
  }

  updateSupplierForInventory(advanceTable: ChangeSupplierForInventoryModel)
  {
    advanceTable.userID=this.generalService.getUserID();
    return this.httpClient.put<any>(this.API_URL + '/' + 'UpdateSupplierForInventory' , advanceTable);
  }

}

  

