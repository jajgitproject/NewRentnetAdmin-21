// @ts-nocheck
import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TicketService } from './ticket.service';

@Component({
  standalone: false,
  selector: 'app-ticket-raise',
  templateUrl: './ticket-raise.component.html'
})
export class TicketRaiseComponent implements OnInit {
  applications: any[] = [];
  loaded = false;
  canMasters = false;
  form: any = {
    ticketType: 'Bug',
    ticketApplicationIDs: [],
    title: '',
    description: '',
    priorityName: 'Highest - 1',
    startDate: null,
    estimatedHours: ''
  };
  endDateDisplay: Date | null = null;

  constructor(private tickets: TicketService, private snack: MatSnackBar, private router: Router) {}

  ngOnInit(): void {
    this.tickets.context().subscribe((actor) => {
      this.canMasters = !!(actor && actor.canMasters);
    });
    this.tickets.masters().subscribe(
      (data) => {
        this.applications = (data?.applications || []).filter((item) => this.tickets.isActive(item));
        this.loaded = true;
      },
      (error) => {
        this.loaded = true;
        this.snack.open(this.tickets.errorMessage(error), 'Close', { duration: 4000 });
      }
    );
  }

  recalcEnd(): void {
    const start = this.form.startDate ? new Date(this.form.startDate) : null;
    const hours = Number(this.form.estimatedHours);
    if (!start || Number.isNaN(start.getTime()) || !hours || hours <= 0) {
      this.endDateDisplay = null;
      return;
    }
    const daysToAdd = Math.max(0, Math.ceil(hours / 7) - 1);
    this.endDateDisplay = new Date(start.getFullYear(), start.getMonth(), start.getDate() + daysToAdd, 9, 0, 0);
  }

  save(): void {
    const applicationIds = (this.form.ticketApplicationIDs || [])
      .map((id) => Number(id))
      .filter((id) => id > 0);
    if (applicationIds.length === 0) {
      this.snack.open('Choose at least one application.', 'Close', { duration: 4000 });
      return;
    }
    const body = { ...this.form, ticketApplicationIDs: applicationIds };
    if (body.startDate || body.estimatedHours) {
      if (!body.startDate || !body.estimatedHours || Number(body.estimatedHours) <= 0) {
        this.snack.open('Provide both Start Date and Estimated Hours greater than zero.', 'Close', { duration: 4000 });
        return;
      }
      const start = new Date(body.startDate);
      const startAt = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 9, 0, 0);
      body.startDate = startAt.toISOString();
      body.estimatedHours = Number(body.estimatedHours);
    } else {
      delete body.startDate;
      delete body.estimatedHours;
    }
    this.tickets.create(body).subscribe(
      (result) => {
        this.snack.open(result.ticketNo + ' created.', 'Close', { duration: 3000 });
        this.router.navigate(['/ticket', result.ticketID]);
      },
      (error) => this.snack.open(this.tickets.errorMessage(error), 'Close', { duration: 4000 })
    );
  }
}
