// @ts-nocheck
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { InventoryHoldComponent } from './inventoryHold.component';

const routes: Routes = [
  {
    path: '',
    component: InventoryHoldComponent,
  },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class InventoryHoldRoutingModule {}