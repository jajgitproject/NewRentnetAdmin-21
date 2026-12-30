// @ts-nocheck
import { Component, OnInit } from '@angular/core';
import { FormControl } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { HttpErrorResponse } from '@angular/common/http';
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import moment from 'moment';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { EventDeligationBookingMISService } from './eventDeligationBookingMIS.service';
import { EventDeligationBookingMISRow, SearchCriteria } from './eventDeligationBookingMIS.model';
import { GeneralService } from '../general/general.service';
import { CustomerDropDown } from '../customer/customerDropDown.model';
import { OrganizationalEntityDropDown } from '../organizationalEntity/organizationalEntityDropDown.model';
import { CityDropDown } from '../city/cityDropDown.model';

@Component({
  standalone: false,
  selector: 'app-event-deligation-booking-mis',
  templateUrl: './eventDeligationBookingMIS.component.html',
  styleUrls: ['./eventDeligationBookingMIS.component.sass'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})
export class EventDeligationBookingMISComponent implements OnInit {
  private readonly autocompleteMinLength = 3;
  columnHeaders: Record<string, string> = {
    bookingNo: 'Booking_No',
    dutySlipNo: 'Duty_Slip_No',
    bookingType: 'Booking Type',
    serviceLocation: 'Service_Location',
    pickupDate: 'Pick_up_Date',
    pickupTime: 'Pickup_Time',
    city: 'City',
    dutyType: 'Duty Type',
    package: 'Package',
    pickupPlace: 'Pickup_Place',
    guestName: 'Guest_name',
    customerName: 'Customer_name',
    carBooked: 'Car_Booked',
    carNo: 'Car_no',
    driverName: 'Driver_name',
    driverMobileNo: 'Driver Mobile No',
    dropLocation: 'Drop_Location',
    specialInstructions: 'Special_instructions',
    guestMobile: 'Guest_Mobile',
    reportGeneratedDateTime: 'Report Generated Date & Time'
  };

  baseDisplayedColumns = Object.keys(this.columnHeaders);
  displayedColumns: string[] = [...this.baseDisplayedColumns];
  columnWidths: Record<string, number> = {};
  dataSource: EventDeligationBookingMISRow[] | null = null;
  PageNumber = 0;
  exporting = false;
  IsKAMRole = false;

  SearchFromDate: string = '';
  SearchToDate: string = '';
  SearchCustomer: FormControl = new FormControl();
  SearchDispatchLocation: FormControl = new FormControl();
  SearchCity: FormControl = new FormControl();
  SearchBookingType: FormControl = new FormControl();
  readonly bookingTypeOptions = ['Event', 'Delegation', 'Both'];

  CustomerList: CustomerDropDown[] = [];
  DispatchLocationList: OrganizationalEntityDropDown[] = [];
  CityList: CityDropDown[] = [];
  filteredCustomerOptions: Observable<CustomerDropDown[]>;
  filteredDispatchLocationOptions: Observable<OrganizationalEntityDropDown[]>;
  filteredCityOptions: Observable<CityDropDown[]>;

  constructor(
    private eventDeligationBookingMISService: EventDeligationBookingMISService,
    private generalService: GeneralService,
    private snackBar: MatSnackBar
  ) {}

  ngOnInit(): void {
    this.IsKAMRole = localStorage.getItem('isThisAKeyAccountManagerRole') === 'true';
    this.initCustomers();
    this.initDispatchLocations();
    this.initCities();
  }

  refresh(): void {
    this.SearchFromDate = '';
    this.SearchToDate = '';
    this.SearchCustomer.setValue('');
    this.SearchDispatchLocation.setValue('');
    this.SearchCity.setValue('');
    this.SearchBookingType.setValue('');
    this.PageNumber = 0;
    this.dataSource = null;
    this.columnWidths = {};
  }

  SearchData(): void {
    const validationError = this.searchValidationError();
    if (validationError) {
      this.showNotification('snackbar-danger', validationError, 'bottom', 'center');
      return;
    }
    this.PageNumber = 0;
    this.loadData();
  }

  loadData(): void {
    const criteria = this.buildSearchCriteria();
    this.eventDeligationBookingMISService.getTableData(criteria, this.PageNumber).subscribe(
      (data) => {
        const rows = Array.isArray(data) ? data : [];
        this.dataSource = rows;
        this.updateColumnWidths(rows);
      },
      (error: HttpErrorResponse) => {
        this.dataSource = [];
        this.columnWidths = {};
        this.showNotification('snackbar-danger', this.readErrorMessage(error), 'bottom', 'center');
      }
    );
  }

  exportCsv(): void {
    if (this.exporting) {
      return;
    }

    const validationError = this.searchValidationError();
    if (validationError) {
      this.showNotification('snackbar-danger', validationError, 'bottom', 'center');
      return;
    }

    this.exporting = true;
    const searchCriteria = this.buildSearchCriteria();
    this.eventDeligationBookingMISService.exportCsv(searchCriteria).subscribe(
      (response) => {
        this.exporting = false;
        const blob = response?.body;
        if (!blob || blob.size === 0) {
          this.showNotification('snackbar-danger', 'Export file is empty.', 'bottom', 'center');
          return;
        }

        const contentType = (blob.type || '').toLowerCase();
        if (contentType.includes('application/json') || contentType.includes('text/plain')) {
          blob.text().then((text) => {
            let message = 'Export failed.';
            try {
              const parsed = JSON.parse(text || '{}');
              message = parsed.message || parsed.Message || message;
            } catch {
              if (text && text.trim()) {
                message = text.trim();
              }
            }
            this.showNotification('snackbar-danger', message, 'bottom', 'center');
          });
          return;
        }

        const header = response.headers?.get('content-disposition') || '';
        const match = /filename=\"?([^\";]+)\"?/i.exec(header);
        const fileName =
          match?.[1] || `Event_Deligation_Booking_MIS_${moment().format('YYYYMMDD_HHmmss')}.csv`;
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
        this.showNotification('snackbar-success', 'CSV downloaded', 'bottom', 'center');
      },
      (error) => {
        this.exporting = false;
        this.showNotification('snackbar-danger', this.readErrorMessage(error), 'bottom', 'center');
      }
    );
  }

  NextCall(): void {
    if (this.dataSource?.length > 0) {
      this.PageNumber++;
      this.loadData();
    }
  }

  PreviousCall(): void {
    if (this.PageNumber > 0) {
      this.PageNumber--;
      this.loadData();
    }
  }

  getCellDisplayValue(row: EventDeligationBookingMISRow, column: string): string {
    const value = row?.[column];
    return value == null || value === '' ? '—' : String(value);
  }

  getColumnWidth(columnId: string): string {
    const width = this.columnWidths[columnId];
    return width ? `${width}px` : 'auto';
  }

  private updateColumnWidths(rows: EventDeligationBookingMISRow[]): void {
    const padding = 32;
    const minWidth = 88;
    const maxWidth = 360;
    const charPx = 7.2;
    const widths: Record<string, number> = {};

    for (const column of this.displayedColumns) {
      const header = this.columnHeaders[column] || column;
      let maxLen = header.length;
      for (const row of rows) {
        maxLen = Math.max(maxLen, this.getCellDisplayValue(row, column).length);
      }
      const floor = this.getColumnMinWidth(column);
      widths[column] = Math.min(maxWidth, Math.max(floor, minWidth, Math.ceil(maxLen * charPx + padding)));
    }

    this.columnWidths = widths;
  }

  private getColumnMinWidth(column: string): number {
    switch (column) {
      case 'bookingNo':
      case 'dutySlipNo':
      case 'bookingType':
      case 'pickupDate':
      case 'pickupTime':
        return 100;
      case 'serviceLocation':
      case 'customerName':
      case 'guestName':
      case 'city':
      case 'driverName':
        return 130;
      case 'specialInstructions':
      case 'pickupPlace':
      case 'dropLocation':
        return 180;
      case 'reportGeneratedDateTime':
        return 200;
      default:
        return 110;
    }
  }

  private buildSearchCriteria(): SearchCriteria {
    return {
      UserID: this.generalService.getUserID(),
      ShowAllLocation: null,
      SearchFromDate:
        this.SearchFromDate !== '' ? moment(this.SearchFromDate).format('MMM DD yyyy') : '',
      SearchToDate: this.SearchToDate !== '' ? moment(this.SearchToDate).format('MMM DD yyyy') : '',
      SearchCustomer: this.SearchCustomer?.value || '',
      SearchDispatchLocation: this.SearchDispatchLocation?.value || '',
      SearchCity: this.SearchCity?.value || '',
      SearchBookingType: this.SearchBookingType?.value || '',
      PageNumber: this.PageNumber
    };
  }

  private searchValidationError(): string | null {
    const dateError = this.pickupDateError();
    if (dateError) {
      return dateError;
    }
    const bookingType = (this.SearchBookingType?.value || '').trim();
    if (!bookingType) {
      return 'Booking Type is required.';
    }
    if (!this.bookingTypeOptions.includes(bookingType)) {
      return 'Please select a valid Booking Type (Event, Delegation, or Both).';
    }
    return null;
  }

  private pickupDateError(): string | null {
    if (!this.SearchFromDate) {
      return 'Pickup Date From is required.';
    }
    const from = moment(this.SearchFromDate);
    if (!from.isValid()) {
      return 'Please enter a valid Pickup Date From.';
    }
    if (this.SearchToDate) {
      const to = moment(this.SearchToDate);
      if (to.isValid() && to.isBefore(from, 'day')) {
        return 'Pickup Date To cannot be earlier than Pickup Date From.';
      }
    }
    return null;
  }

  private initCustomers(): void {
    this.eventDeligationBookingMISService
      .GetCustomerByKAMForDutyRegister(this.IsKAMRole)
      .subscribe((data) => {
        this.CustomerList = data || [];
        this.filteredCustomerOptions = this.SearchCustomer.valueChanges.pipe(
          startWith(''),
          map((value) => this.filterCustomers(value || ''))
        );
      });
  }

  private initDispatchLocations(): void {
    this.eventDeligationBookingMISService
      .GetLocationDropDownForDutyRegister(this.IsKAMRole)
      .subscribe((data) => {
        this.DispatchLocationList = data || [];
        this.filteredDispatchLocationOptions = this.SearchDispatchLocation.valueChanges.pipe(
          startWith(''),
          map((value) => this.filterDispatchLocations(value || ''))
        );
      });
  }

  private initCities(): void {
    this.generalService.GetCitiessAll().subscribe((data) => {
      this.CityList = data || [];
      this.filteredCityOptions = this.SearchCity.valueChanges.pipe(
        startWith(''),
        map((value) => this.filterCities(value || ''))
      );
    });
  }

  private filterCustomers(value: string): CustomerDropDown[] {
    return this.filterAutocompleteOptions(
      value,
      this.CustomerList,
      (item) => item?.customerName
    );
  }

  private filterDispatchLocations(value: string): OrganizationalEntityDropDown[] {
    return this.filterAutocompleteOptions(
      value,
      this.DispatchLocationList,
      (item) => item?.organizationalEntityName
    );
  }

  private filterCities(value: string): CityDropDown[] {
    return this.filterAutocompleteOptions(value, this.CityList, (item) => item?.geoPointName);
  }

  private readErrorMessage(error: unknown): string {
    if (typeof error === 'string' && error.trim()) {
      return error.trim();
    }
    const anyError = error as { error?: { message?: string; Message?: string }; message?: string };
    const bodyMessage = anyError?.error?.message || anyError?.error?.Message;
    if (typeof bodyMessage === 'string' && bodyMessage.trim()) {
      return bodyMessage.trim();
    }
    if (typeof anyError?.message === 'string' && anyError.message.trim()) {
      return anyError.message.trim();
    }
    return 'Search failed.';
  }

  private filterAutocompleteOptions<T>(
    value: string,
    items: T[],
    getLabel: (item: T) => string | undefined
  ): T[] {
    const trimmed = (value || '').trim();
    if (trimmed.length < this.autocompleteMinLength) {
      return [];
    }

    const filterValue = trimmed.toLowerCase();
    return (items || []).filter((item) => {
      const label = getLabel(item);
      return label && label.toLowerCase().includes(filterValue);
    });
  }

  private showNotification(colorName: string, message: string, verticalPosition: string, horizontalPosition: string): void {
    this.snackBar.open(message, '', {
      duration: 4000,
      panelClass: colorName,
      verticalPosition: verticalPosition as any,
      horizontalPosition: horizontalPosition as any
    });
  }
}