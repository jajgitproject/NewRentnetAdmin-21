import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ChangeDetectorRef, Component, Inject, NgZone, OnInit } from '@angular/core';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { MailSupplierService } from '../../mailSupplier.service';
import { FormControl, Validators, FormGroup, FormBuilder} from '@angular/forms';
import { MailToSupplier } from '../../mailSupplier.model';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { GeneralService } from '../../../general/general.service';
import { HttpErrorResponse } from '@angular/common/http';
import { MatSnackBar } from '@angular/material/snack-bar';
import { EmailInfoService } from 'src/app/EmailInfo/EmailInfo.service';
import { EmailInfoModel } from 'src/app/EmailInfo/EmailInfo.model';
import { SupplierEmailService } from 'src/app/supplierEmail/supplier-email.service';
import { buildSupplierEmailSendHtml } from 'src/app/supplierEmail/supplier-email-html.builder';
import { PassToSupplierService } from 'src/app/passToSupplier/passToSupplier.service';
import {
  filterSuppliersByDisplay,
  formatSupplierDisplay,
  supplierMatchesDisplay,
} from 'src/app/supplier/supplier-display.util';

@Component({
  standalone: false,
  selector: 'app-form-dialog',
  templateUrl: './form-dialog.component.html',
  styleUrls: ['./form-dialog.component.sass'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})

export class MTSFormDialogComponent implements OnInit
{
  showError: string;
  reservationID: string;
  dialogTitle: string;
  advanceTableForm: FormGroup;
  advanceTable: MailToSupplier;
  saveDisabled:boolean=true;
  dataSource: MailToSupplier | null;
  emailList: EmailInfoModel[] = [];
  customerSpecificFieldColumns: string[] = [];
  loggedInUserName = '';
  isSendingMail = false;
  reservationIds: number[] = [];
  supplierId = 0;
  supplierName = '';
  lockSupplier = false;
  mode = 'DirectMail';
  autoTagPassToSupplier = true;
  mandatoryCc: string[] = [];
  previewVisible = false;
  attachments: { reservationId: number; fileName: string }[] = [];
  overwriteWarnings: any[] = [];
  mailPreviewRows: any[] = [];
  mailSubject = '';
  supplierList: any[] = [];
  formatSupplierDisplay = formatSupplierDisplay;
  confirmSupplierOverwrite = false;
  /** Supplier details from active Pass to Supplier (read-only in mail dialog). */
  ptsSupplier: any = null;
  usePassToSupplierMapping = false;
  supplierPickerEnabled = false;
  ptsLoading = false;
  tripSheetDownloadingId: number | null = null;

  constructor(
  public dialogRef: MatDialogRef<MTSFormDialogComponent>, 
  @Inject(MAT_DIALOG_DATA) public data: any,
  public advanceTableService: MailSupplierService,
    private fb: FormBuilder,
    private snackBar: MatSnackBar,
    public emailInfoService: EmailInfoService,
    public supplierEmailService: SupplierEmailService,
    public passToSupplierService: PassToSupplierService,
    private cdr: ChangeDetectorRef,
    private ngZone: NgZone,
    private sanitizer: DomSanitizer,
  public _generalService:GeneralService)
  {
        // Set the defaults
        this.reservationID = data.reservationID;
        this.reservationIds = Array.isArray(data.reservationIds) && data.reservationIds.length
          ? data.reservationIds.map((id: any) => Number(id)).filter((id: number) => id > 0)
          : [Number(data.reservationID)].filter((id) => id > 0);
        this.supplierId = Number(data.supplierId || 0);
        this.supplierName = data.supplierName || '';
        this.lockSupplier = !!data.lockSupplier;
        this.mode = data.mode || 'DirectMail';
        this.autoTagPassToSupplier = data.autoTagPassToSupplier !== false;
        if (data.usePassToSupplierMapping === true) {
          this.usePassToSupplierMapping = true;
        } else if (data.usePassToSupplierMapping === false) {
          this.usePassToSupplierMapping = false;
        } else {
          this.usePassToSupplierMapping = this.reservationIds.length === 1;
        }
        this.supplierPickerEnabled =
          !data.lockSupplier &&
          (this.reservationIds.length > 1 || data.allowSupplierPicker === true);
        if (data.lockSupplier) {
          this.lockSupplier = true;
        }
        this.dialogTitle = this.reservationIds.length > 1 ? 'Bulk Mail To Supplier' : 'Mail To Supplier';
        this.advanceTableForm = this.createContactForm();
        if (data.supplierName) {
          this.supplierName = data.supplierName;
        }
        if (data.ptsSupplier) {
          this.applyPtsSupplier(data.ptsSupplier);
        }
        if (data.supplierEmail) {
          this.advanceTableForm.patchValue({ supplierEmail: data.supplierEmail });
        }
  }
  
  ngOnInit(): void {
    this.loggedInUserName = this.getLoggedInUserDisplayName();
    this.advanceTableForm.patchValue({
      userID: this._generalService.getUserID()
    });

    if (this.usePassToSupplierMapping && !this.ptsSupplier) {
      this.loadPassToSupplierForMail(() => this.afterSupplierContextReady());
      return;
    }

    this.afterSupplierContextReady();
  }

  private afterSupplierContextReady(): void {
    if (this.supplierPickerEnabled && !this.lockSupplier) {
      this.loadSupplierList();
    }
    this.loadCcPreview();
    this.loadMailPreview();
    if (this.reservationIds.length === 1) {
      this.loadData();
    }
  }

  private loadPassToSupplierForMail(onReady?: () => void): void {
    if (!this.reservationIds.length) {
      onReady?.();
      return;
    }
    const reservationId = this.reservationIds[0];
    this.ptsLoading = true;
    this.passToSupplierService.getData(reservationId).subscribe(
      (pts) => {
        this.ptsLoading = false;
        if (this.resolvePtsSupplierId(pts)) {
          this.applyPtsSupplier(pts);
        } else if (this.usePassToSupplierMapping) {
          this.showNotification(
            'snackbar-danger',
            'No Pass to Supplier mapping found for this booking. Use Pass to Supplier first.',
            'bottom',
            'center'
          );
        }
        onReady?.();
        this.cdr.detectChanges();
      },
      () => {
        this.ptsLoading = false;
        onReady?.();
        this.cdr.detectChanges();
      }
    );
  }

  private resolvePtsSupplierId(pts: any): number {
    if (!pts) {
      return 0;
    }
    const raw = pts.supplierID ?? pts.supplierId ?? pts.SupplierID ?? 0;
    const id = Number(raw);
    return Number.isFinite(id) && id > 0 ? id : 0;
  }

  private applyPtsSupplier(pts: any): void {
    if (!pts) {
      return;
    }
    this.ptsSupplier = pts;
    this.lockSupplier = true;
    this.supplierPickerEnabled = false;
    this.supplierId = this.resolvePtsSupplierId(pts) || this.supplierId || 0;
    this.supplierName =
      this.safeString(pts.supplierName) ||
      this.supplierName ||
      '';
    const email = this.safeString(pts.supplierEmail);
    if (this.advanceTableForm) {
      this.advanceTableForm.patchValue({
        supplierEmail: email || this.advanceTableForm.get('supplierEmail')?.value || '',
        supplierReservationNumber:
          this.safeString(pts.supplierReservationNumber) ||
          this.advanceTableForm.get('supplierReservationNumber')?.value ||
          '',
        supplierConcernedPerson:
          this.safeString(pts.supplierConcernedPerson) ||
          this.advanceTableForm.get('supplierConcernedPerson')?.value ||
          '',
        supplierConcernedPersonMobile:
          this.safeString(pts.supplierConcernedPersonMobile) ||
          this.advanceTableForm.get('supplierConcernedPersonMobile')?.value ||
          '',
      });
    }
    if (this.mode === 'DirectMail') {
      this.mode = 'MappedPassToSupplier';
      this.autoTagPassToSupplier = false;
    }
  }

  private loadSupplierList(): void {
    if (this.lockSupplier || !this.supplierPickerEnabled) {
      return;
    }
    this.passToSupplierService.getSupplier().subscribe((data) => {
      this.supplierList = data || [];
    });
  }

  private loadCcPreview(): void {
    if (!this.reservationIds.length) {
      return;
    }
    this.supplierEmailService.getCcPreview(this.reservationIds).subscribe((data) => {
      this.mandatoryCc =
        data?.mandatoryCc ||
        data?.MandatoryCc ||
        data?.ccPreview?.mandatoryCc ||
        data?.ccPreview?.MandatoryCc ||
        [];
      this.cdr.detectChanges();
    });
  }

  private loadMailPreview(): void {
    if (!this.reservationIds.length) {
      return;
    }
    this.supplierEmailService.getMailPreview(this.reservationIds, this.supplierId).subscribe((data) => {
      const previewCc =
        data?.ccPreview?.mandatoryCc ||
        data?.ccPreview?.MandatoryCc ||
        [];
      if (previewCc.length) {
        this.mandatoryCc = previewCc;
      }
      this.mailPreviewRows = data?.rows || [];
      this.attachments = data?.attachments || [];
      this.overwriteWarnings = data?.overwriteWarnings || [];
      this.mailSubject = this.safeString(data?.subject ?? data?.Subject);
      if (!this.advanceTableForm.get('supplierEmail')?.value && data?.suggestedToEmail) {
        this.advanceTableForm.patchValue({ supplierEmail: data.suggestedToEmail });
      }
      if (!this.supplierId && data?.supplierId) {
        this.supplierId = data.supplierId;
      }
      if (!this.supplierName && data?.supplierName) {
        this.supplierName = data.supplierName;
      }
      this.cdr.detectChanges();
    });
  }

  onSupplierPicked(displayValue: string): void {
    const selected = (this.supplierList || []).find((s) => supplierMatchesDisplay(s, displayValue));
    if (!selected) {
      return;
    }
    this.supplierId = selected.supplierID;
    this.supplierName = formatSupplierDisplay(selected);
    if (!this.advanceTableForm.get('supplierEmail')?.value && selected.email) {
      this.advanceTableForm.patchValue({ supplierEmail: selected.email });
    }
    this.loadMailPreview();
  }

  // public mailToSupplierLoadData() {
  //   this.advanceTableService.getmailToSupplier(this.reservationID).subscribe(
  //     data => {
  //         this.dataSource = data;
  //         this.advanceTableForm.patchValue({supplierEmail : this.dataSource.supplierEmail});
  //     },
  //     (error: HttpErrorResponse) => {
  //       this.dataSource = null;
  //     }
  //   );
  // }
  createContactForm(): FormGroup 
  {
    return this.fb.group(
    {
      reservationID : [this.reservationID],
      userID : [''],
      supplierEmail : [''],
      cc : [''],
      supplierReservationNumber: [''],
      supplierConcernedPerson: [''],
      supplierConcernedPersonMobile: [''],
    });
  }

  public noWhitespaceValidator(control: FormControl) {
    const isWhitespace = (control.value || '').trim().length === 0;
    const isValid = !isWhitespace;
    return isValid ? null : { 'whitespace': true };
}

  submit() 
  {
  }
  onNoClick(): void 
  {
      this.dialogRef.close();
  }

 public Post(forceOverwrite = false): void {
  if (this.isSendingMail) {
    return;
  }

  if (!this.supplierId) {
    this.showNotification('snackbar-danger', 'Please select a supplier.', 'bottom', 'center');
    return;
  }

  this.isSendingMail = true;
  const mailBody = buildSupplierEmailSendHtml(this.mailPreviewRows || []);
  const formValue = this.advanceTableForm.getRawValue();

  const payload = {
    reservationIds: this.reservationIds,
    supplierId: this.supplierId,
    supplierEmail: formValue.supplierEmail,
    additionalCc: formValue.cc,
    emailContent: mailBody,
    confirmSupplierOverwrite: forceOverwrite || this.confirmSupplierOverwrite,
    mode: this.mode,
    userId: this._generalService.getUserID(),
    autoTagPassToSupplier: this.autoTagPassToSupplier,
  };

  this.supplierEmailService.send(payload).subscribe(
    (response: any) => {
      // #region agent log
      fetch('http://127.0.0.1:7852/ingest/dbf34840-2f93-4634-b45f-48fc8bc9dc3a', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '1eca85' },
        body: JSON.stringify({
          sessionId: '1eca85',
          hypothesisId: 'H2',
          location: 'form-dialog.component.ts:Post',
          message: 'send response',
          data: {
            success: response?.success ?? response?.Success,
            message: response?.message ?? response?.Message,
            reservationIds: payload.reservationIds,
            auditDatabaseCatalog: response?.auditDatabaseCatalog ?? response?.AuditDatabaseCatalog,
            auditDataSource: response?.auditDataSource ?? response?.AuditDataSource,
            results: response?.results ?? response?.Results,
          },
          timestamp: Date.now(),
        }),
      }).catch(() => {});
      // #endregion
      this.isSendingMail = false;
      const ok = response?.success !== false && response?.Success !== false;
      let msg =
        (typeof response === 'object' && (response?.message || response?.Message)) ||
        'Mail Sent Successfully...!!!';
      const catalog =
        (typeof response === 'object' &&
          (response?.auditDatabaseCatalog || response?.AuditDatabaseCatalog)) ||
        '';
      const results = (typeof response === 'object' && (response?.results || response?.Results)) || [];
      const logIds = Array.isArray(results)
        ? results
            .map((r: any) => r.communicationLogId ?? r.CommunicationLogId)
            .filter((id: any) => id != null)
            .join(', ')
        : '';
      if (catalog && logIds) {
        msg = `${msg} Log ID ${logIds} on ${catalog}.`;
      }
      if (!ok) {
        this.showNotification('snackbar-danger', String(msg), 'bottom', 'center');
        return;
      }
      this.dialogRef.close(true);
      this.showNotification('snackbar-success', String(msg), 'bottom', 'center');
    },
    (error: any) => {
      const apiMessage = this.extractSendMailErrorMessage(error);

      if (
        !forceOverwrite &&
        (error?.status === 409 ||
          apiMessage.toLowerCase().includes('overwrite confirmation'))
      ) {
        const body = error?.error;
        const msg =
          body?.results?.map((r: any) => r.reservationId).join(', ') || '';
        const proceed = window.confirm(
          `Existing supplier mapping will change for booking(s): ${msg || 'selected'}. Continue?`
        );
        if (proceed) {
          this.isSendingMail = false;
          this.confirmSupplierOverwrite = true;
          this.Post(true);
          return;
        }
      }

      this.isSendingMail = false;
      this.showNotification(
        'snackbar-danger',
        apiMessage || 'Operation Failed.....!!!',
        'bottom',
        'center'
      );
    }
  );
}

 togglePreview(): void {
  this.previewVisible = !this.previewVisible;
}

  getPreviewSafeHtml(): SafeHtml {
    const tableHtml = this.buildMailTableHtml();
    const bodyHtml = this.buildSupplierEmailHtml(tableHtml, true);
    const headerHtml = this.buildPreviewHeaderHtml();
    return this.sanitizer.bypassSecurityTrustHtml(`${headerHtml}${bodyHtml}`);
  }

  private buildPreviewHeaderHtml(): string {
    const toEmail = this.escapeHtml(this.advanceTableForm.get('supplierEmail')?.value || '');
    const additionalCc = this.safeString(this.advanceTableForm.get('cc')?.value);
    const ccList = [...(this.mandatoryCc || [])];
    if (additionalCc) {
      additionalCc.split(/[,;\n]/).forEach((part) => {
        const email = part.trim();
        if (email) {
          ccList.push(email);
        }
      });
    }
    const ccDisplay = this.escapeHtml([...new Set(ccList)].join('; '));
    const subject = this.escapeHtml(this.mailSubject || this.buildFallbackMailSubject());
    return `<div class="preview-meta">
      <p><b>From:</b> ECO Mobility</p>
      <p><b>To:</b> ${toEmail || '—'}</p>
      <p><b>CC:</b> ${ccDisplay || '—'}</p>
      <p><b>Subject:</b> ${subject || '—'}</p>
      <hr />
    </div>`;
  }

  private buildFallbackMailSubject(): string {
    const first = this.getMailTableRows()[0];
    if (!first) {
      return 'Booking Details';
    }
    if (this.reservationIds.length > 1) {
      return `${this.reservationIds.length} Bookings for Local Dated ${first.pickupDate}, at ${first.city}`;
    }
    return `${first.guestName} Booking for Local Dated ${first.pickupDate}, at ${first.city}`;
  }

  private buildMailTableHtml(): string {
    const rows = this.getMailTableRows();
    const body = rows
      .map((row) => {
        return `<tr>
          <td>${this.escapeHtml(row.reservationId)}</td>
          <td>${this.escapeHtml(row.guestName)}</td>
          <td>${this.escapeHtml(row.guestMobile)}</td>
          <td>${this.escapeHtml(row.pickupDate)}</td>
          <td>${this.escapeHtml(row.releasingDate)}</td>
          <td>${this.escapeHtml(row.reportTime)}</td>
          <td>${this.escapeHtml(row.city)}</td>
          <td>${this.escapeHtml(row.carBooked)}</td>
          <td>${this.escapeHtml(row.package)}</td>
          <td>${this.escapeHtml(row.pickupAddress)}</td>
          <td>${this.escapeHtml(row.dropAddress)}</td>
          <td>${this.escapeHtml(row.refNo)}</td>
          <td>${this.escapeHtml(row.requestNo)}</td>
        </tr>`;
      })
      .join('');

    return `<table class="mail-table">
      <thead>
        <tr>
          <th>Reservation No.</th>
          <th>Guest Name</th>
          <th>Guest Mobile</th>
          <th>Pickup Date</th>
          <th>Releasing Date</th>
          <th>Report Time</th>
          <th>City</th>
          <th>Car Booked</th>
          <th>Package</th>
          <th>Pickup Address</th>
          <th>Drop Address</th>
          <th>Ref No</th>
          <th>Request No</th>
        </tr>
      </thead>
      <tbody>${body}</tbody>
    </table>`;
  }

  private getMailTableRows(): Array<{
    reservationId: string;
    guestName: string;
    guestMobile: string;
    pickupDate: string;
    releasingDate: string;
    reportTime: string;
    city: string;
    carBooked: string;
    package: string;
    pickupAddress: string;
    dropAddress: string;
    refNo: string;
    requestNo: string;
  }> {
    if (this.mailPreviewRows?.length) {
      return this.mailPreviewRows.map((row: any) => ({
        reservationId: String(row.reservationId ?? row.ReservationId ?? 'N/A'),
        guestName: this.safeString(row.guestName ?? row.GuestName) || 'N/A',
        guestMobile: this.safeString(row.guestMobile ?? row.GuestMobile) || 'N/A',
        pickupDate: this.safeString(row.pickupDate ?? row.PickupDate) || 'N/A',
        releasingDate: this.safeString(row.releasingDate ?? row.ReleasingDate) || 'N/A',
        reportTime: this.formatReportTimeDisplay(row.reportTime ?? row.ReportTime),
        city: this.safeString(row.city ?? row.City) || 'N/A',
        carBooked: this.safeString(row.carBooked ?? row.CarBooked) || 'N/A',
        package: this.safeString(row.package ?? row.Package) || 'N/A',
        pickupAddress: this.safeString(row.pickupAddress ?? row.PickupAddress) || 'N/A',
        dropAddress: this.safeString(row.dropAddress ?? row.DropAddress) || 'N/A',
        refNo: this.safeString(row.refNo ?? row.RefNo) || 'N/A',
        requestNo: this.safeString(row.requestNo ?? row.RequestNo) || 'N/A',
      }));
    }

    const ptsRef =
      this.safeString(this.advanceTableForm?.get('supplierReservationNumber')?.value) ||
      this.safeString(this.ptsSupplier?.supplierReservationNumber);
    return (this.emailList || []).map((info: any) => ({
      reservationId: String(info?.reservationID ?? 'N/A'),
      guestName: this.safeString(info?.passenger?.customerPersonName) || 'N/A',
      guestMobile: this.safeString(info?.passenger?.primaryMobile) || 'N/A',
      pickupDate: info?.pickup?.pickupDate
        ? this.formatMailDate(info.pickup.pickupDate)
        : 'N/A',
      releasingDate: info?.drop?.dropOffDate
        ? this.formatMailDate(info.drop.dropOffDate)
        : 'N/A',
      reportTime: this.formatMailTime(info?.reportTime ?? info?.pickup?.pickupTime),
      city: this.safeString(info?.city) || 'N/A',
      carBooked: this.safeString(info?.vehicle?.vehicle) || 'N/A',
      package: this.safeString(info?.package?.package) || 'N/A',
      pickupAddress: this.getPickupAddressDisplay(info),
      dropAddress: this.getDropAddressDisplay(info),
      refNo: ptsRef || 'N/A',
      requestNo: 'N/A',
    }));
  }

  private formatReportTimeDisplay(value: string): string {
    const text = this.safeString(value);
    if (!text || text === 'N/A') {
      return 'N/A';
    }
    const match = text.match(/^(\d{1,2}):(\d{2})/);
    if (match) {
      return `${match[1].padStart(2, '0')}:${match[2]}`;
    }
    return text;
  }

  private formatMailDate(value: string | Date): string {
    if (!value) {
      return 'N/A';
    }
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) {
      return 'N/A';
    }
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    const day = String(date.getDate()).padStart(2, '0');
    const month = months[date.getMonth()] ?? 'Jan';
    const year = String(date.getFullYear()).slice(-2);
    return `${day}-${month}-${year}`;
  }

  private formatMailTime(value: string | Date): string {
    if (!value) {
      return 'N/A';
    }
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) {
      return 'N/A';
    }
    return date.toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    });
  }

  private escapeHtml(value: string | number | null | undefined): string {
    return String(value ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  private buildSupplierEmailHtml(tableHtml: string, previewFragment: boolean): string {
    const styles = this.getSupplierEmailTemplateStyles();
    const bodyContent = `
  <div class="mail-wrap">
    <p>Namaste, Dear Service Partner,</p>
    <p>Greetings from ECO Mobility!</p>
    <p>Kindly arrange the vehicle as per the below reservation details and confirm your acceptance by return email.</p>
    ${tableHtml}
    <p>Thank you for your continued support and partnership.</p>
    <p>Thanks &amp; Regards,<br />ECO Mobility</p>
  </div>`;

    if (previewFragment) {
      return `${styles}${bodyContent}`;
    }

    return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Email To Supplier</title>
  ${styles}
</head>
<body>
${bodyContent}
</body>
</html>`;
  }

  /** Matches RententAPI/templates/SendEmailToSupplier.html and supplier email prototype. */
  private getSupplierEmailTemplateStyles(): string {
    return `<style>
    body {
      margin: 0;
      padding: 16px;
      font-family: Arial, Helvetica, sans-serif;
      color: #111;
      background: #ffffff;
      line-height: 1.45;
      font-size: 14px;
    }
    .mail-wrap {
      max-width: 1100px;
      margin: 0 auto;
    }
    .preview-meta p {
      margin: 8px 0;
    }
    .preview-meta hr {
      border: 0;
      border-top: 1px solid #ccc;
      margin: 16px 0;
    }
    .mail-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: 12px;
      margin: 16px 0;
    }
    .mail-table th,
    .mail-table td {
      border: 1px solid #ddd;
      padding: 8px 6px;
      text-align: left;
      vertical-align: top;
      word-break: break-word;
    }
    .mail-table th {
      background: #eeeeee;
      font-weight: 700;
    }
  </style>`;
  }

  showNotification(colorName, text, placementFrom, placementAlign) {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName
    });
  }

  public loadData() 
  {
    this.emailInfoService.getDataByID(Number(this.reservationID)).subscribe(
    data =>   
    {
      let list: any = data;
      if (list && !Array.isArray(list)) {
        if (Array.isArray(list.data)) list = list.data;
        else if (Array.isArray(list.reservationDetails)) list = list.reservationDetails;
        else if (Array.isArray(list.emailList)) list = list.emailList;
        else if (list.reservationID !== undefined) list = [list];
        else list = [];
      }
      // Defer the state mutation to the next microtask so bindings that
      // already read 'N/A' during the in-flight change-detection pass do
      // not collide with the new value (NG0100).
      this.ngZone.run(() => {
        setTimeout(() => {
          this.emailList = this.applyCustomerSpecificFieldColumns(
            this.normalizeEmailInfoList(list || [])
          );
          this.cdr.detectChanges();
        }, 0);
      });
    },
    (error: HttpErrorResponse) => 
    { 
      console.error('[EmailInfo] Failed to load email details:', error);
      this.emailList = [];
      this.customerSpecificFieldColumns = [];
      this.cdr.detectChanges();
    });
  }

  private applyCustomerSpecificFieldColumns(list: EmailInfoModel[]): EmailInfoModel[] {
    const rows = Array.isArray(list) ? list : [];
    const fieldNames = new Set<string>();

    rows.forEach((row: any) => {
      const items = this.resolveCustomerSpecificFields(row);
      const fieldMap: Record<string, string> = {};

      items.forEach((item) => {
        if (item.fieldName) {
          fieldNames.add(item.fieldName);
          fieldMap[item.fieldName] = item.fieldValue ?? '';
        }
      });

      row.customerSpecificFieldMap = fieldMap;
      row.customerSpecificFieldList = items;
    });

    this.customerSpecificFieldColumns = Array.from(fieldNames).sort((a, b) =>
      a.localeCompare(b)
    );

    return rows;
  }

  private resolveCustomerSpecificFields(
    row: any
  ): { fieldName: string; fieldValue: string }[] {
    const fromList = row?.customerSpecificFieldList ?? row?.CustomerSpecificFieldList;
    if (Array.isArray(fromList) && fromList.length) {
      return fromList
        .map((item) => ({
          fieldName: (item?.FieldName ?? item?.fieldName ?? '').trim(),
          fieldValue: (item?.FieldValue ?? item?.fieldValue ?? '').trim()
        }))
        .filter((item) => item.fieldName || item.fieldValue);
    }

    const trimmed = (
      row?.customerSpecificFields ?? row?.CustomerSpecificFields ?? ''
    ).trim();
    if (!trimmed) {
      return [];
    }

    try {
      const parsed = JSON.parse(
        trimmed.startsWith('[') ? trimmed : `[${trimmed}]`
      );
      const list = Array.isArray(parsed) ? parsed : [parsed];
      return list
        .map((item) => ({
          fieldName: (item?.FieldName ?? item?.fieldName ?? '').trim(),
          fieldValue: (item?.FieldValue ?? item?.fieldValue ?? '').trim()
        }))
        .filter((item) => item.fieldName || item.fieldValue);
    } catch {
      return [];
    }
  }

  getCustomerSpecificFieldValue(info: any, fieldName: string): string {
    const fromMap = info?.customerSpecificFieldMap?.[fieldName];
    const text = fromMap !== undefined && fromMap !== null ? String(fromMap).trim() : '';
    if (text && text !== '--Select--') {
      return text;
    }
    return 'N/A';
  }

  trackCustomerSpecificFieldColumn(_index: number, fieldName: string): string {
    return fieldName;
  }

  private normalizeEmailInfoList(list: EmailInfoModel[]): EmailInfoModel[] {
    return (list || []).map((item) => ({
      ...item,
      city: this.safeString(item?.city) || 'N/A',
      pickup: {
        ...item?.pickup,
        pickupAddressDetails: this.safeString(item?.pickup?.pickupAddressDetails),
        pickupAddress: this.safeString(item?.pickup?.pickupAddress) || 'N/A'
      },
      drop: {
        ...item?.drop,
        dropOffAddressDetails: this.safeString(item?.drop?.dropOffAddressDetails),
        dropOffAddress: this.safeString(item?.drop?.dropOffAddress) || 'N/A'
      },
      passenger: {
        ...item?.passenger,
        customerPersonName: this.safeString(item?.passenger?.customerPersonName) || 'N/A',
        primaryMobile: this.safeString(item?.passenger?.primaryMobile) || 'N/A'
      },
      vehicle: {
        ...item?.vehicle,
        vehicle: this.safeString(item?.vehicle?.vehicle) || 'N/A'
      },
      package: {
        ...item?.package,
        package: this.safeString(item?.package?.package) || 'N/A'
      }
    }));
  }

  private safeString(value: string | null | undefined): string {
    return (value || '').trim();
  }

  private extractSendMailErrorMessage(error: any): string {
    if (typeof error === 'string' && error.trim()) {
      return error.trim();
    }
    const body = error?.error;
    if (typeof body === 'string' && body.trim()) {
      return body.trim();
    }
    if (body && typeof body === 'object') {
      const msg = body.message ?? body.Message;
      if (typeof msg === 'string' && msg.trim()) {
        return msg.trim();
      }
    }
    if (typeof error?.message === 'string' && error.message.trim()) {
      return error.message.trim();
    }
    return '';
  }

  getPickupAddressDisplay(info: EmailInfoModel): string {
    const details = this.safeString(info?.pickup?.pickupAddressDetails);
    const address = this.safeString(info?.pickup?.pickupAddress);
    return this.joinAddressParts(details, address);
  }

  getDropAddressDisplay(info: EmailInfoModel): string {
    const details = this.safeString(info?.drop?.dropOffAddressDetails);
    const address = this.safeString(info?.drop?.dropOffAddress);
    return this.joinAddressParts(details, address);
  }

  private joinAddressParts(firstPart: string, secondPart: string): string {
    const merged = [firstPart, secondPart]
      .filter((value) => !!value && value.toUpperCase() !== 'N/A')
      .join(' ')
      .trim();
    return merged || 'N/A';
  }

  downloadTripSheet(file: { reservationId: number; fileName: string }): void {
    const reservationId = Number(file?.reservationId);
    if (!reservationId) {
      return;
    }
    const fileName = file.fileName?.trim() || `TripSheet_${reservationId}.pdf`;
    this.tripSheetDownloadingId = reservationId;
    this.supplierEmailService.downloadTripSheet(reservationId).subscribe({
      next: async (blob: Blob) => {
        this.tripSheetDownloadingId = null;
        if (!blob?.size) {
          this.snackBar.open('Trip sheet download failed.', 'Close', { duration: 4000 });
          return;
        }
        const contentType = (blob.type || '').toLowerCase();
        if (contentType.includes('json') || contentType.includes('text')) {
          const text = await blob.text();
          try {
            const err = JSON.parse(text);
            const msg =
              err?.message ?? err?.Message ?? 'Trip sheet download failed.';
            this.snackBar.open(String(msg), 'Close', { duration: 5000 });
          } catch {
            this.snackBar.open('Trip sheet download failed.', 'Close', { duration: 4000 });
          }
          return;
        }
        this.triggerAttachmentDownload(blob, fileName);
      },
      error: (error: HttpErrorResponse) => {
        this.tripSheetDownloadingId = null;
        const msg = this.extractSendMailErrorMessage(error) || 'Trip sheet download failed.';
        this.snackBar.open(msg, 'Close', { duration: 5000 });
      },
    });
  }

  private triggerAttachmentDownload(blob: Blob, fileName: string): void {
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    link.click();
    window.URL.revokeObjectURL(url);
  }

  private getLoggedInUserDisplayName(): string {
    try {
      const rawCurrentUser = localStorage.getItem('currentUser');
      if (rawCurrentUser) {
        const parsed = JSON.parse(rawCurrentUser);
        const employee = parsed?.employee ?? parsed?.Employee;
        const firstName = this.safeString(employee?.FirstName ?? employee?.firstName);
        const lastName = this.safeString(employee?.LastName ?? employee?.lastName);
        const fullName = `${firstName} ${lastName}`.trim();
        if (fullName) {
          return fullName;
        }
      }
    } catch {
      // Fall back to existing helper/default when parsing currentUser fails.
    }

    return this.safeString(this._generalService.getUserName()) || '{User Name who login into the rentnet}';
  }
}


