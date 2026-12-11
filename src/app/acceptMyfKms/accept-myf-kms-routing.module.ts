import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { AcceptMyfKmsComponent } from './accept-myf-kms.component';

const routes: Routes = [
  {
    path: '',
    component: AcceptMyfKmsComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class AcceptMyfKmsRoutingModule {}
