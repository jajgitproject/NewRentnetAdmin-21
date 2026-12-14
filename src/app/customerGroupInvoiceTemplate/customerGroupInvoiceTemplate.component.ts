// @ts-nocheck
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subscription } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { MatMenu, MatMenuTrigger } from '@angular/material/menu';
import { GeneralService } from '../general/general.service';
import { FormDialogComponent } from './dialogs/form-dialog/form-dialog.component';
import { DeleteDialogComponent } from './dialogs/delete/delete.component';
import { FormControl } from '@angular/forms';
import { CustomerGroupInvoiceTemplate } from './customerGroupInvoiceTemplate.model';
import { CustomerGroupInvoiceTemplateService } from './customerGroupInvoiceTemplate.service';
import { ActivatedRoute } from '@angular/router';
import { InvoiceTemplateDropDown } from '../invoiceTemplate/invoiceTemplateDropDown.model';

@Component({
  standalone: false,
  selector: 'app-customerGroupInvoiceTemplate',
  templateUrl: './customerGroupInvoiceTemplate.component.html',
  styleUrls: ['./customerGroupInvoiceTemplate.component.sass'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})
export class CustomerGroupInvoiceTemplateComponent implements OnInit {
  displayedColumns = ['invoiceTemplateName', 'startDate', 'endDate', 'status', 'actions'];
  dataSource: CustomerGroupInvoiceTemplate[] | null;
  advanceTable: CustomerGroupInvoiceTemplate | null;
  SearchActivationStatus: boolean = true;
  PageNumber: number = 0;
  sortingData: number;
  sortType: string;
  search: FormControl = new FormControl();
  customerGroup_Name: any;
  customerGroup_ID: any;
  searchTerm: any = '';
  selectedFilter: string = 'search';
  filteredInvoiceTemplateOptions;
  public InvoiceTemplateList?: InvoiceTemplateDropDown[] = [];
  invoiceTemplateName = new FormControl();

  constructor(
    public route: ActivatedRoute,
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public customerGroupInvoiceTemplateService: CustomerGroupInvoiceTemplateService,
    private snackBar: MatSnackBar,
    public _generalService: GeneralService
  ) {}

  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  @ViewChild('filter', { static: true }) filter: ElementRef;
  @ViewChild(MatMenuTrigger) contextMenu: MatMenuTrigger;
  contextMenuPosition = { x: '0px', y: '0px' };

  ngOnInit() {
    this.route.queryParams.subscribe(paramsData => {
      const encryptedCustomerGroupID = paramsData.CustomerGroupID;
      const encryptedCustomerGroupName = paramsData.CustomerGroupName;

      if (encryptedCustomerGroupID && encryptedCustomerGroupName) {
        this.customerGroup_ID = this._generalService.decrypt(decodeURIComponent(encryptedCustomerGroupID));
        this.customerGroup_Name = this._generalService.decrypt(decodeURIComponent(encryptedCustomerGroupName));
        this.loadData();
      }
    });
    this.InitInvoice();
    this.SubscribeUpdateService();
  }

  InitInvoice() {
    this._generalService.getInvoice().subscribe(
      data => {
        this.InvoiceTemplateList = data || [];
        this.filteredInvoiceTemplateOptions = this.invoiceTemplateName.valueChanges.pipe(
          startWith(''),
          map(value => this._filterInvoice(value || ''))
        );
      },
      () => {
        this.InvoiceTemplateList = [];
      }
    );
  }

  private _filterInvoice(value: string): any {
    const filterValue = value.toLowerCase();
    if (!value || value.length < 3) {
      return [];
    }
    return (this.InvoiceTemplateList || []).filter(customer => {
      return customer.invoiceTemplateName.toLowerCase().indexOf(filterValue) === 0;
    });
  }

  refresh() {
    this.invoiceTemplateName.setValue('');
    this.SearchActivationStatus = true;
    this.PageNumber = 0;
    this.searchTerm = '';
    this.selectedFilter = 'search';
    this.loadData();
  }

  addNew() {
    this.dialog.open(FormDialogComponent, {
      data: {
        advanceTable: this.advanceTable,
        action: 'add',
        CustomerGroupID: this.customerGroup_ID,
        CustomerGroupName: this.customerGroup_Name
      }
    });
  }

  editCall(row) {
    this.dialog.open(FormDialogComponent, {
      data: {
        advanceTable: row,
        action: 'edit',
        CustomerGroupID: this.customerGroup_ID,
        CustomerGroupName: this.customerGroup_Name
      }
    });
  }

  deleteItem(row) {
    this.dialog.open(DeleteDialogComponent, {
      data: row
    });
  }

  onBackPress(event) {
    if (event.keyCode === 8) {
      this.loadData();
    }
  }

  shouldShowDeleteButton(item: any): boolean {
    return item.activationStatus !== false;
  }

  public Filter() {
    this.PageNumber = 0;
    this.loadData();
  }

  public loadData() {
    switch (this.selectedFilter) {
      case 'invoiceTemplateName':
        this.invoiceTemplateName.setValue(this.searchTerm);
        break;
      default:
        this.searchTerm = '';
        break;
    }
    this.customerGroupInvoiceTemplateService
      .getTableData(this.customerGroup_ID, this.invoiceTemplateName.value, this.SearchActivationStatus, this.PageNumber)
      .subscribe(
        data => {
          this.dataSource = data;
        },
        (error: HttpErrorResponse) => {
          this.dataSource = null;
        }
      );
  }

  showNotification(colorName, text, placementFrom, placementAlign) {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName
    });
  }

  onContextMenu(event: MouseEvent, item: CustomerGroupInvoiceTemplate) {
    event.preventDefault();
    this.contextMenuPosition.x = event.clientX + 'px';
    this.contextMenuPosition.y = event.clientY + 'px';
    this.contextMenu.menuData = { item: item };
    this.contextMenu.menu.focusFirstItem('mouse');
    this.contextMenu.openMenu();
  }

  NextCall() {
    if (this.dataSource?.length > 0) {
      this.PageNumber++;
      this.loadData();
    }
  }

  PreviousCall() {
    if (this.PageNumber > 0) {
      this.PageNumber--;
      this.loadData();
    }
  }

  public SearchData() {
    this.loadData();
  }

  messageReceived: string;
  MessageArray: string[] = [];
  private subscriptionName: Subscription;

  SubscribeUpdateService() {
    this.subscriptionName = this._generalService.getUpdate().subscribe(message => {
      this.messageReceived = message.text;
      this.MessageArray = this.messageReceived.split(':');
      if (this.MessageArray.length == 3) {
        if (this.MessageArray[0] == 'CustomerGroupInvoiceTemplateCreate') {
          if (this.MessageArray[1] == 'CustomerGroupInvoiceTemplateView') {
            if (this.MessageArray[2] == 'Success') {
              this.refresh();
              this.showNotification('snackbar-success', 'Customer Group Invoice Template Created...!!!', 'bottom', 'center');
            }
          }
        } else if (this.MessageArray[0] == 'CustomerGroupInvoiceTemplateUpdate') {
          if (this.MessageArray[1] == 'CustomerGroupInvoiceTemplateView') {
            if (this.MessageArray[2] == 'Success') {
              this.refresh();
              this.showNotification('snackbar-success', 'Customer Group Invoice Template Updated...!!!', 'bottom', 'center');
            }
          }
        } else if (this.MessageArray[0] == 'CustomerGroupInvoiceTemplateDelete') {
          if (this.MessageArray[1] == 'CustomerGroupInvoiceTemplateView') {
            if (this.MessageArray[2] == 'Success') {
              this.refresh();
              this.showNotification('snackbar-success', 'Customer Group Invoice Template Deleted...!!!', 'bottom', 'center');
            }
          }
        } else if (this.MessageArray[0] == 'CustomerGroupInvoiceTemplateAll') {
          if (this.MessageArray[1] == 'CustomerGroupInvoiceTemplateView') {
            if (this.MessageArray[2] == 'Failure') {
              this.refresh();
              this.showNotification('snackbar-danger', 'Operation Failed.....!!!', 'bottom', 'center');
            }
          }
        } else if (this.MessageArray[0] == 'DataNotFound') {
          if (this.MessageArray[1] == 'DuplicacyError') {
            if (this.MessageArray[2] == 'Failure') {
              this.refresh();
              this.showNotification('snackbar-danger', 'Duplicate Value Found.....!!!', 'bottom', 'center');
            }
          }
        }
      }
    });
  }

  SortingData(coloumName: any) {
    if (this.sortingData == 1) {
      this.sortingData = 0;
      this.sortType = 'Ascending';
    } else {
      this.sortingData = 1;
      this.sortType = 'Descending';
    }
    this.customerGroupInvoiceTemplateService
      .getTableDataSort(
        this.customerGroup_ID,
        this.invoiceTemplateName.value,
        this.SearchActivationStatus,
        this.PageNumber,
        coloumName.active,
        this.sortType
      )
      .subscribe(
        data => {
          this.dataSource = data;
        },
        (error: HttpErrorResponse) => {
          this.dataSource = null;
        }
      );
  }
}