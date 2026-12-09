import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SendFailureEventsDataComponent } from './sendFailureEventsData.component';

const routes: Routes = [
  {
    path: '',
    component: SendFailureEventsDataComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SendFailureEventsDataRoutingModule {}