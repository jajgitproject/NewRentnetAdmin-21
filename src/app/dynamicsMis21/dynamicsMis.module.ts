// @ts-nocheck
import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { MatTableModule } from '@angular/material/table';
import { MatAutocompleteModule } from '@angular/material/autocomplete';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatButtonModule } from '@angular/material/button';
import { MatCardModule } from '@angular/material/card';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatSortModule } from '@angular/material/sort';
import { MatPaginatorModule } from '@angular/material/paginator';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatProgressBarModule } from '@angular/material/progress-bar';
import { DynamicsMis21Component } from './dynamicsMis.component';
import { DynamicsMis21RoutingModule } from './dynamicsMis-routing.module';
import { DynamicsMis21Service } from './dynamicsMis.service';
import { StoredMisExportsComponent } from '../general/stored-mis-exports.component';
import { MisMyFormatComponent } from '../shared/mis-my-format/mis-my-format.component';

@NgModule({
  declarations: [DynamicsMis21Component],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DynamicsMis21RoutingModule,
    MisMyFormatComponent,
    MatAutocompleteModule,
    MatTableModule,
    MatExpansionModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCardModule,
    MatDatepickerModule,
    MatSortModule,
    MatPaginatorModule,
    MatProgressBarModule,
    StoredMisExportsComponent
  ],
  providers: [DynamicsMis21Service]
})
export class DynamicsMis21Module {}
