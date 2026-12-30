// @ts-nocheck
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { EventDeligationBookingMISComponent } from './eventDeligationBookingMIS.component';

const routes: Routes = [
  {
    path: '',
    component: EventDeligationBookingMISComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class EventDeligationBookingMISRoutingModule {}