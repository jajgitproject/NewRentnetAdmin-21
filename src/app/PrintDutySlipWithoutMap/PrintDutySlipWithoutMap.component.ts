// @ts-nocheck
import {
  MAT_DIALOG_DATA,
  MatDialogRef,
  MatDialog
} from '@angular/material/dialog';
import { Component, ElementRef, Inject, Optional, ViewChild } from '@angular/core';

import {
  FormControl,
  Validators,
  FormGroup,
  FormBuilder
} from '@angular/forms';
import { PrintDutySlipWithoutMap } from './PrintDutySlipWithoutMap.model';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { GeneralService } from '../general/general.service';
import { PrintDutySlipWithoutMapService } from './PrintDutySlipWithoutMap.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Subscription } from 'rxjs';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatMenuTrigger } from '@angular/material/menu';
import { ActivatedRoute } from '@angular/router';
import { DutySlipAccentureService } from '../dutySlipAccenture/dutySlipAccenture.service';
import { ControlPanelDesignService } from '../controlPanelDesign/controlPanelDesign.service';
import { ControlPanelData } from '../controlPanelDesign/controlPanelDesign.model';
import { PdfPrintService } from '../general/pdf-print.service';
import moment from 'moment';


@Component({
  standalone: false,
  selector: 'app-PrintDutySlipWithoutMap',
  templateUrl: './PrintDutySlipWithoutMap.component.html',
  styleUrls: ['./PrintDutySlipWithoutMap.component.sass'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})
export class PrintDutySlipWithoutMapComponent {
  dataSource: any;
  signatureAdminUrl: string = null;
  signatureDriverUrl: string = null;
  signatureProdUrl: string = null;
  signatureUatUrl: string = null;
  dataSourceForInvoiceDuties: any[] = [];ReservationStatus: any;
  advanceTable: PrintDutySlipWithoutMap | null;
  ReservationID: number;
  vehicleName: any;
  DutySlipID: any;
  dialogTitle: string;
  reservationInfo:any;
  totalDays: number;
  datetime: string;
  totalKms: void;
  isEmbeddedInIframe = false;

  constructor(
    @Optional() @Inject(MAT_DIALOG_DATA) public data: any,
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public route:ActivatedRoute,
    public dutySlipAccentureService: DutySlipAccentureService,
    public _controlPanelDesignService: ControlPanelDesignService,
    private snackBar: MatSnackBar,
    public _generalService: GeneralService,
    private pdfPrintService: PdfPrintService
    ) {}
    @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
    @ViewChild(MatSort, { static: true }) sort: MatSort;
    @ViewChild('filter', { static: true }) filter: ElementRef;
    @ViewChild('printSection', { static: false }) printSection: ElementRef;
    @ViewChild('printableArea', { static: false }) printableArea: ElementRef;
    @ViewChild(MatMenuTrigger)
    contextMenu: MatMenuTrigger;
    contextMenuPosition = { x: '0px', y: '0px' };
  
    ngOnInit() 
    {
      this.isEmbeddedInIframe = window.self !== window.top;
      this.route.queryParams.subscribe(paramsData =>{
        this.DutySlipID = paramsData.dutySlipID;
        this.ReservationID = paramsData.reservationID;
        this.loadDataForReservation();
        this.loadData();
      });
    }
  
    onNoClick(): void 
    {}

    public loadDataForReservation()
    {
      if (!this.ReservationID) {
        return;
      }
      this._controlPanelDesignService.getReservationDetails(this.ReservationID).subscribe(
      (data: ControlPanelData) => 
      {
        this.reservationInfo = data?.reservationDetails;
        this.ReservationStatus = this.reservationInfo?.[0]?.reservationStatus;
        this.applyDropAddressFromReservation();
      },
      (error: HttpErrorResponse) => {this.reservationInfo = null;});
    }

    public loadData() 
    {
      this.dutySlipAccentureService.printDutySlipInfo(this.DutySlipID).subscribe(
      data =>   
      {
        this.dataSource = data;
        this.normalizeDutySlipPrintFlags(this.dataSource);
        if (this.dataSource?.customerSignatureImage) {
          const signatureUrls = this._generalService.signatureImageUrls(this.dataSource.customerSignatureImage);
          this.signatureAdminUrl = signatureUrls.admin;
          this.signatureDriverUrl = signatureUrls.driver;
          this.signatureProdUrl = signatureUrls.prod;
          this.signatureUatUrl = signatureUrls.uat;
          this.dataSource.customerSignatureImage = this.signatureAdminUrl || this.signatureDriverUrl || this.signatureProdUrl || this.signatureUatUrl;
        }
        this.dataSource.tollParkingsImages = this.normalizeAttachmentImages(
          this.dataSource?.tollParkingsImages,
          'tollParkingImage'
        );
        this.dataSource.interStateTaxImages = this.normalizeAttachmentImages(
          this.dataSource?.interStateTaxImages,
          'interStateTaxImage'
        );
        this.applyDropAddressFromReservation();
        console.log("dataSource",this.dataSource);
        if (this.dataSource?.showDistanceOnDutySlipPdf === true) {
          this.totalKms = this.dataSource?.totalRunningKM > 0
            ? this.dataSource.totalRunningKM
            : this.dataSource?.runningDetailsModels?.reduce((sum: number, item: any) => sum + Number(item.distance || 0), 0);
        } else {
          this.totalKms = this.dataSource?.totalRunningKM > 0 ? this.dataSource.totalRunningKM : 0;
        }
        setTimeout(() => this.notifyEmbedParentHeight(), 0);
        //this.getTime();
      },
      (error: HttpErrorResponse) => { this.dataSource = null});
    }

    useProdSignature(): void {
      const next = this._generalService.nextSignatureUrl(this.dataSource?.customerSignatureImage, {
        admin: this.signatureAdminUrl,
        driver: this.signatureDriverUrl,
        prod: this.signatureProdUrl,
        uat: this.signatureUatUrl
      });
      if (next && this.dataSource) {
        this.dataSource.customerSignatureImage = next;
      }
    }

    getDropAddress(): string {
      return this.firstNonEmptyAddress(
        this.dataSource?.dropOffAddress,
        this.dataSource?.DropOffAddress,
        this.dataSource?.dropOffAddressDetails,
        this.dataSource?.DropOffAddressDetails,
        this.reservationInfo?.[0]?.drop?.dropOffAddress,
        this.reservationInfo?.[0]?.drop?.DropOffAddress,
        this.reservationInfo?.[0]?.drop?.dropOffAddressDetails,
        this.reservationInfo?.[0]?.drop?.DropOffAddressDetails,
        this.reservationInfo?.[0]?.dropOffAddress,
        this.reservationInfo?.[0]?.DropOffAddress
      );
    }

    private applyDropAddressFromReservation(): void {
      if (!this.dataSource) {
        return;
      }
      const dropAddress = this.getDropAddress();
      this.dataSource.dropOffAddress = dropAddress;
    }

    private normalizeDutySlipPrintFlags(data: any): void {
      if (!data) {
        return;
      }
      const showOtp =
        data.showOTPOnDutySlip ?? data.ShowOTPOnDutySlip;
      data.showOTPOnDutySlip =
        showOtp === true || showOtp === 'true' || showOtp === 1 || showOtp === '1';

      data.startTripOTP = data.startTripOTP ?? data.StartTripOTP;
      data.endTripOTP = data.endTripOTP ?? data.EndTripOTP;
      data.startTripOTPGeneratedAt =
        data.startTripOTPGeneratedAt ?? data.StartTripOTPGeneratedAt;
      data.endTripOTPGeneratedAt =
        data.endTripOTPGeneratedAt ?? data.EndTripOTPGeneratedAt;
    }

    formatOtpGeneratedAt(value: unknown): string {
      if (value == null || value === '') {
        return '';
      }
      const parsed = moment(value);
      return parsed.isValid() ? parsed.format('HH:mm') : '';
    }

    formatOtpDisplayTime(
      generatedAt: unknown,
      otp: unknown,
      datePart: unknown,
      timePart: unknown
    ): string {
      const fromApi = this.formatOtpGeneratedAt(generatedAt);
      if (fromApi) {
        return fromApi;
      }
      const otpText = (otp ?? '').toString().trim();
      if (!otpText) {
        return '';
      }
      const dateMoment = moment(datePart);
      const timeMoment = moment(timePart);
      if (!dateMoment.isValid() && !timeMoment.isValid()) {
        return '';
      }
      const combined = dateMoment.isValid() ? dateMoment.clone() : moment().startOf('day');
      if (timeMoment.isValid()) {
        combined.hour(timeMoment.hour()).minute(timeMoment.minute()).second(0);
      }
      return combined.isValid() ? combined.format('HH:mm') : '';
    }

    private firstNonEmptyAddress(...values: any[]): string {
      for (const value of values) {
        const text = (value ?? '').toString().trim();
        if (text) {
          return text;
        }
      }
      return '';
    }

    notifyEmbedParentHeight(): void {
      if (!this.isEmbeddedInIframe) return;
      window.parent.postMessage(
        { type: 'dutySlipIframeResize' },
        window.location.origin
      );
    }

    onEmbedImageLoad(): void {
      this.notifyEmbedParentHeight();
    }

    onAttachmentImageError(event: Event): void {
      const img = event.target as HTMLImageElement;
      img.style.display = 'none';
      const label = img.previousElementSibling as HTMLElement | null;
      if (label?.classList.contains('auto-style3')) {
        label.style.display = 'none';
      }
      this.dataSource.tollParkingsImages = (this.dataSource?.tollParkingsImages ?? [])
        .filter((item) => this._generalService.isPrintableReceiptImage(item?.tollParkingImage));
      this.dataSource.interStateTaxImages = (this.dataSource?.interStateTaxImages ?? [])
        .filter((item) => this._generalService.isPrintableReceiptImage(item?.interStateTaxImage));
      this.notifyEmbedParentHeight();
    }

    hasTollParkingAttachments(): boolean {
      const total = Number(this.dataSource?.totalTollParkingAmount ?? 0);
      return total > 0 && (this.dataSource?.tollParkingsImages?.length ?? 0) > 0;
    }

    hasInterStateTaxAttachments(): boolean {
      const total = Number(this.dataSource?.totalInterStateAmount ?? 0);
      return total > 0 && (this.dataSource?.interStateTaxImages?.length ?? 0) > 0;
    }

    private normalizeAttachmentImages(items: any[] | null | undefined, imageKey: string): any[] {
      return (items ?? [])
        .map((item) => {
          const resolved = this._generalService.resolveStaticImageUrl(item?.[imageKey]);
          return { ...item, [imageKey]: resolved };
        })
        .filter((item) => this._generalService.isPrintableReceiptImage(item?.[imageKey]));
    }

    private isValidAttachmentImage(url: string | null | undefined): boolean {
      return this._generalService.isPrintableReceiptImage(url);
    }
  
    getTime() 
    {
      // ------------LocationOutDateTime--------------
      var locOutTimeConversion = moment(this.dataSource.locationOutTime).format('HH:mm');
      var locOutDateConversion = moment(this.dataSource.locationOutDate).format('yyyy-MM-DD');
      var locationOutDateTime = locOutDateConversion + ' ' + locOutTimeConversion;
    
      // ------------PickupDateTime--------------
      var pickUpTimeConversion = moment(this.dataSource.pickUpTime).format('HH:mm');
      var pickUpDateConversion = moment(this.dataSource.pickUpDate).format('yyyy-MM-DD');
      var pickUpDateTime = pickUpDateConversion + ' ' + pickUpTimeConversion;
    
      // ------------DropoffDateTime--------------
      var dropOffTimeConversion = moment(this.dataSource.dropOffTime).format('HH:mm');
      var dropOffDateConversion = moment(this.dataSource.dropOffDate).format('yyyy-MM-DD');
      var dropOffDateTime = dropOffDateConversion + ' ' + dropOffTimeConversion;
    
      // ------------LocationInDateTime--------------
      var locInTimeConversion = moment(this.dataSource.locationInTime).format('HH:mm');
      var locInDateConversion = moment(this.dataSource.locationInDate).format('yyyy-MM-DD');
      var locInDateTime = locInDateConversion + ' ' + locInTimeConversion;
    
      // Calculate differences
      var diff3 = new Date(pickUpDateTime).getTime() - new Date(locationOutDateTime).getTime();
      var diff2 = new Date(dropOffDateTime).getTime() - new Date(pickUpDateTime).getTime();
      var diff1 = new Date(locInDateTime).getTime() - new Date(dropOffDateTime).getTime();
      
      var totalMilliseconds = diff1 + diff2 + diff3;
    
      // Convert to total minutes
      var totalMinutes = totalMilliseconds / (1000 * 60);
      this.totalDays = Math.ceil(totalMilliseconds/(1000 * 60 * 60 * 24));
    
      // Extract hours and minutes
      var hours = Math.floor(totalMinutes / 60);
      var minutes = Math.floor(totalMinutes % 60);
    
      // Combine hours and minutes in desired format
      this.datetime = hours + "." + minutes;
    }

    printWithSelectPdf()
    {
      const element = this.printableArea?.nativeElement as HTMLElement;
      const fileName = `DutySlip_${this.DutySlipID || 'print'}`;
      this.pdfPrintService.printElementAsPdf(element, fileName);
    }

  }
  
  


