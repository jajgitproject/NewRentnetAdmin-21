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
import { MatSelectModule } from '@angular/material/select';
import { GtrackApiLogRoutingModule } from './gtrackApiLog-routing.module';
import { GtrackApiLogComponent } from './gtrackApiLog.component';
import { GtrackApiLogService } from './gtrackApiLog.service';

@NgModule({
  declarations: [GtrackApiLogComponent],
  imports: [
    CommonModule,
    FormsModule,
    GtrackApiLogRoutingModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatSnackBarModule,
    MatProgressBarModule,
    MatDatepickerModule,
    MatNativeDateModule,
    MatSelectModule,
  ],
  providers: [GtrackApiLogService],
})
export class GtrackApiLogModule {}
