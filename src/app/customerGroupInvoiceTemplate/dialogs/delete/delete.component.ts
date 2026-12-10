// @ts-nocheck
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { Component, Inject } from '@angular/core';
import { GeneralService } from '../../../general/general.service';
import { CustomerGroupInvoiceTemplateService } from '../../customerGroupInvoiceTemplate.service';

@Component({
  standalone: false,
  selector: 'app-delete',
  templateUrl: './delete.component.html',
  styleUrls: ['./delete.component.sass']
})
export class DeleteDialogComponent {
  constructor(
    public dialogRef: MatDialogRef<DeleteDialogComponent>,
    @Inject(MAT_DIALOG_DATA) public data: any,
    public advanceTableService: CustomerGroupInvoiceTemplateService,
    public _generalService: GeneralService
  ) {}

  onNoClick(): void {
    this.dialogRef.close();
  }

  confirmDelete() {
    this.advanceTableService.delete(this.data.customerGroupInvoiceTemplateID).subscribe(
      () => {
        this._generalService.sendUpdate('CustomerGroupInvoiceTemplateDelete:CustomerGroupInvoiceTemplateView:Success');
      },
      () => {
        this._generalService.sendUpdate('CustomerGroupInvoiceTemplateAll:CustomerGroupInvoiceTemplateView:Failure');
      }
    );
  }
}