// @ts-nocheck
import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { DynamicsMis22Component } from './dynamicsMis.component';

const routes: Routes = [
  {
    path: '',
    component: DynamicsMis22Component
  }
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class DynamicsMis22RoutingModule {}
