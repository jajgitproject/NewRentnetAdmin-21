// @ts-nocheck
import { Component, ElementRef, OnInit, ViewChild } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { MatDialog } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Subscription } from 'rxjs';
import { MAT_DATE_LOCALE } from '@angular/material/core';
import { MatMenuTrigger } from '@angular/material/menu';
import { GeneralService } from '../general/general.service';
import { FormControl } from '@angular/forms';
import { OnHoldReasonService } from './onHoldReason.service';
import { FormDialogComponent } from './dialogs/form-dialog/form-dialog.component';
import { DeleteDialogComponent } from './dialogs/delete/delete.component';
import { OnHoldReason } from './onHoldReason.model';

@Component({
  standalone: false,
  selector: 'app-onholdreason',
  templateUrl: './onHoldReason.component.html',
  styleUrls: ['./onHoldReason.component.sass'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }],
})
export class OnHoldReasonComponent implements OnInit {
  displayedColumns = ['onHoldReason', 'status', 'actions'];
  dataSource: OnHoldReason[] | null;
  onHoldReasonID: number;
  advanceTable: OnHoldReason | null;
  SearchOnHoldReason: string = '';
  SearchActivationStatus: boolean = true;
  PageNumber: number = 0;
  sortingData: number;
  sortType: string;
  search: FormControl = new FormControl();
  selectedFilter: string = 'search';
  searchTerm: any = '';

  constructor(
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public onHoldReasonService: OnHoldReasonService,
    private snackBar: MatSnackBar,
    public _generalService: GeneralService
  ) {}

  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  @ViewChild('filter', { static: true }) filter: ElementRef;
  @ViewChild(MatMenuTrigger) contextMenu: MatMenuTrigger;
  contextMenuPosition = { x: '0px', y: '0px' };

  ngOnInit() {
    this.loadData();
    this.SubscribeUpdateService();
  }

  refresh() {
    this.selectedFilter = 'search';
    this.searchTerm = '';
    this.SearchOnHoldReason = '';
    this.SearchActivationStatus = true;
    this.PageNumber = 0;
    this.loadData();
  }

  addNew() {
    this.dialog.open(FormDialogComponent, {
      data: {
        advanceTable: this.advanceTable,
        action: 'add',
      },
    });
  }

  editCall(row) {
    this.onHoldReasonID = row.id;
    this.dialog.open(FormDialogComponent, {
      data: {
        advanceTable: row,
        action: 'edit',
      },
    });
  }

  deleteItem(row) {
    this.onHoldReasonID = row.id;
    this.dialog.open(DeleteDialogComponent, {
      data: row,
    });
  }

  shouldShowDeleteButton(item: any): boolean {
    return item.activationStatus !== false;
  }

  public Filter() {
    this.PageNumber = 0;
    this.loadData();
  }

  onBackPress(event) {
    if (event.keyCode === 8) {
      this.loadData();
    }
  }

  public loadData() {
    switch (this.selectedFilter) {
      case 'onHoldReason':
        this.SearchOnHoldReason = this.searchTerm;
        break;
      default:
        this.searchTerm = '';
        break;
    }
    this.onHoldReasonService
      .getTableData(
        this.SearchOnHoldReason,
        this.SearchActivationStatus,
        this.PageNumber
      )
      .subscribe(
        (data) => {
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
      panelClass: colorName,
    });
  }

  onContextMenu(event: MouseEvent, item: OnHoldReason) {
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
    this.subscriptionName = this._generalService
      .getUpdate()
      .subscribe((message) => {
        this.messageReceived = message.text;
        this.MessageArray = this.messageReceived.split(':');
        if (this.MessageArray.length == 3) {
          if (this.MessageArray[0] == 'OnHoldReasonCreate') {
            if (this.MessageArray[1] == 'OnHoldReasonView') {
              if (this.MessageArray[2] == 'Success') {
                this.refresh();
                this.showNotification(
                  'snackbar-success',
                  'On Hold Reason Created...!!!',
                  'bottom',
                  'center'
                );
              }
            }
          } else if (this.MessageArray[0] == 'OnHoldReasonUpdate') {
            if (this.MessageArray[1] == 'OnHoldReasonView') {
              if (this.MessageArray[2] == 'Success') {
                this.refresh();
                this.showNotification(
                  'snackbar-success',
                  'On Hold Reason Updated...!!!',
                  'bottom',
                  'center'
                );
              }
            }
          } else if (this.MessageArray[0] == 'OnHoldReasonDelete') {
            if (this.MessageArray[1] == 'OnHoldReasonView') {
              if (this.MessageArray[2] == 'Success') {
                this.refresh();
                this.showNotification(
                  'snackbar-success',
                  'On Hold Reason Deleted...!!!',
                  'bottom',
                  'center'
                );
              }
            }
          } else if (this.MessageArray[0] == 'OnHoldReasonAll') {
            if (this.MessageArray[1] == 'OnHoldReasonView') {
              if (this.MessageArray[2] == 'Failure') {
                this.refresh();
                this.showNotification(
                  'snackbar-danger',
                  'Operation Failed.....!!!',
                  'bottom',
                  'center'
                );
              }
            }
          } else if (this.MessageArray[0] == 'DataNotFound') {
            if (this.MessageArray[1] == 'DuplicacyError') {
              if (this.MessageArray[2] == 'Failure') {
                this.refresh();
                this.showNotification(
                  'snackbar-danger',
                  'Duplicate Value Found.....!!!',
                  'bottom',
                  'center'
                );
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
    this.onHoldReasonService
      .getTableDataSort(
        this.SearchOnHoldReason,
        this.SearchActivationStatus,
        this.PageNumber,
        coloumName.active,
        this.sortType
      )
      .subscribe(
        (data) => {
          this.dataSource = data;
        },
        (error: HttpErrorResponse) => {
          this.dataSource = null;
        }
      );
  }
}