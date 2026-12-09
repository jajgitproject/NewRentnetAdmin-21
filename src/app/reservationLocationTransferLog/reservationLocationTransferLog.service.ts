// @ts-nocheck
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { map } from 'rxjs/operators';
import { ReservationLocationTransferLogModel } from './reservationLocationTransferLog.model';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { GeneralService } from '../general/general.service';
@Injectable()
export class ReservationLocationTransferLogService 
{
  private API_URL:string = '';
  isTblLoading = true;
  date : any;
  Result:string='Failure';
  constructor(private httpClient: HttpClient, public generalService: GeneralService) 
  {
    this.API_URL=generalService.BaseURL+ "reservationLocationTransferLog";
  }
  /** CRUD METHODS */
  getTableData(ReservationID:number):  Observable<any> 
  {
    const id = encodeURIComponent(String(ReservationID ?? '').trim());
    return this.httpClient.get<any>(`${this.API_URL}/getAllReservationLocationTransferLog/${id}`)
      .pipe(map((rows) => this.normalizeTransferLogRows(rows)));
  }

  private normalizeTransferLogRows(rows: any): any[] {
    const list = Array.isArray(rows) ? rows : (rows ? [rows] : []);
    return list.map((row) => {
      const transferDate = row?.transferDate ?? row?.TransferDate;
      const transferTime = row?.transferTime ?? row?.TransferTime;
      return {
      reservationLocationTransferLogID: row?.reservationLocationTransferLogID ?? row?.ReservationLocationTransferLogID,
      reservationID: row?.reservationID ?? row?.ReservationID,
      transferedFromLocationID: row?.transferedFromLocationID ?? row?.TransferedFromLocationID,
      transferedFromLocationName: row?.transferedFromLocationName ?? row?.TransferedFromLocationName,
      transferedToLocationID: row?.transferedToLocationID ?? row?.TransferedToLocationID,
      transferedToLocationName: row?.transferedToLocationName ?? row?.TransferedToLocationName,
      transferedByEmployeeID: row?.transferedByEmployeeID ?? row?.TransferedByEmployeeID,
      transferedByEmployeeName: row?.transferedByEmployeeName ?? row?.TransferedByEmployeeName,
      transferDate,
      transferTime,
      transferDateDisplay: this.formatDateDisplay(transferDate),
      transferTimeDisplay: this.formatTimeDisplay(transferTime),
      transferRemark: row?.transferRemark ?? row?.TransferRemark,
    };
    });
  }

  private formatDateDisplay(value: any): string {
    const d = this.toDate(value);
    if (!d) {
      return value ? String(value) : '';
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(d.getDate())}-${pad(d.getMonth() + 1)}-${d.getFullYear()}`;
  }

  private formatTimeDisplay(value: any): string {
    const d = this.toDate(value);
    if (!d) {
      return value ? String(value) : '';
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${pad(d.getHours())}:${pad(d.getMinutes())}:${pad(d.getSeconds())}`;
  }

  private toDate(value: any): Date | null {
    if (value == null || value === '') {
      return null;
    }
    if (value instanceof Date && !isNaN(value.getTime())) {
      return value;
    }
    const parsed = new Date(value);
    if (!isNaN(parsed.getTime())) {
      return parsed;
    }
    if (typeof value === 'string') {
      const timeOnly = /^(\d{1,2}):(\d{2})(?::(\d{2}))?/.exec(value.trim());
      if (timeOnly) {
        const hours = Number(timeOnly[1]);
        const minutes = Number(timeOnly[2]);
        const seconds = Number(timeOnly[3] ?? 0);
        const d = new Date();
        d.setHours(hours, minutes, seconds, 0);
        return d;
      }
    }
    return null;
  }

  getTransferLocationFromReservation(ReservationID:number):  Observable<any> 
  {
    return this.httpClient.get<any>(this.API_URL + "/" + 'getTransferLocationFromReservation' + '/' + ReservationID)
      .pipe(map((row) => {
        const normalized = this.normalizeTransferLogRows(row);
        return normalized.length ? normalized[0] : null;
      }));
  }


  getTableDataSort(SearchBank:string, SearchActivationStatus:Boolean, PageNumber: number,coloumName:string,sortType:string):  Observable<any> 
  {
    if(SearchBank==="")
    {
      SearchBank="null";
    }
    if(SearchActivationStatus===null)
    {
      SearchActivationStatus=null;
    }
    return this.httpClient.get(this.API_URL + "/" +SearchBank + '/' + SearchActivationStatus +'/' + PageNumber +  '/'+coloumName+'/'+sortType);
  }

  add(advanceTable: ReservationLocationTransferLogModel) 
  {
    advanceTable.reservationLocationTransferLogID-1;
    advanceTable.userID=this.generalService.getUserID();
    advanceTable.transferDateString=this.generalService.getTimeApplicable(advanceTable.transferDate);
    advanceTable.transferTimeString=this.generalService.getTimeApplicable(advanceTable.transferTime);
    return this.httpClient.post<any>(this.API_URL , advanceTable);
  }

  update(advanceTable: ReservationLocationTransferLogModel)
  {
    advanceTable.reservationLocationTransferLogID=-1;
    advanceTable.userID=this.generalService.getUserID();
    // advanceTable.transferDateString=this.generalService.getTimeApplicable(advanceTable.transferDate);
    // advanceTable.transferTimeString=this.generalService.getTimeApplicable(advanceTable.transferTime);
    return this.httpClient.put<any>(this.API_URL , advanceTable);
  }
  
  delete(bankID: number):  Observable<any> 
  {
    let userID = this.generalService.getUserID();
    return this.httpClient.delete(this.API_URL + '/'+ bankID + '/'+ userID);
  }

}
  

