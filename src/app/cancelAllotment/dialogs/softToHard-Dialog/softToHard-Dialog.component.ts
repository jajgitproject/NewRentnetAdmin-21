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
    const row = Array.isArray(this.allotmentTypeData)
      ? this.allotmentTypeData[0]
      : this.allotmentTypeData;
    const registrationNumber = row?.registrationNumber || row?.RegistrationNumber || '';
    const reservationId = Number(row?.reservationID || row?.ReservationID || 0);
    if (!registrationNumber) {
      this.gpsStatusText = 'GPS status could not be read';
      return;
    }
    const params = new HttpParams()
      .set('registrationNumber', registrationNumber)
      .set('reservationId', String(reservationId || 0));
    this.http.get<any>(this._generalService.BaseURL + 'allotment/vehicleGpsStatus', { params }).subscribe(
      (result) => {
        const ok = result?.ok === true || result?.Ok === true;
        this.gpsStatusText = ok
          ? (result.status || result.Status || result.message || result.Message)
          : 'GPS status could not be read';
      },
      () => {
        this.gpsStatusText = 'GPS status could not be read';
      }
    );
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


