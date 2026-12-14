// @ts-nocheck
import { Component, OnInit } from '@angular/core';
import { TicketService } from './ticket.service';

@Component({
  standalone: false,
  selector: 'app-ticket-dashboard',
  templateUrl: './ticket-dashboard.component.html'
})
export class TicketDashboardComponent implements OnInit {
  counts: any[] = [];
  workload: any[] = [];
  applications: any[] = [];
  applicationChoices: any[] = [];
  actor: any = {};
  totalTickets = 0;
  highest: string[] = [];
  message = '';
  fromDate = null;
  toDate = null;
  applicationId = 0;
  statuses = ['New', 'Assigned', 'Dev In Progress', 'Dev Complete', 'Ready for Testing', 'Testing In Progress', 'On Hold', 'Resolved', 'Closed', 'Reopened'];

  constructor(private tickets: TicketService) {}

  ngOnInit(): void {
    this.load();
  }

  load(): void {
    this.message = '';
    this.tickets.dashboard(this.toApiDate(this.fromDate), this.toApiDate(this.toDate), this.applicationId).subscribe({
      next: (data) => {
        if (data && data.ok === false) {
          this.message = data.message || 'The dashboard could not be loaded.';
          this.counts = [];
          this.applications = [];
          this.totalTickets = 0;
          this.highest = [];
          return;
        }
        this.actor = data?.actor || {};
        this.counts = data?.counts || [];
        this.workload = data?.workload || [];
        this.applications = data?.applications || [];
        this.applicationChoices = data?.applicationChoices || [];
        this.totalTickets = Number(data?.total || 0);
        this.highest = data?.highest || [];
      },
      error: (error) => {
        this.message = this.tickets.errorMessage(error);
      }
    });
  }

  total(status: string): number {
    const row = this.counts.find((item) => item.statusName === status);
    return row ? row.total : 0;
  }

  isHighest(row: any): boolean {
    return this.highest.indexOf(row?.applicationName) >= 0;
  }

  private toApiDate(value: any): string {
    if (!value) {
      return '';
    }
    const date = value instanceof Date ? value : new Date(value);
    if (Number.isNaN(date.getTime())) {
      return '';
    }
    const pad = (n: number) => String(n).padStart(2, '0');
    return date.getFullYear() + '-' + pad(date.getMonth() + 1) + '-' + pad(date.getDate());
  }
}
