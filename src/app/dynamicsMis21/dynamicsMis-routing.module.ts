// @ts-nocheck
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DynamicsMis21Component } from './dynamicsMis.component';

const routes: Routes = [
  {
    path: '',
    component: DynamicsMis21Component
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DynamicsMis21RoutingModule {}
