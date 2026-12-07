import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SupplierEmailHistoryComponent } from './supplier-email-history.component';

const routes: Routes = [{ path: '', component: SupplierEmailHistoryComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class SupplierEmailHistoryRoutingModule {}