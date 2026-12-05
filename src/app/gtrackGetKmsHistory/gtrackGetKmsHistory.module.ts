import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { GtrackGetKmsHistoryRoutingModule } from './gtrackGetKmsHistory-routing.module';
import { GtrackGetKmsHistoryComponent } from './gtrackGetKmsHistory.component';
import { GtrackGetKmsHistoryService } from './gtrackGetKmsHistory.service';

@NgModule({
  declarations: [GtrackGetKmsHistoryComponent],
  imports: [
    CommonModule,
    FormsModule,
    GtrackGetKmsHistoryRoutingModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
    MatProgressBarModule,
    MatDatepickerModule,
    MatNativeDateModule,
  ],
  providers: [GtrackGetKmsHistoryService],
})
export class GtrackGetKmsHistoryModule {}
