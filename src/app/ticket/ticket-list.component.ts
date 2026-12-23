// @ts-nocheck
import { Component, OnInit } from '@angular/core';
import { PageEvent } from '@angular/material/paginator';
import { MatSnackBar } from '@angular/material/snack-bar';
import { TicketService } from './ticket.service';

@Component({
  standalone: false,
  selector: 'app-ticket-list',
  templateUrl: './ticket-list.component.html'
})
export class TicketListComponent implements OnInit {
  actor: any = {};
  rows: any[] = [];
  pagedRows: any[] = [];
  applications: any[] = [];
  types: any[] = [];
  assigneeUsers: any[] = [];
  selectedIds: number[] = [];
  showBulkAssign = false;
  bulkAssigneeId = '';
  bulkNote = '';
  readonly pageSize = 25;
  readonly pageSizeOptions = [25];
  pageIndex = 0;
  filters: any = {
    status: [],
    priority: '',
    ticketType: '',
    ticketNo: '',
    openFrom: null,
    openTo: null,
    closeFrom: null,
    closeTo: null,
    reopenedMoreThanOnce: false,
    lateOnly: false,
    applicationId: '',
    assigneeEmployeeId: [],
    assigneeName: ''
  };
  statuses = ['New', 'Assigned', 'Dev In Progress', 'Dev Complete', 'Ready for Testing', 'Testing In Progress', 'On Hold', 'Resolved', 'Closed', 'Reopened'];

  constructor(private tickets: TicketService, private snack: MatSnackBar) {}

  ngOnInit(): void {
    this.tickets.context().subscribe(
      (actor) => (this.actor = actor || {}),
      (error) => this.snack.open(this.tickets.errorMessage(error), 'Close', { duration: 4000 })
    );
    this.tickets.masters().subscribe(
      (data) => {
        this.applications = (data?.applications || []).filter((item) => this.tickets.isActive(item));
        this.types = (data?.types || []).filter((item) => this.tickets.isActive(item));
      },
      (error) => this.snack.open(this.tickets.errorMessage(error), 'Close', { duration: 4000 })
    );
    this.tickets.assigneeUsers().subscribe(
      (data) => (this.assigneeUsers = data?.rows || []),
      () => (this.assigneeUsers = [])
    );
    this.search();
  }

  search(): void {
    const statuses = Array.isArray(this.filters.status) ? this.filters.status : [];
    const assignees = Array.isArray(this.filters.assigneeEmployeeId) ? this.filters.assigneeEmployeeId : [];
    const payload = {
      ...this.filters,
      status: statuses.join(','),
      assigneeEmployeeId: assignees.join(','),
      openFrom: this.toApiDate(this.filters.openFrom),
      openTo: this.toApiDate(this.filters.openTo),
      closeFrom: this.toApiDate(this.filters.closeFrom),
      closeTo: this.toApiDate(this.filters.closeTo)
    };
    this.tickets.list(payload).subscribe(
      (data) => {
        if (data && data.ok === false) {
          this.snack.open(data.message, 'Close', { duration: 4000 });
          return;
        }
        this.rows = data?.rows || [];
        this.selectedIds = [];
        this.pageIndex = 0;
        this.applyPage();
      },
      (error) => this.snack.open(this.tickets.errorMessage(error), 'Close', { duration: 4000 })
    );
  }

  reset(): void {
    this.filters = {
      status: [],
      priority: '',
      ticketType: '',
      ticketNo: '',
      openFrom: null,
      openTo: null,
      closeFrom: null,
      closeTo: null,
      reopenedMoreThanOnce: false,
      lateOnly: false,
      applicationId: '',
      assigneeEmployeeId: [],
      assigneeName: ''
    };
    this.search();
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

  onPage(event: PageEvent): void {
    this.pageIndex = event.pageIndex;
    this.applyPage();
  }

  private applyPage(): void {
    const maxPage = Math.max(0, Math.ceil(this.rows.length / this.pageSize) - 1);
    if (this.pageIndex > maxPage) {
      this.pageIndex = maxPage;
    }
    const start = this.pageIndex * this.pageSize;
    this.pagedRows = this.rows.slice(start, start + this.pageSize);
  }

  mark(row: any): string {
    if (row.latestOnTime === true || row.latestOnTime === 1) {
      return 'On time';
    }
    if (row.latestOnTime === false || row.latestOnTime === 0) {
      return 'Late';
    }
    return '';
  }

  isRealEmail(email: any): boolean {
    const value = String(email || '').trim();
    if (!value) {
      return false;
    }
    return value.toLowerCase().indexOf('@ecoticket.local') < 0;
  }

  isSelected(id: number): boolean {
    return this.selectedIds.indexOf(Number(id)) >= 0;
  }

  toggleRow(id: number, checked: boolean): void {
    const value = Number(id);
    if (checked) {
      if (!this.isSelected(value)) {
        this.selectedIds = this.selectedIds.concat([value]);
      }
      return;
    }
    this.selectedIds = this.selectedIds.filter((item) => item !== value);
  }

  allPageSelected(): boolean {
    if (!this.pagedRows.length) {
      return false;
    }
    return this.pagedRows.every((row) => this.isSelected(row.ticketID));
  }

  togglePage(checked: boolean): void {
    const pageIds = this.pagedRows.map((row) => Number(row.ticketID));
    if (checked) {
      const merged = this.selectedIds.concat(pageIds);
      this.selectedIds = merged.filter((id, index) => merged.indexOf(id) === index);
      return;
    }
    this.selectedIds = this.selectedIds.filter((id) => pageIds.indexOf(id) < 0);
  }

  openBulkAssign(): void {
    if (!this.actor?.canAssign) {
      return;
    }
    if (!this.selectedIds.length) {
      this.snack.open('Select at least one ticket.', 'Close', { duration: 3000 });
      return;
    }
    this.showBulkAssign = true;
    this.bulkAssigneeId = '';
    this.bulkNote = '';
  }

  cancelBulkAssign(): void {
    this.showBulkAssign = false;
    this.bulkAssigneeId = '';
    this.bulkNote = '';
  }

  confirmBulkAssign(): void {
    if (!this.bulkAssigneeId) {
      this.snack.open('Choose an assignee.', 'Close', { duration: 3000 });
      return;
    }
    this.tickets
      .bulkAssign({
        ticketIDs: this.selectedIds,
        assigneeEmployeeID: Number(this.bulkAssigneeId),
        note: this.bulkNote
      })
      .subscribe(
        (result) => {
          this.snack.open(result?.message || 'Bulk assign finished.', 'Close', { duration: 4000 });
          this.cancelBulkAssign();
          this.search();
        },
        (error) => this.snack.open(this.tickets.errorMessage(error), 'Close', { duration: 4000 })
      );
  }
}
