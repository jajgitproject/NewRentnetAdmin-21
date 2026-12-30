// @ts-nocheck
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { EventDeligationBookingMISComponent } from './eventDeligationBookingMIS.component';
import { MatTableModule } from '@angular/material/table';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatButtonModule } from '@angular/material/button';
import { MatIconModule } from '@angular/material/icon';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSortModule } from '@angular/material/sort';
import { EventDeligationBookingMISService } from './eventDeligationBookingMIS.service';
import { EventDeligationBookingMISRoutingModule } from './eventDeligationBookingMIS-routing.module';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatSelectModule } from '@angular/material/select';

@NgModule({
  declarations: [EventDeligationBookingMISComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    EventDeligationBookingMISRoutingModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatSnackBarModule,
    MatButtonModule,
    MatIconModule,
    MatDatepickerModule,
    MatSortModule,
    MatAutocompleteModule,
    MatExpansionModule,
    MatSelectModule
  ],
  providers: [EventDeligationBookingMISService]
})
export class EventDeligationBookingMISModule {}