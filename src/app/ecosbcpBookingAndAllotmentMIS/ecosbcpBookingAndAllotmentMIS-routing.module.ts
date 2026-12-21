// @ts-nocheck
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EcosbcpBookingAndAllotmentMISComponent } from './ecosbcpBookingAndAllotmentMIS.component';

const routes: Routes = [
  {
    path: '',
    component: EcosbcpBookingAndAllotmentMISComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EcosbcpBookingAndAllotmentMISRoutingModule {}
