// @ts-nocheck
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { DataSource } from '@angular/cdk/collections';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BehaviorSubject, fromEvent, merge, Observable, Subscription } from 'rxjs';
import { map } from 'rxjs/operators';
import { DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatMenu, MatMenuTrigger } from '@angular/material/menu';
import { SelectionModel } from '@angular/cdk/collections';
import { GeneralService } from '../general/general.service';
import { MyUploadComponent } from '../myupload/myupload.component';
import { FormDialogComponent } from '../bank/dialogs/form-dialog/form-dialog.component';
import { DeleteDialogCityComponent } from '../dashboard/city-master/dialogscity/delete-city/delete-city.component';
import { FormControl } from '@angular/forms';

import { ActivatedRoute } from '@angular/router';
import { JajInvoiceMultiDuties } from './jajInvoiceMultiDuties.model';
import { JajInvoiceMultiDutiesService } from './jajInvoiceMultiDuties.service';


@Component({
  standalone: false,
  selector: 'app-jajInvoiceMultiDuties',
  templateUrl: './jajInvoiceMultiDuties.component.html',
  styleUrls: ['./jajInvoiceMultiDuties.component.scss'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})
export class JajInvoiceMultiDutiesComponent implements OnInit {
  dataSource: any;
  dataSourceForInvoiceDuties: any[] = [];;
  advanceTable: JajInvoiceMultiDuties | null;
  sortingData: number;
  sortType: string;
  search : FormControl = new FormControl();
  reservationID: number;
  vehicleName: any;
  invoiceID: any;
  dataSourceForCalculate: any = {
 
    totalRecivableAfterAdvace: 0,
    totalBasicAmount: 0,
    totalAmountAfterGST: 0,
    totalAmountAfterGSTInWords: ''
  };

  constructor(
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public route:ActivatedRoute,
    public jajInvoiceMultiDutiesService: JajInvoiceMultiDutiesService,
    private snackBar: MatSnackBar,
    public _generalService: GeneralService
  ) {}
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  @ViewChild('filter', { static: true }) filter: ElementRef;
  @ViewChild('printSection', { static: false }) printSection: ElementRef;
  @ViewChild(MatMenuTrigger)
  contextMenu: MatMenuTrigger;
  contextMenuPosition = { x: '0px', y: '0px' };
  ngOnInit() {
    this.route.queryParams.subscribe(paramsData => {
      this.invoiceID = Number(paramsData.invoiceID);
      if (this.invoiceID > 0) {
        this.loadData();
      }
    });
  }

  public loadData() 
  {
     this.jajInvoiceMultiDutiesService.printDutySlipInfo(this.invoiceID).subscribe
   (
     data =>   
     {
       this.dataSource = data;
      this.getInvoiceloadData();
     },
     (error: HttpErrorResponse) => { this.dataSource = null;}
   );
 }
  public getInvoiceloadData() 
  {
     this.jajInvoiceMultiDutiesService.getinvoiceMultiDuties(this.invoiceID).subscribe
   (
     data =>   
     {
       this.dataSourceForInvoiceDuties = data;
        this.calculateTotals();
        
     },
     (error: HttpErrorResponse) => { this.dataSourceForInvoiceDuties = null;}
   );
 }
calculateTotals() {
    // Basic Amount = sum of after-discount line totals (pre-GST)
    this.dataSourceForCalculate.totalBasicAmount = this.dataSourceForInvoiceDuties
      .map(d => d.totalAmountAfterDiscount ?? d.totalAmountAfterExpences ?? 0)
      .reduce((a, b) => a + b, 0);

    // 2️⃣ Add GST
    // this.dataSourceForCalculate.totalRecivableAfterAdvace =
    //   this.dataSourceForCalculate.totalBasicAmount +
    //   (this.dataSource?.invoiceGSTModel?.igstAmount || 0) +
    //   (this.dataSource?.invoiceGSTModel?.sgstAmount || 0) +
    //   (this.dataSource?.invoiceGSTModel?.cgstAmount || 0);

    // 3 Convert to words
    this.dataSourceForCalculate.totalAmountAfterGSTInWords =
      this.convertNumberToWords(this.dataSource?.invoiceModel?.invoiceTotalAmountAfterGST);
      
  }

  // ✅ Rupees in Words Converter (supports lakh, crore)
  convertNumberToWords(amount: number): string {
  
    if (!amount) return 'Zero';

    const ones = ["", "One", "Two", "Three", "Four", "Five", "Six", "Seven", "Eight", "Nine",
      "Ten", "Eleven", "Twelve", "Thirteen", "Fourteen", "Fifteen",
      "Sixteen", "Seventeen", "Eighteen", "Nineteen"];

    const tens = ["", "", "Twenty", "Thirty", "Forty", "Fifty", "Sixty", "Seventy", "Eighty", "Ninety"];

    function numToWords(n: number): string {
      if (n < 20) return ones[n];
      if (n < 100) return tens[Math.floor(n / 10)] + (n % 10 ? " " + ones[n % 10] : "");
      if (n < 1000) return ones[Math.floor(n / 100)] + " Hundred" + (n % 100 ? " " + numToWords(n % 100) : "");
      if (n < 100000) return numToWords(Math.floor(n / 1000)) + " Thousand" + (n % 1000 ? " " + numToWords(n % 1000) : "");
      if (n < 10000000) return numToWords(Math.floor(n / 100000)) + " Lakh" + (n % 100000 ? " " + numToWords(n % 100000) : "");
      return numToWords(Math.floor(n / 10000000)) + " Crore" + (n % 10000000 ? " " + numToWords(n % 10000000) : "");
    }

    return numToWords(Math.floor(amount)).trim();
  }

//  print() 
//  {
//   const printContent = this.printSection?.nativeElement.innerHTML;
//   const originalContents = document.body.innerHTML;

//   document.body.innerHTML = printContent;
//   window.print();
//   document.body.innerHTML = originalContents;
//   window.location.reload(); // Reload to reset the original content
// }

print() 
{
  window.print();
}

getHoursAndMinutes(totalMinutes: number): { hours: number; minutes: number } {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return { hours, minutes };
}

getBasicRate(duty: any): number {
  if (this.isOutstationPackage(duty)) {
    return Number(duty?.dutyTotalPackageAmount ?? duty?.DutyTotalPackageAmount ?? 0);
  }
  return Number(duty?.baseRate ?? 0);
}

getDriverAllowance(duty: any): number {
  if (this.isOutstationPackage(duty)) {
    const stored = Number(duty?.totalDriverAllowanceAmount ?? duty?.TotalDriverAllowanceAmount ?? 0);
    if (stored) {
      return stored;
    }
    const dailyRate = Number(duty?.dailyDriverAllowanceRate ?? duty?.DailyDriverAllowanceRate ?? 0);
    const days = Number(duty?.totalDriverAllowanceDays ?? duty?.TotalDriverAllowanceDays ?? 0);
    return dailyRate * days;
  }
  return Number(duty?.driverAllowance ?? 0);
}

private isOutstationPackage(duty: any): boolean {
  const pkg = (duty?.package || '').toString().trim().toLowerCase();
  const pkgType = (duty?.packageType || '').toString().trim().toLowerCase();
  return pkg.includes('outstation') || pkgType.includes('outstation');
}

get totalTax(): number {
  const invoice = this.dataSource?.invoiceModel;
  if (!invoice) {
    return 0;
  }
  return (invoice.cgstAmount || 0) + (invoice.sgstAmount || 0) + (invoice.igstAmount || 0);
}

shouldPrintSezInvoiceDeclaration(): boolean {
  return this.isSezCustomerForInvoice();
}

getSezInvoiceDeclaration(): string {
  if (this.isInvoiceGstCharged()) {
    return 'Supply meant for Export/supply to SEZ unit or SEZ developer for authorised operations under bond or letter of undertaking with payment of integrated TAX';
  }
  return 'Supply meant for Export/supply to SEZ unit or SEZ developer for authorised operations under bond or letter of undertaking without payment of integrated TAX';
}

private isSezCustomerForInvoice(): boolean {
  if (this.dataSource?.isSEZ === true || this.dataSource?.invoiceGSTModel?.isSEZ === true) {
    return true;
  }
  const customerType = (this.dataSource?.invoiceCustomerModel?.customerType || '').toString().trim();
  return customerType.toUpperCase() === 'SEZ';
}

private isInvoiceGstCharged(): boolean {
  return this.hasGstCharge(this.dataSource?.invoiceGSTModel) || this.hasGstCharge(this.dataSource?.invoiceModel);
}

private hasGstCharge(src: any): boolean {
  if (!src) {
    return false;
  }
  const amount =
    (Number(src.cgstAmount) || 0) + (Number(src.sgstAmount) || 0) + (Number(src.igstAmount) || 0);
  if (amount > 0) {
    return true;
  }
  return (
    (Number(src.cgstPercentage) || 0) +
    (Number(src.sgstPercentage) || 0) +
    (Number(src.igstPercentage) || 0)
  ) > 0;
}

}



