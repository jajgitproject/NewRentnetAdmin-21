// @ts-nocheck
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { AccentureSingleDutyComponent } from './AccentureSingleDuty.component';


const routes: Routes = [
  {
    path: '',
    component: AccentureSingleDutyComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class AccentureSingleDutyRoutingModule {}