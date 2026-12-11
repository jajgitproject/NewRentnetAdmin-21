// @ts-nocheck
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { CustomerGroupInvoiceTemplateComponent } from './customerGroupInvoiceTemplate.component';

const routes: Routes = [
  {
    path: '',
    component: CustomerGroupInvoiceTemplateComponent
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class CustomerGroupInvoiceTemplateRoutingModule {}