// @ts-nocheck
import { Component, Inject } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';

export interface SendClosingToTravellerDialogData {
  travellerEmail: string;
  groupEmails: string[];
  hasRunningDetails: boolean;
  message: string;
}

@Component({
  standalone: false,
  selector: 'app-send-closing-to-traveller',
  templateUrl: './sendClosingToTraveller.component.html',
  styleUrls: ['./sendClosingToTraveller.component.sass']
})
export class SendClosingToTravellerDialogComponent {
  travellerEmail = '';
  groupEmails: string[] = [];
  hasRunningDetails = true;
  message = '';

  constructor(
    public dialogRef: MatDialogRef<SendClosingToTravellerDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: SendClosingToTravellerDialogData
  ) {
    this.travellerEmail = data?.travellerEmail || '';
    this.groupEmails = data?.groupEmails || [];
    this.hasRunningDetails = data?.hasRunningDetails !== false;
    this.message = data?.message || '';
  }

  send(): void {
    const email = (this.travellerEmail || '').trim();
    if (!email || email.indexOf('@') < 1) {
      this.message = 'Enter a valid traveller email.';
      return;
    }
    if (!this.hasRunningDetails) {
      this.message = 'Running details are missing. DS cannot be sent.';
      return;
    }
    this.dialogRef.close({ travellerEmail: email });
  }
}
