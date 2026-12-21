// @ts-nocheck
import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { SearchCriteria } from './ecosbcpBookingAndAllotmentMIS.model';
import { HttpClient, HttpErrorResponse, HttpResponse } from '@angular/common/http';
import { DatePipe } from '@angular/common';
import { GeneralService } from '../general/general.service';
import { S } from '@angular/cdk/keycodes';
import { OrganizationalEntityDropDown } from '../organizationalEntity/organizationalEntityDropDown.model';
@Injectable()
export class EcosbcpBookingAndAllotmentMISService 
{
  private API_URL:string = '';
  isTblLoading = true;
  date : any;
  Result:string='Failure';
  constructor(private httpClient: HttpClient, public generalService: GeneralService) 
  {
    this.API_URL=generalService.BaseURL+ "ecosbcpBookingAndAllotmentMIS";
  }
  /** CRUD METHODS */
  // getTableData(SearchCustomerGroup:string,SearchCustomerPerson:string,SearchDutyType:string,SearchFeedbackDate:string,
  //             SearchClosureType:string,SearchDispatchLocation:string,SearchMOP:string,SearchSupplierType:string,SearchSupplier:string,
  //             SearchFromDate:string,SearchToDate:string,SearchSalesPerson:string,SearchCarSend:string,SearchCarBooked:string,
  //             SearchCustomerType:string,SearchCustomerLocation:string,SearchBookingStatus:string,SearchDri:string,SearchCarNo:string,
  //             SearchOwnSupplier:string,SearchReservationNo:string,SearchDutySlipNo:string,SearchGuestName:string,SearchGuestEmail:string,
  //             SearchCity:string,
  //   PageNumber: number):  Observable<any> 
  // {
  //   if(SearchCustomerGroup==="")
  //   {
  //     SearchCustomerGroup="null";
  //   }
  //   if(SearchCustomerLocation==="")
  //   {
  //     SearchCustomerLocation="null";
  //   }
  //   if(SearchCustomerPerson==="")
  //   {
  //     SearchCustomerPerson="null";
  //   }
  //   if(SearchDutyType==="")
  //   {
  //     SearchDutyType="null";
  //   }
  //   if(SearchFeedbackDate==="")
  //   {
  //     SearchFeedbackDate="null";
  //   }
  //   if(SearchClosureType==="")
  //   {
  //     SearchClosureType="null";
  //   }
  //   if(SearchDispatchLocation==="")
  //   {
  //     SearchDispatchLocation="null";
  //   }
  //   if(SearchMOP==="")
  //   {
  //     SearchMOP="null";
  //   }
  //   if(SearchSupplierType==="")
  //   {
  //     SearchSupplierType="null";
  //   }
  //   if(SearchFromDate==="")
  //   {
  //     SearchFromDate="null";
  //   }
  //   if(SearchToDate==="")
  //   {
  //     SearchToDate="null";
  //   }
  //   if(SearchSalesPerson==="")
  //   {
  //     SearchSalesPerson="null";
  //   }
  //   if(SearchSupplier==="")
  //   {
  //     SearchSupplier="null";
  //   }
  //   if(SearchCarSend==="")
  //   {
  //     SearchCarSend="null";
  //   }
  //   if(SearchCarBooked==="")
  //   {
  //     SearchCarBooked="null";
  //   }
  //   if(SearchBookingStatus==="")
  //   {
  //     SearchBookingStatus="null";
  //   }
  //   if(SearchDri==="")
  //   {
  //     SearchDri="null";
  //   }
  //   if(SearchCarNo==="")
  //   {
  //     SearchCarNo="null";
  //   }
  //   if(SearchOwnSupplier==="")
  //   {
  //     SearchOwnSupplier="null";
  //   }
  //   if(SearchCustomerType==="")
  //   {
  //     SearchCustomerType="null";
  //   }
  //   if(SearchReservationNo==="")
  //   {
  //     SearchReservationNo="null";
  //   }
  //   if(SearchDutySlipNo==="")
  //   {
  //     SearchDutySlipNo="null";
  //   }
  //   if(SearchGuestName==="")
  //   {
  //     SearchGuestName="null";
  //   }
  //   if(SearchGuestEmail==="")
  //   {
  //     SearchGuestEmail="null";
  //   }
  //   if(SearchCity==="")
  //   {
  //     SearchCity="null";
  //   }
  //   return this.httpClient.get(this.API_URL + "/" + SearchCustomerGroup  + '/' + SearchCustomerPerson + '/' + SearchDutyType + '/' + SearchFeedbackDate + '/' + 
  //                             SearchClosureType + '/' + SearchDispatchLocation + '/' +SearchMOP + '/' + SearchSupplierType + '/' + SearchSupplier + '/' +
  //                             SearchFromDate + '/' + SearchToDate + '/' + SearchSalesPerson + '/' + SearchCarSend + '/' + SearchCarBooked + '/' + 
  //                             SearchCustomerType + '/' + SearchCustomerLocation + '/' + SearchBookingStatus + '/' + SearchDri + '/' + SearchCarNo + '/' + 
  //                             SearchOwnSupplier + '/' + SearchReservationNo + '/' + SearchDutySlipNo + '/' + SearchGuestName + '/' + SearchGuestEmail + '/' +
  //                             SearchCity + '/'
  //       + PageNumber + '/ReservationID/Descending');
  // }

  // getTableDataSort(SearchCustomerGroup:string,SearchCustomerPerson:string,SearchDutyType:string,SearchFeedbackDate:string,
  //                 SearchClosureType:string,SearchDispatchLocation:string,SearchMOP:string,SearchSupplierType:string,SearchSupplier:string,
  //                 SearchFromDate:string,SearchToDate:string,SearchSalesPerson:string,SearchCarSend:string,SearchCarBooked:string,
  //                 SearchCustomerType:string,SearchCustomerLocation:string,SearchBookingStatus:string,SearchDri:string,SearchCarNo:string,
  //                 SearchOwnSupplier:string,SearchReservationNo:string,SearchDutySlipNo:string,SearchGuestName:string,SearchGuestEmail:string,
  //                 SearchCity:string,
  //   PageNumber: number,coloumName:string,sortType:string):  Observable<any> 
  // {
  //   if(SearchCustomerGroup==="")
  //   {
  //     SearchCustomerGroup="null";
  //   }
  //   if(SearchCustomerLocation==="")
  //   {
  //     SearchCustomerLocation="null";
  //   }
  //   if(SearchCustomerPerson==="")
  //   {
  //     SearchCustomerPerson="null";
  //   }
  //   if(SearchDutyType==="")
  //   {
  //     SearchDutyType="null";
  //   }
  //   if(SearchFeedbackDate==="")
  //   {
  //     SearchFeedbackDate="null";
  //   }
  //   if(SearchClosureType==="")
  //   {
  //     SearchClosureType="null";
  //   }
  //   if(SearchDispatchLocation==="")
  //   {
  //     SearchDispatchLocation="null";
  //   }
  //   if(SearchMOP==="")
  //   {
  //     SearchMOP="null";
  //   }
  //   if(SearchSupplierType==="")
  //   {
  //     SearchSupplierType="null";
  //   }
  //   if(SearchFromDate==="")
  //   {
  //     SearchFromDate="null";
  //   }
  //   if(SearchToDate==="")
  //   {
  //     SearchToDate="null";
  //   }
  //   if(SearchSalesPerson==="")
  //   {
  //     SearchSalesPerson="null";
  //   }
  //   if(SearchSupplier==="")
  //   {
  //     SearchSupplier="null";
  //   }
  //   if(SearchCarSend==="")
  //   {
  //     SearchCarSend="null";
  //   }
  //   if(SearchCarBooked==="")
  //   {
  //     SearchCarBooked="null";
  //   }
  //   if(SearchBookingStatus==="")
  //   {
  //     SearchBookingStatus="null";
  //   }
  //   if(SearchDri==="")
  //   {
  //     SearchDri="null";
  //   }
  //   if(SearchCarNo==="")
  //   {
  //     SearchCarNo="null";
  //   }
  //   if(SearchOwnSupplier==="")
  //   {
  //     SearchOwnSupplier="null";
  //   }
  //   if(SearchCustomerType==="")
  //   {
  //     SearchCustomerType="null";
  //   }
  //   if(SearchReservationNo==="")
  //   {
  //     SearchReservationNo="null";
  //   }
  //   if(SearchDutySlipNo==="")
  //   {
  //     SearchDutySlipNo="null";
  //   }
  //   if(SearchGuestName==="")
  //   {
  //     SearchGuestName="null";
  //   }
  //   if(SearchGuestEmail==="")
  //   {
  //     SearchGuestEmail="null";
  //   }
  //   if(SearchCity==="")
  //   {
  //     SearchCity="null";
  //   }
  //   return this.httpClient.get(this.API_URL + "/" + SearchCustomerGroup  + '/' + SearchCustomerPerson + '/' + SearchDutyType + '/' + SearchFeedbackDate + '/' + 
  //                             SearchClosureType + '/' + SearchDispatchLocation + '/' +SearchMOP + '/' + SearchSupplierType + '/' + SearchSupplier + '/' +
  //                             SearchFromDate + '/' + SearchToDate + '/' + SearchSalesPerson + '/' + SearchCarSend + '/' + SearchCarBooked + '/' + 
  //                             SearchCustomerType + '/' + SearchCustomerLocation + '/' + SearchBookingStatus + '/' + SearchDri + '/' + SearchCarNo + '/' + 
  //                             SearchOwnSupplier + '/' + SearchReservationNo + '/' + SearchDutySlipNo + '/' + SearchGuestName + '/' + SearchGuestEmail + '/' +
  //                             SearchCity + '/'
  //      + PageNumber +  '/'+coloumName+'/'+sortType);
  // }

  getTableData(criteria: SearchCriteria, pageNumber: number): Observable<any> {
    const updatedCriteria = {
      UserID:this.generalService.getUserID(),
      ShowAllLocation:null,
      SearchCustomerGroup: criteria.SearchCustomerGroup || "null",
      SearchCustomer: criteria.SearchCustomer || "null",
      SearchBranch: criteria.SearchBranch || "null",
      SearchBranchID: criteria.SearchBranchID || 0,
      SearchKAM: criteria.SearchKAM || "null",
      SearchKAMID: criteria.SearchKAMID || 0,
      SearchCustomerPersonName: criteria.SearchCustomerPersonName || "null",
      SearchDutyType: criteria.SearchDutyType || "null",
      SearchFeedbackDate: criteria.SearchFeedbackDate || "null",
      SearchSlipReceipt: criteria.SearchSlipReceipt,
      SearchClosureType: criteria.SearchClosureType || "null",
      SearchDispatchLocationName: criteria.SearchDispatchLocation || "null",
      SearchMOP: criteria.SearchMOP || "null",
      SearchSupplierType: criteria.SearchSupplierType || "null",
      SearchSupplierName: criteria.SearchSupplier || "null",
      SearchFromDate: criteria.SearchFromDate || "null",
      SearchToDate: criteria.SearchToDate || "null",
      SearchSalesPersonName: criteria.SearchSalesPersonName || "null",
      SearchCarSent: criteria.SearchCarSent || "null",
      SearchCarBook: criteria.SearchCarBook || "null",
      SearchCustomerType: criteria.SearchCustomerType || "null",
      SearchCustomerLocationName: criteria.SearchCustomerLocationName || "null",
      SearchBookingStatus: criteria.SearchBookingStatus || "null",
      SearchImportance: criteria.SearchImportance || "null",
      SearchDSVerification:
            criteria.SearchDSVerification !== null &&
            criteria.SearchDSVerification !== undefined
              ? criteria.SearchDSVerification
              : null,
      SearchGoodForBill:
            criteria.SearchGoodForBill !== null &&
            criteria.SearchGoodForBill !== undefined
              ? criteria.SearchGoodForBill
              : null,
      SearchBillStatus:
            criteria.SearchBillStatus !== null &&
            criteria.SearchBillStatus !== undefined
              ? criteria.SearchBillStatus
              : null,
      SearchDri: criteria.SearchDri || "null",
      SearchCarNo: criteria.SearchCarNo || "null",
      SearchSupplierO: criteria.SearchSupplierO || "null",
      SearchRes: criteria.SearchRes || "null",
      SearchDuty: criteria.SearchDuty || "null",
      SearchGuestName: criteria.SearchGuestName || "null",
      // SearchGuestEmail: criteria.SearchGuestEmail || "null",
      SearchGuestMobile: criteria.SearchGuestMobile || "null",  
      SearchCity: criteria.SearchCity || "null",
      SearchCancellationDateFrom: criteria.SearchCancellationDateFrom || "null",
      SearchCancellationDateTo: criteria.SearchCancellationDateTo || "null",
      SearchBookingDateFrom: criteria.SearchBookingDateFrom || "null",
      SearchBookingDate: criteria.SearchBookingDate || "null",
      SearchChangeMOPCase: criteria.SearchChangeMOPCase || "null",
      SearchLocationGroup: criteria.SearchLocationGroup || "null",
      SearchBillToDate: criteria.SearchBillToDate || "null",
      SearchBillFromDate: criteria.SearchBillFromDate || "null",
      PageNumber: pageNumber,
      Order: "Descending",
      OrderByColumn: "ReservationID"
    };
    console.log(`${this.API_URL}`, updatedCriteria);
    return this.httpClient.post(`${this.API_URL}`, updatedCriteria);
  }

  exportCsv(criteria: SearchCriteria): Observable<HttpResponse<Blob>> {
    const updatedCriteria = {
      UserID:this.generalService.getUserID(),
      ShowAllLocation:null,
      SearchCustomerGroup: criteria.SearchCustomerGroup || "null",
      SearchCustomer: criteria.SearchCustomer || "null",
      SearchBranch: criteria.SearchBranch || "null",
      SearchBranchID: criteria.SearchBranchID || 0,
      SearchKAM: criteria.SearchKAM || "null",
      SearchKAMID: criteria.SearchKAMID || 0,
      SearchCustomerPersonName: criteria.SearchCustomerPersonName || "null",
      SearchDutyType: criteria.SearchDutyType || "null",
      SearchFeedbackDate: criteria.SearchFeedbackDate || "null",
      SearchSlipReceipt: criteria.SearchSlipReceipt,
      SearchClosureType: criteria.SearchClosureType || "null",
      SearchDispatchLocationName: criteria.SearchDispatchLocation || "null",
      SearchMOP: criteria.SearchMOP || "null",
      SearchSupplierType: criteria.SearchSupplierType || "null",
      SearchSupplierName: criteria.SearchSupplier || "null",
      SearchFromDate: criteria.SearchFromDate || "null",
      SearchToDate: criteria.SearchToDate || "null",
      SearchSalesPersonName: criteria.SearchSalesPersonName || "null",
      SearchCarSent: criteria.SearchCarSent || "null",
      SearchCarBook: criteria.SearchCarBook || "null",
      SearchCustomerType: criteria.SearchCustomerType || "null",
      SearchCustomerLocationName: criteria.SearchCustomerLocationName || "null",
      SearchBookingStatus: criteria.SearchBookingStatus || "null",
      SearchImportance: criteria.SearchImportance || "null",
      SearchDSVerification:
            criteria.SearchDSVerification !== null &&
            criteria.SearchDSVerification !== undefined
              ? criteria.SearchDSVerification
              : null,
      SearchGoodForBill:
            criteria.SearchGoodForBill !== null &&
            criteria.SearchGoodForBill !== undefined
              ? criteria.SearchGoodForBill
              : null,
      SearchBillStatus:
            criteria.SearchBillStatus !== null &&
            criteria.SearchBillStatus !== undefined
              ? criteria.SearchBillStatus
              : null,
      SearchDri: criteria.SearchDri || "null",
      SearchCarNo: criteria.SearchCarNo || "null",
      SearchSupplierO: criteria.SearchSupplierO || "null",
      SearchRes: criteria.SearchRes || "null",
      SearchDuty: criteria.SearchDuty || "null",
      SearchGuestName: criteria.SearchGuestName || "null",
      SearchGuestMobile: criteria.SearchGuestMobile || "null",
      SearchCity: criteria.SearchCity || "null",
      SearchCancellationDateFrom: criteria.SearchCancellationDateFrom || "null",
      SearchCancellationDateTo: criteria.SearchCancellationDateTo || "null",
      SearchBookingDateFrom: criteria.SearchBookingDateFrom || "null",
      SearchBookingDate: criteria.SearchBookingDate || "null",
      SearchChangeMOPCase: criteria.SearchChangeMOPCase || "null",
      SearchLocationGroup: criteria.SearchLocationGroup || "null",
      SearchBillToDate: criteria.SearchBillToDate || "null",
      SearchBillFromDate: criteria.SearchBillFromDate || "null",
      PageNumber: 0,
      Order: "Descending",
      OrderByColumn: "ReservationID"
    };
    return this.httpClient.post(`${this.API_URL}/export`, updatedCriteria, {
      responseType: 'blob',
      observe: 'response'
    });
  }

  getTableDataSort(criteria: SearchCriteria,pageNumber: number,coloumName: string,sortType: string): Observable<any> {
    const updatedCriteria = {
      SearchCustomerGroup: criteria.SearchCustomerGroup || "null",
      SearchCustomer: criteria.SearchCustomer || "null",
      SearchBranch: criteria.SearchBranch || "null",
      SearchBranchID: criteria.SearchBranchID || 0,
      SearchKAM: criteria.SearchKAM || "null",
      SearchKAMID: criteria.SearchKAMID || 0,
      SearchCustomerPersonName: criteria.SearchCustomerPersonName || "null",
      SearchDutyType: criteria.SearchDutyType || "null",
      SearchFeedbackDate: criteria.SearchFeedbackDate || "null",
      SearchSlipReceipt: criteria.SearchSlipReceipt,
      SearchClosureType: criteria.SearchClosureType || "null",
      SearchDispatchLocationName: criteria.SearchDispatchLocation || "null",
      SearchMOP: criteria.SearchMOP || "null",
      SearchSupplierType: criteria.SearchSupplierType || "null",
      SearchSupplierName: criteria.SearchSupplier || "null",
      SearchFromDate: criteria.SearchFromDate || "null",
      SearchToDate: criteria.SearchToDate || "null",
      SearchSalesPersonName: criteria.SearchSalesPersonName || "null",
      SearchCarSent: criteria.SearchCarSent || "null",
      SearchCarBook: criteria.SearchCarBook || "null",
      SearchCustomerType: criteria.SearchCustomerType || "null",
      SearchCustomerLocationName: criteria.SearchCustomerLocationName || "null",
      SearchBookingStatus: criteria.SearchBookingStatus || "null",
      SearchImportance: criteria.SearchImportance || "null",
      SearchDSVerification: criteria.SearchDSVerification !== null && criteria.SearchDSVerification !== undefined ? criteria.SearchDSVerification : null,
      SearchGoodForBill: criteria.SearchGoodForBill !== null && criteria.SearchGoodForBill !== undefined ? criteria.SearchGoodForBill : null,
      SearchBillStatus: criteria.SearchBillStatus !== null && criteria.SearchBillStatus !== undefined ? criteria.SearchBillStatus : null,
      SearchDri: criteria.SearchDri || "null",
      SearchCarNo: criteria.SearchCarNo || "null",
      SearchSupplierO: criteria.SearchSupplierO || "null",
      SearchRes: criteria.SearchRes || "null",
      SearchDuty: criteria.SearchDuty || "null",
      SearchGuestName: criteria.SearchGuestName || "null",
      // SearchGuestEmail: criteria.SearchGuestEmail || "null",
      SearchGuestMobile: criteria.SearchGuestMobile || "null",
      SearchCity: criteria.SearchCity || "null",
      SearchCancellationDateFrom: criteria.SearchCancellationDateFrom || "null",
      SearchCancellationDateTo: criteria.SearchCancellationDateTo || "null",
      SearchBookingDateFrom: criteria.SearchBookingDateFrom || "null",
      SearchBookingDate: criteria.SearchBookingDate || "null",
      SearchChangeMOPCase: criteria.SearchChangeMOPCase || "null",  
      SearchLocationGroup: criteria.SearchLocationGroup || "null",
      SearchBillFromDate: criteria.SearchBillFromDate || "null",
      SearchBillToDate: criteria.SearchBillToDate || "null",
      PageNumber: pageNumber,
      Order: sortType || "Descending",
      OrderByColumn: coloumName || "ReservationID"
    };
    return this.httpClient.post(`${this.API_URL}`, updatedCriteria);
  }

  GetLocationDropDownForDutyRegister(IsKAMRole: boolean): Observable<OrganizationalEntityDropDown[]>
  {
    const UserID = this.generalService.getUserID();
    return this.httpClient.get<OrganizationalEntityDropDown[]>(this.API_URL + '/' + "GetLocationDropDownForDutyRegister" + '/' + UserID + '/' + IsKAMRole);
  }

  GetCustomerByKAMForDutyRegister(IsKAMRole: boolean): Observable<any[]> 
  {
    const UserID = this.generalService.getUserID();
    return this.httpClient.get<any[]>(this.API_URL + '/' + "GetCustomerByKAMForDutyRegister" + "/" + UserID + "/" + IsKAMRole);
  }

  GetCustomerGroupByKAMForDutyRegister(IsKAMRole: boolean): Observable<any[]> 
  {
    const UserID = this.generalService.getUserID();
    return this.httpClient.get<any[]>(this.API_URL + '/' + "GetCustomerGroupByKAMForDutyRegister" + "/" + UserID + "/" + IsKAMRole);
  }
  
}
  

