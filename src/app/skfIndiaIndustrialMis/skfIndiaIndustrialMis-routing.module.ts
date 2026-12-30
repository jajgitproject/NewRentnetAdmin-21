// @ts-nocheck
import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { SkfIndiaIndustrialMisComponent } from './skfIndiaIndustrialMis.component';

const routes: Routes = [{ path: '', component: SkfIndiaIndustrialMisComponent }];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule]
})
export class SkfIndiaIndustrialMisRoutingModule {}