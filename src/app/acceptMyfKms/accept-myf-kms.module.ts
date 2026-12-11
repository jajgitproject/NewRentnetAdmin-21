import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatCheckboxModule } from '@angular/material/checkbox';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { MatSnackBarModule } from '@angular/material/snack-bar';
import { MatTableModule } from '@angular/material/table';
import { AcceptMyfKmsRoutingModule } from './accept-myf-kms-routing.module';
import { AcceptMyfKmsComponent } from './accept-myf-kms.component';
import { AcceptMyfKmsService } from './accept-myf-kms.service';

@NgModule({
  declarations: [AcceptMyfKmsComponent],
  imports: [
    CommonModule,
    FormsModule,
    AcceptMyfKmsRoutingModule,
    MatTableModule,
    MatFormFieldModule,
    MatInputModule,
    MatButtonModule,
    MatCheckboxModule,
    MatSnackBarModule,
  ],
  providers: [AcceptMyfKmsService],
})
export class AcceptMyfKmsModule {}
