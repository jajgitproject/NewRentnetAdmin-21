// @ts-nocheck
import { Component, ElementRef, OnDestroy, OnInit, ViewChild } from '@angular/core';
import { DomSanitizer, SafeResourceUrl } from '@angular/platform-browser';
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
import { AccentureSingleDuty } from './AccentureSingleDuty.model';
import { AccentureSingleDutyService } from './AccentureSingleDuty.service';
import { PdfPrintService } from '../general/pdf-print.service';
@Component({
  standalone: false,
  selector: 'app-accenture-single-duty',
  templateUrl: './AccentureSingleDuty.component.html',
  styleUrls: ['./AccentureSingleDuty.component.scss'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})
export class AccentureSingleDutyComponent implements OnInit, OnDestroy {
  dataSource: any;
  advanceTable: AccentureSingleDuty | null;
  sortingData: number;
  sortType: string;
  search : FormControl = new FormControl();
  invoiceID: number;
  reservationID: number;
  vehicleName: any;
  dutySlipPdfUrl: SafeResourceUrl | null = null;
  printDutySlipEmbedUrl: SafeResourceUrl | null = null;
  invoiceLogoUrl: string | null = null;
  invoiceQrUrl: string | null = null;
  customerSpecificFieldPairs: { fieldName: string; fieldValue: string }[] = [];
  private dutySlipResizeObserver: ResizeObserver | null = null;
  private dutySlipResizeTimeouts: ReturnType<typeof setTimeout>[] = [];
  private readonly onDutySlipIframeMessage = (event: MessageEvent): void => {
    if (event.origin !== window.location.origin) return;
    if (event.data?.type !== 'dutySlipIframeResize') return;
    const iframe = this.dutySlipIframe?.nativeElement as HTMLIFrameElement | undefined;
    if (iframe) {
      this.resizePrintDutySlipIframe(iframe);
    }
  };

  constructor(
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public route:ActivatedRoute,
    public accentureSingleDutyService: AccentureSingleDutyService,
    private snackBar: MatSnackBar,
    public _generalService: GeneralService,
    private sanitizer: DomSanitizer,
    private pdfPrintService: PdfPrintService
  ) {}
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  @ViewChild('filter', { static: true }) filter: ElementRef;
 @ViewChild('printSection', { static: false }) printSection: ElementRef;
 @ViewChild('printableArea', { static: false }) printableArea: ElementRef;
  @ViewChild('dutySlipIframe', { static: false }) dutySlipIframe: ElementRef;
  @ViewChild(MatMenuTrigger)
  contextMenu: MatMenuTrigger;
  contextMenuPosition = { x: '0px', y: '0px' };
  ngOnInit() {
    this.invoiceLogoUrl = 'assets/images/logoeco1.png';
    this.invoiceQrUrl = 'assets/images/accenture-invoice-qr.png';
    window.addEventListener('message', this.onDutySlipIframeMessage);
    this.route.queryParams.subscribe(paramsData => {
      this.invoiceID = Number(paramsData.invoiceID);
      this.reservationID = paramsData.reservationID;
      this.vehicleName = paramsData.vehicleName;
      if (this.invoiceID > 0) {
        this.loadData();
      }
    });
  }

  ngOnDestroy(): void {
    window.removeEventListener('message', this.onDutySlipIframeMessage);
    this.disconnectDutySlipResizeObserver();
    this.dutySlipResizeTimeouts.forEach(timeoutId => clearTimeout(timeoutId));
    this.dutySlipResizeTimeouts = [];
  }

  public loadData() 
  {
     this.accentureSingleDutyService.printDutySlipInfo(this.invoiceID).subscribe
   (
     data =>   
     {
       this.dataSource = data;
       this.customerSpecificFieldPairs = this.buildCustomerSpecificFieldPairs(data);
       this.dutySlipPdfUrl = null;
       this.printDutySlipEmbedUrl = null;
       this.buildPrintDutySlipEmbedUrl();
       if (this.dataSource?.dutySlipImage) {
         this.dataSource.dutySlipImage = this._generalService.resolveStaticImageUrl(
           this.dataSource.dutySlipImage
         );
         if (this.isPdfUrl(this.dataSource.dutySlipImage)) {
           this.dutySlipPdfUrl = this.sanitizer.bypassSecurityTrustResourceUrl(
             this.dataSource.dutySlipImage
           );
         }
       }
     },
     (error: HttpErrorResponse) => {
       this.dataSource = null;
       this.customerSpecificFieldPairs = [];
     }
   );
 }

  private buildCustomerSpecificFieldPairs(data: any): { fieldName: string; fieldValue: string }[] {
    const fromReservationJson = this.parseCustomerSpecificFields(data?.customerSpecificFields);
    if (fromReservationJson.length) {
      return fromReservationJson;
    }

    return (data?.invoiceCustomerFieldsModel ?? [])
      .filter((field: any) => field?.activationStatus !== false)
      .map((field: any) => ({
        fieldName: (field?.customerReservationFieldName ?? '').trim(),
        fieldValue: (field?.customerReservationFieldValue ?? '').trim()
      }))
      .filter((field: { fieldName: string; fieldValue: string }) => field.fieldName || field.fieldValue);
  }

  private parseCustomerSpecificFields(value: string | null | undefined): { fieldName: string; fieldValue: string }[] {
    const trimmed = (value || '').trim();
    if (!trimmed) {
      return [];
    }

    const parseCandidates = [
      trimmed,
      `[${trimmed}]`,
      trimmed.startsWith('[') ? trimmed : `[${trimmed.replace(/^\s*,\s*/, '')}]`
    ];

    for (const candidate of parseCandidates) {
      try {
        const parsed = JSON.parse(candidate);
        const list = Array.isArray(parsed) ? parsed : [parsed];
        const mapped = list
          .map(item => this.extractCustomerSpecificFieldPair(item))
          .filter(item => item.fieldName || item.fieldValue);

        if (mapped.length) {
          return mapped;
        }
      } catch {
        // try next parse strategy
      }
    }

    const results: { fieldName: string; fieldValue: string }[] = [];
    const fieldPattern = /"(?:FieldName|fieldName)"\s*:\s*"([^"]*)"[\s\S]*?"(?:FieldValue|fieldValue)"\s*:\s*"([^"]*)"/g;
    let match;

    while ((match = fieldPattern.exec(trimmed)) !== null) {
      results.push({ fieldName: match[1], fieldValue: match[2] });
    }

    return results;
  }

  private extractCustomerSpecificFieldPair(item: any): { fieldName: string; fieldValue: string } {
    return {
      fieldName: item?.FieldName ?? item?.fieldName ?? '',
      fieldValue: item?.FieldValue ?? item?.fieldValue ?? ''
    };
  }
 printWithSelectPdf() {
  const element = this.printableArea?.nativeElement as HTMLElement;
  const invoiceNumber = this.dataSource?.invoiceModel?.invoiceNumberWithPrefix?.trim();
  const fileName = invoiceNumber || `Invoice_${this.invoiceID || 'print'}`;
  const iframeImageFallback = this.dataSource?.dutySlipImage || undefined;
  this.pdfPrintService.printElementAsPdf(element, fileName, {
    iframeImageFallback,
    liveElement: element
  });
}
getHoursAndMinutes(totalMinutes: number): { hours: number; minutes: number } {
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  return { hours, minutes };
}

isPdfUrl(url: string): boolean {
  return (url ?? '').toLowerCase().split('?')[0].endsWith('.pdf');
}

isTollOrParking(type: string): boolean {
  return type === 'Toll' || type === 'Parking';
}

/** Section 9(5) / Bill of Supply when InvoiceCustomer.aggregatorCustomerID is set. */
hasInvoiceAggregatorCustomer(): boolean {
  return Number(this.dataSource?.invoiceCustomerModel?.aggregatorCustomerID ?? 0) > 0;
}

getAggregatorDeclarationName(): string {
  return (this.dataSource?.invoiceAggregatorModel?.customerAggregatorName ?? '').trim();
}

/**
 * SEZ invoice declaration: CustomerConfigurationInvoicing.IsSEZ (or GST IsSEZ / customer type SEZ).
 * Non-SEZ invoices never show this text.
 */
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

/** GST charged when InvoiceGST has tax amount or rate (same source as invoice GST calc). */
private isInvoiceGstCharged(): boolean {
  const gst = this.dataSource?.invoiceGSTModel;
  if (!gst) {
    return false;
  }
  const cgst = Number(gst.cgstAmount) || 0;
  const sgst = Number(gst.sgstAmount) || 0;
  const igst = Number(gst.igstAmount) || 0;
  if ((cgst + sgst + igst) > 0) {
    return true;
  }
  const cgstPct = Number(gst.cgstPercentage) || 0;
  const sgstPct = Number(gst.sgstPercentage) || 0;
  const igstPct = Number(gst.igstPercentage) || 0;
  return (cgstPct + sgstPct + igstPct) > 0;
}

rfidFastagAttachments() {
  return (this.dataSource?.invoiceTollParkingModel ?? [])
    .filter(img => img?.tollParkingImage && !this.isTollOrParking(img.tollParkingType));
}

buildPrintDutySlipEmbedUrl(): void {
  const dutySlipID = this.dataSource?.dutySlipID;
  const reservationID =
    this.dataSource?.reservationID ??
    this.dataSource?.invoiceReservationModel?.reservationID;

  if (!dutySlipID || !reservationID) {
    return;
  }

  const dutySlipType = (this.dataSource?.dutySlipType || '').toString().trim();
  const route = dutySlipType === 'GeneralDutySlipWithMap'
    ? 'printdutyslip'
    : 'PrintDutySlipWithoutMap';

  const base = `${window.location.origin}${window.location.pathname}`;
  const url = `${base}#/${route}?dutySlipID=${dutySlipID}&reservationID=${reservationID}`;
  this.printDutySlipEmbedUrl = this.sanitizer.bypassSecurityTrustResourceUrl(url);
}

resizePrintDutySlipIframe(iframe: HTMLIFrameElement): void {
  try {
    const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
    if (!doc) return;
    const height = Math.max(
      doc.body?.scrollHeight ?? 0,
      doc.documentElement?.scrollHeight ?? 0,
      doc.body?.offsetHeight ?? 0,
      doc.documentElement?.offsetHeight ?? 0
    );
    if (height > 0) {
      iframe.style.height = `${height}px`;
    }
  } catch {
    // Same-origin only; fallback keeps auto height from CSS
  }
}

private disconnectDutySlipResizeObserver(): void {
  this.dutySlipResizeObserver?.disconnect();
  this.dutySlipResizeObserver = null;
}

private setupDutySlipResizeObserver(iframe: HTMLIFrameElement): void {
  this.disconnectDutySlipResizeObserver();
  try {
    const doc = iframe.contentDocument ?? iframe.contentWindow?.document;
    if (!doc?.body) return;
    this.dutySlipResizeObserver = new ResizeObserver(() => {
      this.resizePrintDutySlipIframe(iframe);
    });
    this.dutySlipResizeObserver.observe(doc.body);
    if (doc.documentElement) {
      this.dutySlipResizeObserver.observe(doc.documentElement);
    }
  } catch {
    // Same-origin only
  }
}

private scheduleDutySlipResizeFallbacks(iframe: HTMLIFrameElement): void {
  this.dutySlipResizeTimeouts.forEach(timeoutId => clearTimeout(timeoutId));
  this.dutySlipResizeTimeouts = [300, 1000, 3000].map(delay =>
    setTimeout(() => this.resizePrintDutySlipIframe(iframe), delay)
  );
}

onPrintDutySlipIframeLoad(event: Event): void {
  const iframe = event.target as HTMLIFrameElement;
  this.resizePrintDutySlipIframe(iframe);
  this.setupDutySlipResizeObserver(iframe);
  this.scheduleDutySlipResizeFallbacks(iframe);
}
getTotalFuelSurchargeAmount(): number {
    const fuel = this.dataSource?.invoiceFuelSurchargeModel;
    if (!fuel) {
      return 0;
    }
    return (
      (Number(fuel.totalFuelSurchargeOnPackageRate) || 0) +
      (Number(fuel.totalFuelSurchargeOnExtraKM) || 0) +
      (Number(fuel.totalFuelSurchargeOnExtraHours) || 0)
    );
  }

  getCustomerDisplayName(): string {
    const customer = this.dataSource?.invoiceCustomerModel;
    if (!customer) {
      return '';
    }
    if (customer.customerType === 'Corporate Individual') {
      return (customer.customerName ?? '').split('##')[0];
    }
    return customer.customerName ?? '';
  }

  getCarUsedByName(): string {
    const passenger = this.dataSource?.invoicePassengerModel;
    if (!passenger) {
      return '';
    }
    const name = passenger.passengerName ?? '';
    if (this.dataSource?.invoiceCustomerModel?.customerType === 'Corporate Individual') {
      return name.split('##')[0];
    }
    return `${passenger.passengerSalutation ?? ''} ${name}`.trim();
  }

  getBookedByName(): string {
    const booker = this.dataSource?.invoiceBookerModel;
    if (!booker) {
      return '';
    }
    const name = booker.bookerName ?? '';
    if (this.dataSource?.invoiceCustomerModel?.customerType === 'Corporate Individual') {
      return name.split('##')[0];
    }
    return `${booker.bookerSalutation ?? ''} ${name}`.trim();
  }

  getCustomerSpecificFieldValue(...labels: string[]): string {
    const normalized = labels.map(label => label.trim().toLowerCase());
    const match = this.customerSpecificFieldPairs.find(field =>
      normalized.includes((field.fieldName ?? '').trim().toLowerCase())
    );
    return (match?.fieldValue ?? '').trim();
  }

  getTrNumber(): string {
    return this.getCustomerSpecificFieldValue('TR Number', 'TR No', 'TRNo', 'TR');
  }

  getFgrTotalAmount(): number {
    const fgr = this.dataSource?.invoicePackageFGRModel;
    if (!fgr) {
      return 0;
    }
    return (Number(fgr.fgrkmAmount) || 0) + (Number(fgr.fgrFixedAmount) || 0);
  }

  getPackageLabel(): string {
    const packageName = (this.dataSource?.invoicePackageModel?.package ?? '').toString().trim();
    return packageName.replace(/^package\s*/i, '').trim();
  }

  getPackageBilledVehicle(): string {
    return (this.dataSource?.vehicle ?? '').toString().trim();
  }

  getCarRegistrationNo(): string {
    return (
      this.dataSource?.vehicleRegistrationNo
      || this.dataSource?.vehicleRegistrationNumber
      || ''
    ).toString().trim();
  }

  getHoursUsedDisplay(): string {
    const hours = Number(this.dataSource?.invoiceDutyModel?.totalRunningHours) || 0;
    const minutes = Number(this.dataSource?.invoiceDutyModel?.totalRunningMinutes) || 0;
    return (hours + minutes / 60).toFixed(2);
  }

  getExtraHoursDisplay(): string {
    const extraMinutes = Number(this.dataSource?.invoicePackageValuesModel?.extraMinutes) || 0;
    if (!extraMinutes) {
      return '0.00';
    }
    return (extraMinutes / 60).toFixed(2);
  }

  getPackageSubTotal(): number {
    return Number(this.dataSource?.dutyTotalPackageAmount) || 0;
  }

  getPackageUsageSubTotal(): number {
    return (
      this.getPackageSubTotal()
      + (Number(this.dataSource?.invoicePackageValuesModel?.extraKMAmount) || 0)
      + (Number(this.dataSource?.invoicePackageValuesModel?.extraMinutesAmount) || 0)
    );
  }

  getOutStationAllowanceTotal(): number {
    return (
      (Number(this.dataSource?.invoiceDriverAllownceModel?.totalDriverAllowanceAmount) || 0)
      + (Number(this.dataSource?.invoiceNightModel?.totalNightChargesAmount) || 0)
    );
  }

  getExpensesSubTotal(): number {
    return (
      (Number(this.dataSource?.totalParkingTollFastagRFIDAmount) || 0)
      + this.getTotalFuelSurchargeAmount()
      + this.getOutStationAllowanceTotal()
      + this.getFgrTotalAmount()
      + (Number(this.dataSource?.totalChargebleExpenceAmount) || 0)
      + (Number(this.dataSource?.totalInterStateAmount) || 0)
    );
  }

  getTotalAmountBeforeTax(): number {
    return Number(this.dataSource?.totalAmountAfterExpences) || (this.getPackageUsageSubTotal() + this.getExpensesSubTotal());
  }

  getDiscountTotal(): number {
    const discount = this.dataSource?.invoiceDiscountModel;
    if (!discount) {
      return 0;
    }
    return (
      (Number(discount.discountAmountOnPackage) || 0)
      + (Number(discount.discountAmountOnExtraKM) || 0)
      + (Number(discount.discountAmountOnExtraHour) || 0)
    );
  }

  getTotalTaxAmount(): number {
    const gst = this.dataSource?.invoiceGSTModel;
    if (!gst) {
      return 0;
    }
    return (
      (Number(gst.cgstAmount) || 0)
      + (Number(gst.sgstAmount) || 0)
      + (Number(gst.igstAmount) || 0)
    );
  }

  getPrimaryGstLabel(): string {
    const gst = this.dataSource?.invoiceGSTModel;
    if (!gst) {
      return 'IGST';
    }
    if ((Number(gst.igstAmount) || 0) > 0) {
      return 'IGST';
    }
    if ((Number(gst.cgstAmount) || 0) > 0 || (Number(gst.sgstAmount) || 0) > 0) {
      return 'CGST/SGST';
    }
    return 'IGST';
  }

  getPrimaryGstRate(): number {
    const gst = this.dataSource?.invoiceGSTModel;
    if (!gst) {
      return 0;
    }
    if ((Number(gst.igstAmount) || 0) > 0) {
      return Number(gst.igstPercentage) || 0;
    }
    return (Number(gst.cgstPercentage) || 0) + (Number(gst.sgstPercentage) || 0);
  }
}



