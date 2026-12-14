// @ts-nocheck
import { MAT_DIALOG_DATA, MatDialogRef, MatDialogModule } from '@angular/material/dialog';
import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { CancelAllotmentService } from '../../cancelAllotment.service';
import { GeneralService } from '../../../general/general.service';
import { MatSnackBar } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { environment } from 'src/environments/environment';
import {
  extractComplianceFromSoftToHardResponse,
  showCarDriverCompliancePopup
} from '../../../allotCarAndDriver/compliance-popup';
import {
  isGpsFailedOrInactive,
  readGpsStatusText,
  showGpsInactivePopup
} from '../../../allotCarAndDriver/gps-status-popup';

@Component({
  standalone: true,
  selector: 'app-softToHard-dialog',
  templateUrl: './softToHard-Dialog.component.html',
  styleUrls: ['./softToHard-Dialog.component.sass'],
  imports: [
    CommonModule,
    MatDialogModule,
    MatButtonModule,
  ]
})
export class SoftToHardDialogComponent implements OnInit
{
  allotmentID: any;
  allotmentTypeData:any;
  gpsStatusText = 'Reading GPS status...';
  gpsStatusValue = '';
  gpsStatusRequest: Promise<string> | null = null;
  gpsInactivePopupShown = false;
  gpsWarningPromise: Promise<void> | null = null;
  converting = false;
  constructor(
    private snackBar: MatSnackBar,
    public dialogRef: MatDialogRef<SoftToHardDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public advanceTableService: CancelAllotmentService,
    public _generalService: GeneralService,
    private http: HttpClient
  )
  {
    this.allotmentTypeData = data.advanceTable,
    this.allotmentID = data.allotmentID;
  }

  ngOnInit(): void {
    // GTrack GPS status message hidden
    // const row = Array.isArray(this.allotmentTypeData)
    //   ? this.allotmentTypeData[0]
    //   : this.allotmentTypeData;
    // const registrationNumber = row?.registrationNumber || row?.RegistrationNumber || '';
    // const reservationId = Number(row?.reservationID || row?.ReservationID || 0);
    // if (!registrationNumber) {
    //   this.gpsStatusText = 'GPS status could not be read';
    //   this.gpsStatusValue = this.gpsStatusText;
    //   this.gpsStatusRequest = Promise.resolve(this.gpsStatusValue);
    //   return;
    // }
    // const params = new HttpParams()
    //   .set('registrationNumber', registrationNumber)
    //   .set('reservationId', String(reservationId || 0));
    // this.gpsStatusRequest = new Promise((resolve) => {
    //   this.http.get<any>(this._generalService.BaseURL + 'allotment/vehicleGpsStatus', { params }).subscribe(
    //     (result) => {
    //       this.gpsStatusValue = readGpsStatusText(result);
    //       this.gpsStatusText = this.gpsStatusValue;
    //       this.warnIfGpsInactive();
    //       resolve(this.gpsStatusValue);
    //     },
    //     () => {
    //       this.gpsStatusValue = 'GPS status could not be read';
    //       this.gpsStatusText = this.gpsStatusValue;
    //       resolve(this.gpsStatusValue);
    //     }
    //   );
    // });
  }

  private warnIfGpsInactive(): Promise<void> {
    if (this.gpsWarningPromise) {
      return this.gpsWarningPromise;
    }
    if (this.gpsInactivePopupShown || !isGpsFailedOrInactive(this.gpsStatusValue)) {
      return Promise.resolve();
    }
    this.gpsInactivePopupShown = true;
    this.gpsWarningPromise = showGpsInactivePopup(this.gpsStatusValue).then(() => {
      this.gpsWarningPromise = null;
    });
    return this.gpsWarningPromise;
  }
  onNoClick(): void
  {
    this.dialogRef.close();
  }

  showNotification(colorName, text, placementFrom, placementAlign) {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName
    });
  }

  confirmConverting()
  {
    if (this.converting) {
      return;
    }
    this.converting = true;
    this.submitSoftToHard();
    // GTrack GPS warning wait hidden
    // const proceed = () => {
    //   this.warnIfGpsInactive().then(() => this.submitSoftToHard());
    // };
    // if (this.gpsStatusRequest) {
    //   this.gpsStatusRequest.then(proceed, proceed);
    //   return;
    // }
    // proceed();
  }

  private submitSoftToHard()
  {
    const row = Array.isArray(this.allotmentTypeData)
      ? this.allotmentTypeData[0]
      : this.allotmentTypeData;
    const payload = {
      allotmentID: this.allotmentID ?? row?.allotmentID,
      reservationID: row?.reservationID,
      driverID: row?.driverID,
      userID: this._generalService.getUserID()
    };
    this.markAllotmentPerf('allotment_submit_start');
    this.advanceTableService.updateAllotmentType(payload)
    .subscribe(
    data => 
    {
      this.markAllotmentPerf('allotment_submit_done');
      const compliance = extractComplianceFromSoftToHardResponse(data);
      const finish = () => {
        this.showNotification(
          'snackbar-success',
          'Updated...!!!',
          'bottom',
          'center'
        );
        this.dialogRef.close({ isClose: false });
      };
      if (compliance) {
        showCarDriverCompliancePopup(compliance).then(finish);
        return;
      }
      finish();
    },
    error =>
    {
      this.converting = false;
      this.showNotification(
        'snackbar-danger',
        'Operation Failed...!!!',
        'bottom',
        'center'
      );
    }
    )
  }

  private markAllotmentPerf(label: string): void {
    if (!environment.production) {
      console.info(`[AllotmentPerf] ${label}`);
    }
  }
}


