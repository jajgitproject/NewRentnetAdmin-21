// @ts-nocheck
import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TicketService } from './ticket.service';
import { UPLOAD_ALLOWED_HINT, isAllowedUploadFileName } from '../general/upload-allowed';

@Component({
  standalone: false,
  selector: 'app-ticket-detail',
  templateUrl: './ticket-detail.component.html'
})
export class TicketDetailComponent implements OnInit {
  ticketId = 0;
  actor: any = {};
  ticket: any = null;
  cycles: any[] = [];
  finishes: any[] = [];
  history: any[] = [];
  remarks: any[] = [];
  assignments: any[] = [];
  dateHistory: any[] = [];
  attachments: any[] = [];
  people: any[] = [];
  assigneeId = '';
  note = '';
  remark = '';
  statusRemark = '';
  correct = false;
  correctStatus = '';
  priorityName = '';
  priorityReason = '';
  schedule: any = {
    startDate: null,
    estimatedHours: '',
    endDate: null,
    remark: '',
    endManual: false
  };
  statuses = ['New', 'Assigned', 'Dev In Progress', 'Dev Complete', 'Ready for Testing', 'Testing In Progress', 'On Hold', 'Resolved', 'Closed', 'Reopened'];
  moves: any = {
    New: [],
    Assigned: ['Dev In Progress'],
    'Dev In Progress': ['On Hold', 'Dev Complete'],
    'On Hold': ['Dev In Progress'],
    'Dev Complete': ['Ready for Testing'],
    'Ready for Testing': ['Testing In Progress'],
    'Testing In Progress': ['Resolved', 'Dev In Progress'],
    Resolved: ['Closed', 'Reopened'],
    Closed: ['Reopened'],
    Reopened: ['Dev In Progress']
  };

  constructor(private route: ActivatedRoute, private tickets: TicketService, private snack: MatSnackBar) {}

  ngOnInit(): void {
    this.ticketId = Number(this.route.snapshot.paramMap.get('id'));
    this.load();
  }

  load(): void {
    this.tickets.detail(this.ticketId).subscribe(
      (data) => {
        if (!data || data.ok === false) {
          this.snack.open(data?.message || 'Ticket was not found.', 'Close', { duration: 4000 });
          return;
        }
        this.actor = data.actor || {};
        this.ticket = data.ticket;
        this.cycles = data.cycles || [];
        this.finishes = data.finishes || [];
        this.history = data.history || [];
        this.remarks = data.remarks || [];
        this.assignments = data.assignments || [];
        this.dateHistory = data.dateHistory || [];
        this.attachments = data.attachments || [];
        this.priorityName = this.ticket?.priorityName;
        this.correctStatus = this.ticket?.statusName || '';
        this.schedule = {
          startDate: this.toDateValue(this.ticket?.startDate),
          estimatedHours: this.ticket?.estimatedHours ?? '',
          endDate: this.toDateValue(this.ticket?.endDate),
          remark: '',
          endManual: false
        };
        if (this.actor.canAssign) {
          this.tickets.assignees(this.ticketId).subscribe((people) => (this.people = people?.rows || []));
        }
      },
      (error) => this.snack.open(this.tickets.errorMessage(error), 'Close', { duration: 4000 })
    );
  }

  canSetAnyStatus(): boolean {
    if (this.actor?.canSetAnyStatus) {
      return true;
    }
    const role = String(this.actor?.role || '');
    return role === 'Admin' || role === 'Lead' || role === 'Lead Developer';
  }

  isAssignedDeveloper(): boolean {
    const role = String(this.actor?.role || '');
    if (role !== 'Developer' && role !== 'Junior Developer') {
      return false;
    }
    const id = Number(this.actor?.employeeID || 0);
    if (!id) {
      return false;
    }
    return id === Number(this.ticket?.assigneeEmployeeID || 0) || id === Number(this.ticket?.devAssigneeEmployeeID || 0);
  }

  canEditSchedule(): boolean {
    if (!this.ticket) {
      return false;
    }
    if (this.actor?.canAssign) {
      return true;
    }
    const id = Number(this.actor?.employeeID || 0);
    if (!id) {
      return false;
    }
    return (
      id === Number(this.ticket.raisedByEmployeeID || 0) ||
      id === Number(this.ticket.assigneeEmployeeID || 0) ||
      id === Number(this.ticket.devAssigneeEmployeeID || 0)
    );
  }

  nextStatuses(): string[] {
    const current = this.ticket?.statusName;
    if (this.canSetAnyStatus()) {
      return this.statuses.filter((status) => status !== current);
    }
    if (this.isAssignedDeveloper() && current !== 'Closed') {
      const own = ['On Hold', 'Dev Complete', 'Dev In Progress'].filter((status) => status !== current);
      if (current === 'Dev Complete') {
        own.push('Ready for Testing');
      }
      return own;
    }
    return this.moves[current] || [];
  }

  onScheduleStartOrHoursChange(): void {
    if (this.schedule.endManual) {
      return;
    }
    this.recalcScheduleEnd();
  }

  onScheduleEndManual(): void {
    this.schedule.endManual = true;
  }

  recalcScheduleEnd(): void {
    const start = this.schedule.startDate ? new Date(this.schedule.startDate) : null;
    const hours = Number(this.schedule.estimatedHours);
    if (!start || Number.isNaN(start.getTime()) || !hours || hours <= 0) {
      return;
    }
    const daysToAdd = Math.max(0, Math.ceil(hours / 7) - 1);
    this.schedule.endDate = new Date(start.getFullYear(), start.getMonth(), start.getDate() + daysToAdd, 9, 0, 0);
  }

  saveSchedule(): void {
    if (!this.schedule.startDate || !this.schedule.estimatedHours || Number(this.schedule.estimatedHours) <= 0) {
      this.snack.open('Provide both Start Date and Estimated Hours greater than zero.', 'Close', { duration: 4000 });
      return;
    }
    if (!this.schedule.endManual) {
      this.recalcScheduleEnd();
    }
    const start = new Date(this.schedule.startDate);
    const startAt = new Date(start.getFullYear(), start.getMonth(), start.getDate(), 9, 0, 0);
    let endAt = this.schedule.endDate ? new Date(this.schedule.endDate) : null;
    if (endAt && !this.schedule.endManual) {
      const daysToAdd = Math.max(0, Math.ceil(Number(this.schedule.estimatedHours) / 7) - 1);
      endAt = new Date(start.getFullYear(), start.getMonth(), start.getDate() + daysToAdd, 9, 0, 0);
    } else if (endAt) {
      endAt = new Date(endAt.getFullYear(), endAt.getMonth(), endAt.getDate(), 9, 0, 0);
    }
    this.tickets
      .schedule({
        ticketID: this.ticketId,
        startDate: startAt.toISOString(),
        estimatedHours: Number(this.schedule.estimatedHours),
        endDate: endAt ? endAt.toISOString() : null,
        remark: this.schedule.remark,
        recalculateEnd: !this.schedule.endManual
      })
      .subscribe(
        (result) => {
          this.snack.open(result.message, 'Close', { duration: 3000 });
          this.load();
        },
        (error) => this.snack.open(this.tickets.errorMessage(error), 'Close', { duration: 4000 })
      );
  }

  assign(): void {
    this.tickets.assign({ ticketID: this.ticketId, assigneeEmployeeID: Number(this.assigneeId), note: this.note }).subscribe(
      (result) => {
        this.snack.open(result.message, 'Close', { duration: 3000 });
        this.note = '';
        this.load();
      },
      (error) => this.snack.open(this.tickets.errorMessage(error), 'Close', { duration: 4000 })
    );
  }

  move(toStatus: string): void {
    this.tickets.status({ ticketID: this.ticketId, toStatus, remark: this.statusRemark, correct: this.canSetAnyStatus(), assigneeEmployeeID: Number(this.assigneeId) || 0 }).subscribe(
      () => {
        this.statusRemark = '';
        this.load();
      },
      (error) => this.snack.open(this.tickets.errorMessage(error), 'Close', { duration: 4000 })
    );
  }

  correctMove(): void {
    this.tickets.status({ ticketID: this.ticketId, toStatus: this.correctStatus, remark: this.statusRemark, correct: true, assigneeEmployeeID: Number(this.assigneeId) || 0 }).subscribe(
      (result) => {
        this.snack.open(result?.message || 'Status updated.', 'Close', { duration: 3000 });
        this.statusRemark = '';
        this.load();
      },
      (error) => this.snack.open(this.tickets.errorMessage(error), 'Close', { duration: 4000 })
    );
  }

  addRemark(): void {
    this.tickets.remark(this.remark, this.ticketId).subscribe(
      () => {
        this.remark = '';
        this.load();
      },
      (error) => this.snack.open(this.tickets.errorMessage(error), 'Close', { duration: 4000 })
    );
  }

  savePriority(): void {
    this.tickets.priority({ ticketID: this.ticketId, priorityName: this.priorityName, reason: this.priorityReason }).subscribe(
      (result) => {
        this.snack.open(result.message, 'Close', { duration: 3000 });
        this.load();
      },
      (error) => this.snack.open(this.tickets.errorMessage(error), 'Close', { duration: 4000 })
    );
  }

  onFile(event: any): void {
    const file = event?.target?.files?.[0];
    if (!file) {
      return;
    }
    if (!isAllowedUploadFileName(file.name)) {
      this.snack.open(UPLOAD_ALLOWED_HINT, 'Close', { duration: 4000 });
      if (event?.target) {
        event.target.value = '';
      }
      return;
    }
    this.tickets.upload(this.ticketId, file).subscribe(
      () => this.load(),
      (error) => this.snack.open(this.tickets.errorMessage(error), 'Close', { duration: 4000 })
    );
  }

  fileUrl(id: number): string {
    return this.tickets.attachmentUrl(id);
  }

  onTime(row: any): boolean {
    return row.onTime === true || row.onTime === 1;
  }

  isRealEmail(email: any): boolean {
    const value = String(email || '').trim();
    if (!value) {
      return false;
    }
    return value.toLowerCase().indexOf('@ecoticket.local') < 0;
  }

  private toDateValue(value: any): Date | null {
    if (!value) {
      return null;
    }
    const date = new Date(value);
    if (Number.isNaN(date.getTime())) {
      return null;
    }
    return date;
  }
}
