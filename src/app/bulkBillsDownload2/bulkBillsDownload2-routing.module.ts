// @ts-nocheck
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { BulkBillsDownload2Component } from './bulkBillsDownload2.component';

const routes: Routes = [
  {
    path: '',
    component: BulkBillsDownload2Component,
    data: {
      requiredPageKey: 'Bulk Bills Download 2.0',
    },
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class BulkBillsDownload2RoutingModule {}
