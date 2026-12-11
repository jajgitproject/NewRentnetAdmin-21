// @ts-nocheck
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { ChangeDetectorRef, Component, Inject } from '@angular/core';
import { FormControl, Validators, FormGroup, FormBuilder, ValidatorFn, AbstractControl, ValidationErrors} from '@angular/forms';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { formatDate } from '@angular/common';
import { GeneralService } from '../../../general/general.service';
import { PassToSupplierModel, SupplierDropDownModel } from '../../passToSupplier.model';
import { PassToSupplierService } from '../../passToSupplier.service';
import { SupplierEmailService } from 'src/app/supplierEmail/supplier-email.service';
import { buildSupplierEmailSendHtml } from 'src/app/supplierEmail/supplier-email-html.builder';
import { of } from 'rxjs';
import { catchError, switchMap } from 'rxjs/operators';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpErrorResponse } from '@angular/common/http';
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

export class FormDialogComponent 
{
  showError: string;
  action: string;
  dialogTitle: string;
  advanceTableForm: FormGroup;
  advanceTable: PassToSupplierModel;
  saveDisabled:boolean=true;
  status: string = '';
  buttonDisabled: boolean = false;
  dataSource: PassToSupplierModel | null;
  public SupplierList?: SupplierDropDownModel[] = [];
  filteredSupplierOptions: Observable<SupplierDropDownModel[]>;
  supplierID: any;
  address: any;
  email: any;
  phone: any;
  reservationID: any;
  bulkReservationIds: number[] = [];
  bulkPtsByReservationId: Record<number, any> = {};
  isBulkMode = false;
  isBulkFromGrid = false;
  operationInProgress = false;
  operationStatusText = '';
  formatSupplierDisplay = formatSupplierDisplay;

  constructor(
  public dialogRef: MatDialogRef<FormDialogComponent>, 
  @Inject(MAT_DIALOG_DATA) public data: any,
  public passToSupplierService: PassToSupplierService,
  private supplierEmailService: SupplierEmailService,
  private fb: FormBuilder,
  private snackBar: MatSnackBar,
  private cdr: ChangeDetectorRef,
  public _generalService:GeneralService)
  {
    // Set the defaults
    this.action = data.action;
    this.reservationID=data.reservationID;
    this.bulkReservationIds = Array.isArray(data.reservationIds)
      ? data.reservationIds.map((id: any) => Number(id)).filter((id: number) => id > 0)
      : [];
    this.bulkPtsByReservationId = data.bulkPtsByReservationId || {};
    this.isBulkFromGrid = Array.isArray(data.reservationIds) && data.reservationIds.length > 0;
    this.isBulkMode = this.isBulkFromGrid && this.bulkReservationIds.length > 1;

    this.status = this.extractStatus(data);
    const normalizedStatus = (this.status || '').toLowerCase().trim();
  // Bulk from control panel grid does not pass lifecycle status; allow save for all selected bookings.
    this.buttonDisabled = !this.isBulkFromGrid && normalizedStatus !== 'changes allow';

    if (this.action === 'edit') 
    {
      this.dialogTitle ='Pass To Supplier';       
      //this.advanceTable = data.advanceTable;
      this.loadData();
    }
    else 
    {
      this.dialogTitle = this.isBulkFromGrid
        ? `Pass To Supplier (${this.bulkReservationIds.length} booking${this.bulkReservationIds.length === 1 ? '' : 's'})`
        : 'Pass To Supplier';
      this.advanceTable = new PassToSupplierModel({});
      this.advanceTable.activationStatus=true;
    }
    this.advanceTableForm = this.createContactForm();
  }

  private extractStatus(input: any): string {
    try {
      if (typeof input === 'string') return input;
      if (input && typeof input.status === 'string') return input.status;
      if (input && input.status && typeof input.status.status === 'string') return input.status.status;
      return '';
    } catch { return ''; }
  }

  ngOnInit():void
  {
    this.InitSupplier(() => {
      if (this.isBulkFromGrid) {
        this.applyBulkPrefillFromExistingPts();
      }
    });
  }

  private resolvePtsSupplierId(pts: any): number {
    if (!pts) {
      return 0;
    }
    const raw = pts.supplierID ?? pts.supplierId ?? pts.SupplierID ?? 0;
    const id = Number(raw);
    return Number.isFinite(id) && id > 0 ? id : 0;
  }

  private applyBulkPrefillFromExistingPts(): void {
    const ordered = this.bulkReservationIds
      .map((id) => ({ reservationId: id, pts: this.bulkPtsByReservationId[id] }))
      .filter((row) => row.pts && this.resolvePtsSupplierId(row.pts));
    if (!ordered.length) {
      return;
    }
    const primary = ordered[0].pts;
    const reservationNumbers = this.bulkReservationIds.map((id) => {
      const pts = this.bulkPtsByReservationId[id];
      return (pts?.supplierReservationNumber ?? '').toString().trim();
    });
    const supplierReservationNumber = this.formatBulkSupplierReservationNumbers(
      reservationNumbers,
      this.bulkReservationIds.length
    );

    this.supplierID = this.resolvePtsSupplierId(primary);
    this.advanceTableForm.patchValue({
      supplierID: primary.supplierID,
      supplierName: formatSupplierDisplay({
        supplierName: primary.supplierName,
        oldRentnetCode: primary.oldRentnetCode,
      }),
      supplierAddress: primary.supplierAddress ?? '',
      supplierReservationNumber,
      supplierEmail: primary.supplierEmail ?? '',
      supplierConcernedPerson: primary.supplierConcernedPerson ?? '',
      supplierConcernedPersonMobile: primary.supplierConcernedPersonMobile ?? '',
      activationStatus: primary.activationStatus ?? true,
    });
  }
  
  createContactForm(): FormGroup 
  {
    return this.fb.group(
    {
      reservationPassedToSupplierID: [this.advanceTable?.reservationPassedToSupplierID],
      reservationID: [this.reservationID],
      supplierID: [this.advanceTable?.supplierID],
      supplierName: [this.advanceTable?.supplierName],
      supplierAddress: [this.advanceTable?.supplierAddress],
      supplierReservationNumber: [this.advanceTable?.supplierReservationNumber],
      supplierEmail: [this.advanceTable?.supplierEmail],
      supplierConcernedPerson: [this.advanceTable?.supplierConcernedPerson],
      supplierConcernedPersonMobile: [this.advanceTable?.supplierConcernedPersonMobile],
      activationStatus: [this.advanceTable?.activationStatus],
    });
  }

  submit(){}

  onNoClick(): void 
  {
    if(this.action==='add')
    {
      this.advanceTableForm.reset();
    }
    else if(this.action==='edit')
    {
      this.dialogRef.close();
    }
  }

  showNotification(colorName, text, placementFrom, placementAlign) {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName
    });
  }

  private formatBulkSupplierReservationNumbers(
    reservationNumbers: string[],
    bookingCount: number
  ): string {
    if (bookingCount <= 1) {
      return reservationNumbers[0] || '';
    }
    if (!reservationNumbers.some((value) => !!value)) {
      return '';
    }
    return reservationNumbers.join(',');
  }

  private supplierReservationNumberAtIndex(
    raw: string | null | undefined,
    index: number,
    total: number,
    bulkMode: boolean
  ): string {
    const text = (raw ?? '').trim();
    if (!bulkMode || !text) {
      return bulkMode ? '' : (raw ?? '');
    }
    const parts = text.split(',').map(part => part.trim());
    return parts[index] ?? '';
  }

  private validateBulkSupplierReservationNumbers(raw: string | null | undefined, total: number): boolean {
    const text = (raw ?? '').trim();
    if (!text || total <= 1) {
      return true;
    }
    const parts = text.split(',');
    if (parts.length !== total) {
      this.showNotification(
        'snackbar-danger',
        `Enter ${total} supplier reservation number(s) separated by commas, or leave the field empty.`,
        'bottom',
        'center'
      );
      return false;
    }
    return true;
  }

  public Post(): void {
    this.saveBulkRecords();
  }

  private saveBulkRecords(onAllSaved?: () => void): void {
    const targets = this.bulkReservationIds.length ? this.bulkReservationIds : [Number(this.reservationID)];
    const bulkMode = targets.length > 1;
    const payload = this.advanceTableForm.getRawValue();
    if (!this.validateBulkSupplierReservationNumbers(payload.supplierReservationNumber, targets.length)) {
      this.finishOperationProgress();
      return;
    }
    this.operationInProgress = true;
    if (!this.operationStatusText) {
      this.operationStatusText = 'Saving Pass to Supplier...';
    }
    this.saveDisabled = false;
    this.cdr.detectChanges();
    const saveNext = (index: number) => {
      if (index >= targets.length) {
        if (onAllSaved) {
          onAllSaved();
          return;
        }
        this.finishOperationProgress();
        this.dialogRef.close();
        const anyExisting = targets.some((id) => this.bulkExistingPtsFor(id));
        this.showNotification(
          'snackbar-success',
          anyExisting ? 'Pass To Supplier Updated...!!!' : 'Pass To Supplier Created...!!!',
          'bottom',
          'center'
        );
        return;
      }
      const supplierReservationNumber = this.supplierReservationNumberAtIndex(
        payload.supplierReservationNumber,
        index,
        targets.length,
        bulkMode
      );
      const existingPts = this.bulkExistingPtsFor(targets[index]);
      const record = {
        ...payload,
        reservationID: targets[index],
        supplierReservationNumber,
      };
      if (existingPts?.reservationPassedToSupplierID) {
        record.reservationPassedToSupplierID = existingPts.reservationPassedToSupplierID;
      }
      const save$ = existingPts?.reservationPassedToSupplierID
        ? this.passToSupplierService.update(record)
        : this.passToSupplierService.add(record);
      save$.subscribe(
        (response) => {
          if (!existingPts?.reservationPassedToSupplierID && response) {
            this.bulkPtsByReservationId[targets[index]] = {
              ...(this.bulkPtsByReservationId[targets[index]] || {}),
              ...record,
              reservationPassedToSupplierID:
                response.reservationPassedToSupplierID ??
                response.ReservationPassedToSupplierID ??
                record.reservationPassedToSupplierID,
            };
          } else {
            this.bulkPtsByReservationId[targets[index]] = {
              ...(this.bulkPtsByReservationId[targets[index]] || {}),
              ...record,
            };
          }
          saveNext(index + 1);
        },
        () => {
          this.showNotification('snackbar-danger', 'Operation Failed.....!!!', 'bottom', 'center');
          this.finishOperationProgress();
        }
      );
    };
    saveNext(0);
  }

  confirmSaveAndMail(): void {
    if (this.buttonDisabled || !this.advanceTableForm.valid || !this.isBulkFromGrid) {
      return;
    }
    const targets = this.bulkReservationIds.length ? this.bulkReservationIds : [Number(this.reservationID)];
    const payload = this.advanceTableForm.getRawValue();
    if (!this.validateBulkSupplierReservationNumbers(payload.supplierReservationNumber, targets.length)) {
      return;
    }
    this.operationInProgress = true;
    this.operationStatusText = 'Saving Pass to Supplier...';
    this.saveBulkRecords(() => this.sendMailInBackground());
  }

  private sendMailInBackground(): void {
    const formValue = this.advanceTableForm.getRawValue();
    const targets = this.bulkReservationIds.length
      ? this.bulkReservationIds
      : [Number(this.reservationID)];
    const supplierId = Number(formValue.supplierID || this.supplierID || 0);
    const supplierEmail = (formValue.supplierEmail || '').trim();

    if (!supplierId) {
      this.showNotification('snackbar-danger', 'Please select a supplier before sending mail.', 'bottom', 'center');
      this.finishOperationProgress();
      return;
    }
    if (!supplierEmail) {
      this.showNotification('snackbar-danger', 'Supplier email is required to send mail.', 'bottom', 'center');
      this.finishOperationProgress();
      return;
    }

    this.operationStatusText = 'Preparing mail...';
    this.cdr.detectChanges();

    const refByReservationId = this.buildSupplierRefByReservationId(targets, formValue.supplierReservationNumber);

    this.supplierEmailService.getMailPreview(targets, supplierId).pipe(
      switchMap((preview) => {
        const rows = (preview?.rows || preview?.Rows || []).map((row: any) => {
          const reservationId = Number(row.reservationId ?? row.ReservationId);
          const refOverride = refByReservationId[reservationId];
          if (refOverride) {
            return { ...row, refNo: refOverride, RefNo: refOverride };
          }
          return row;
        });
        const emailContent = buildSupplierEmailSendHtml(rows, {
          signatoryName: this.getLoggedInUserDisplayName(),
        });
        this.operationStatusText = 'Sending mail to supplier...';
        this.cdr.detectChanges();
        return this.supplierEmailService.send({
          reservationIds: targets,
          supplierId,
          supplierEmail,
          additionalCc: '',
          emailContent,
          confirmSupplierOverwrite: true,
          mode: 'MappedPassToSupplier',
          userId: this._generalService.getUserID(),
          autoTagPassToSupplier: false,
        });
      }),
      catchError((error) => {
        const msg = this.extractSendMailErrorMessage(error) || 'Mail could not be sent.';
        this.showNotification(
          'snackbar-danger',
          `Pass to Supplier was saved, but mail failed: ${msg}`,
          'bottom',
          'center'
        );
        this.finishOperationProgress();
        return of(null);
      })
    ).subscribe((response: any) => {
      if (!response) {
        return;
      }
      const ok = response?.success !== false && response?.Success !== false;
      const msg = this.formatSendMailSuccessMessage(response);
      if (!ok) {
        this.showNotification('snackbar-danger', msg, 'bottom', 'center');
        this.finishOperationProgress();
        return;
      }
      this.finishOperationProgress();
      this.showNotification(
        'snackbar-success',
        `Pass to Supplier saved and mail sent successfully. ${msg}`,
        'bottom',
        'center'
      );
    });
  }

  private buildSupplierRefByReservationId(
    targets: number[],
    combinedRefs: string | null | undefined
  ): Record<number, string> {
    const map: Record<number, string> = {};
    const text = (combinedRefs ?? '').trim();
    if (!text) {
      return map;
    }
    const parts = text.split(',').map((part) => part.trim());
    targets.forEach((reservationId, index) => {
      if (parts[index]) {
        map[reservationId] = parts[index];
      }
    });
    return map;
  }

  private finishOperationProgress(): void {
    this.operationInProgress = false;
    this.operationStatusText = '';
    this.saveDisabled = true;
    this.cdr.detectChanges();
  }

  private formatSendMailSuccessMessage(response: any): string {
    let msg =
      (typeof response === 'object' && (response?.message || response?.Message)) ||
      'Mail sent successfully.';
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
    return String(msg);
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

  public Put(): void
  {
    this.passToSupplierService.update(this.advanceTableForm.getRawValue()).subscribe(
    response => 
    {
      this.dialogRef.close();
      this.showNotification(
        'snackbar-success',
        'Pass To Supplier Updated...!!!',
        'bottom',
        'center'
      );     
      this.saveDisabled = true; 
    },
    error =>
    {
     this.showNotification(
        'snackbar-danger',
        'Operation Failed.....!!!',
        'bottom',
        'center'
      );
     this.saveDisabled = true; 
    }
    )
  }

  public confirmAdd(): void 
  {
    if (this.buttonDisabled) {
      return; // blocked by status
    }
    this.saveDisabled = false;
    if(this.action=="edit")
    {
      this.Put();
    }
    else
    {
      this.Post();
    }
  }

  confirmSaveAndEmail(): void {
    if (this.buttonDisabled || !this.advanceTableForm.valid || this.isBulkFromGrid) {
      return;
    }
    this.operationInProgress = true;
    this.operationStatusText = 'Saving Pass to Supplier...';
    this.saveDisabled = false;
    this.cdr.detectChanges();
    this.saveSinglePtsRecord(() => this.sendMailInBackground());
  }

  private saveSinglePtsRecord(onSuccess: () => void): void {
    const record = this.advanceTableForm.getRawValue();
    const save$ =
      this.action === 'edit'
        ? this.passToSupplierService.update(record)
        : this.passToSupplierService.add(record);
    save$.subscribe({
      next: (response) => {
        if (this.action !== 'edit') {
          this.action = 'edit';
          const passedId =
            response?.reservationPassedToSupplierID ?? response?.ReservationPassedToSupplierID;
          if (passedId) {
            this.advanceTableForm.patchValue({ reservationPassedToSupplierID: passedId });
          }
        }
        const reservationId = Number(this.reservationID);
        if (reservationId > 0) {
          this.bulkPtsByReservationId[reservationId] = {
            ...(this.bulkPtsByReservationId[reservationId] || {}),
            ...record,
            reservationPassedToSupplierID:
              record.reservationPassedToSupplierID ??
              response?.reservationPassedToSupplierID ??
              response?.ReservationPassedToSupplierID,
          };
        }
        onSuccess();
      },
      error: () => {
        this.showNotification('snackbar-danger', 'Operation Failed.....!!!', 'bottom', 'center');
        this.finishOperationProgress();
      },
    });
  }

  private bulkExistingPtsFor(reservationId: number): any {
    return this.bulkPtsByReservationId[reservationId] || null;
  }

  //---------- Supplier Drop Down (SupplierName + OldRentnetCode, same as closingOne Change Supplier) ----------
  InitSupplier(onReady?: () => void)
  {
    this.passToSupplierService.getSupplier().subscribe(
      data =>
      {
        this.SupplierList = data || [];
        this.advanceTableForm.controls['supplierName'].setValidators([
          Validators.required,
          this.supplierTypeValidator(this.SupplierList)
        ]);
        this.advanceTableForm.controls['supplierName'].updateValueAndValidity({ emitEvent: false });
        this.filteredSupplierOptions = this.advanceTableForm.controls['supplierName'].valueChanges.pipe(
          startWith(this.advanceTableForm.controls['supplierName'].value || ''),
          map(value => this._filterSupplier(value || ''))
        );
        onReady?.();
      }
    );
  }

  supplierTypeValidator(SupplierList: any[]): ValidatorFn {
    return (control: AbstractControl): ValidationErrors | null => {
      const match = (SupplierList || []).some(group => supplierMatchesDisplay(group, control.value));
      return match ? null : { supplierNameInvalid: true };
    };
  }

  private _filterSupplier(value: string)
  {
    if (!value || value.length < 3)
    {
      return [];
    }
    return filterSuppliersByDisplay(this.SupplierList, value);
  }

  OnSupplierSelect(selectedSupplier: string)
  {
    const selected = this.SupplierList.find(data => supplierMatchesDisplay(data, selectedSupplier));
    if (selected)
    {
      this.getSupplierID(selected.supplierID, selected.address, selected.email, selected.phone);
    }
  }

  getSupplierID(supplierID:any,address:any,email:any,phone:any)
  {
    this.supplierID = supplierID;
    this.address = address;
    this.email = email;
    this.phone = phone;
    this.advanceTableForm.patchValue({
      supplierID: this.supplierID,
      supplierAddress: this.address,
      supplierEmail: this.email,
      supplierConcernedPersonMobile: this.phone
    }, { emitEvent: false });
  }


  private getLoggedInUserDisplayName(): string {
    try {
      const rawCurrentUser = localStorage.getItem('currentUser');
      if (rawCurrentUser) {
        const parsed = JSON.parse(rawCurrentUser);
        const employee = parsed?.employee ?? parsed?.Employee;
        const firstName = String(employee?.FirstName ?? employee?.firstName ?? '').trim();
        const lastName = String(employee?.LastName ?? employee?.lastName ?? '').trim();
        const fullName = `${firstName} ${lastName}`.trim();
        if (fullName) {
          return fullName;
        }
      }
    } catch {
      // fall through to general service
    }
    return String(this._generalService.getUserName() || '').trim() || 'ECO Mobility';
  }

  loadData()
  {
    this.passToSupplierService.getData(this.reservationID).subscribe
    (
      data => 
      {
        this.dataSource = data;
        this.advanceTableForm.patchValue({ reservationPassedToSupplierID: this.dataSource?.reservationPassedToSupplierID });
        this.advanceTableForm.patchValue({ reservationID: this.dataSource?.reservationID });
        this.advanceTableForm.patchValue({ supplierID: this.dataSource?.supplierID });
        this.advanceTableForm.patchValue({
          supplierName: formatSupplierDisplay({
            supplierName: this.dataSource?.supplierName,
            oldRentnetCode: this.dataSource?.oldRentnetCode
          })
        });
        this.advanceTableForm.patchValue({ supplierAddress: this.dataSource?.supplierAddress });
        this.advanceTableForm.patchValue({ supplierReservationNumber: this.dataSource?.supplierReservationNumber });
        this.advanceTableForm.patchValue({ supplierEmail: this.dataSource?.supplierEmail });
        this.advanceTableForm.patchValue({ supplierConcernedPerson: this.dataSource?.supplierConcernedPerson });
        this.advanceTableForm.patchValue({ supplierConcernedPersonMobile: this.dataSource?.supplierConcernedPersonMobile });
        this.advanceTableForm.patchValue({ activationStatus: this.dataSource?.activationStatus });
      },
      (error: HttpErrorResponse) => { this.dataSource = null; }
    );  
  }
}


