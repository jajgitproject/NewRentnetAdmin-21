import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GtrackApiLogComponent } from './gtrackApiLog.component';

const routes: Routes = [
  { path: '', component: GtrackApiLogComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GtrackApiLogRoutingModule {}
