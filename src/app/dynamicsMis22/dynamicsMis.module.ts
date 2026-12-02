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
import { DynamicsMis22Component } from './dynamicsMis.component';
import { DynamicsMis22RoutingModule } from './dynamicsMis-routing.module';
import { DynamicsMis22Service } from './dynamicsMis.service';
import { StoredMisExportsComponent } from '../general/stored-mis-exports.component';

@NgModule({
  declarations: [DynamicsMis22Component],
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    DynamicsMis22RoutingModule,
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
  providers: [DynamicsMis22Service]
})
export class DynamicsMis22Module {}
