// @ts-nocheck
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { SkfIndiaIndustrialMisRoutingModule } from './skfIndiaIndustrialMis-routing.module';
import { SkfIndiaIndustrialMisComponent } from './skfIndiaIndustrialMis.component';
import { SkfIndiaIndustrialMisService } from './skfIndiaIndustrialMis.service';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { MatTableModule } from '@angular/material/table';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { StoredMisExportsComponent } from '../general/stored-mis-exports.component';

@NgModule({
  declarations: [SkfIndiaIndustrialMisComponent],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    SkfIndiaIndustrialMisRoutingModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatDatepickerModule,
    MatAutocompleteModule,
    MatExpansionModule,
    MatProgressBarModule,
    MatTableModule,
    MatPaginatorModule,
    MatSnackBarModule,
    StoredMisExportsComponent
  ],
  providers: [SkfIndiaIndustrialMisService]
})
export class SkfIndiaIndustrialMisModule {}