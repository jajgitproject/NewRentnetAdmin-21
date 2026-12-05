import { NgModule } from '@angular/core';
import { RouterModule, Routes } from '@angular/router';
import { GtrackGetKmsHistoryComponent } from './gtrackGetKmsHistory.component';

const routes: Routes = [
  { path: '', component: GtrackGetKmsHistoryComponent },
];

@NgModule({
  imports: [RouterModule.forChild(routes)],
  exports: [RouterModule],
})
export class GtrackGetKmsHistoryRoutingModule {}
