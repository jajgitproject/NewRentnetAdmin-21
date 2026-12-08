// @ts-nocheck
import { ChangeDetectorRef, Component, ElementRef, Inject, Input, OnInit, ViewChild } from '@angular/core';
import { ReservationLocationTransferLogService } from './reservationLocationTransferLog.service';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { MAT_DIALOG_DATA, MatDialog, MatDialogRef } from '@angular/material/dialog';
import { MatPaginator } from '@angular/material/paginator';
import { MatSort } from '@angular/material/sort';
import { ReservationLocationTransferLogModel } from './reservationLocationTransferLog.model';
import { DataSource } from '@angular/cdk/collections';
import { MatSnackBar } from '@angular/material/snack-bar';
import { BehaviorSubject, fromEvent, merge, Observable, Subscription } from 'rxjs';
import { map } from 'rxjs/operators';
import { DateAdapter, MAT_DATE_LOCALE } from '@angular/material/core';
import { MatMenu, MatMenuTrigger } from '@angular/material/menu';
import { SelectionModel } from '@angular/cdk/collections';
import { GeneralService } from '../general/general.service';
import { MyUploadComponent } from '../myupload/myupload.component';
import { FormDialogComponent } from '../reservationLocationTransferLog/dialogs/form-dialog/form-dialog.component';
import { DeleteDialogCityComponent } from '../dashboard/city-master/dialogscity/delete-city/delete-city.component';
import { DeleteDialogComponent } from './dialogs/delete/delete.component';
import { FormControl } from '@angular/forms';
@Component({
  standalone: false,
  selector: 'app-reservationLocationTransferLog',
  templateUrl: './reservationLocationTransferLog.component.html',
  styleUrls: ['./reservationLocationTransferLog.component.sass'],
  providers: [{ provide: MAT_DATE_LOCALE, useValue: 'en-GB' }]
})
export class ReservationLocationTransferLogComponent implements OnInit {
  @Input() advanceTableRLT
  @Input() reservationID;

  displayedColumns = [
    'ReservationLocationTransferLog',
    'status',
    'actions'
  ];
  dataSource: ReservationLocationTransferLogModel[] = [];
  historyLoading = true;
  historyLoadError = '';
  bankID: number;
  advanceTable: ReservationLocationTransferLogModel | null;
  SearchReservationLocationTransferLog: string = '';
  SearchActivationStatus : boolean=true;
  PageNumber: number = 0;
  activation: string;
  sortingData: number;
  sortType: string;
  search : FormControl = new FormControl();
  selectedFilter: string = 'search';
  searchTerm: any = '';
  ReservationID: number;
  dialogTitle: string;

  constructor(
    public dialogRef: MatDialogRef<ReservationLocationTransferLogComponent>,
    public httpClient: HttpClient,
    public dialog: MatDialog,
    public reservationLocationTransferLogService: ReservationLocationTransferLogService,
    private snackBar: MatSnackBar,
    public _generalService: GeneralService,
    private cdr: ChangeDetectorRef,
    @Inject(MAT_DIALOG_DATA) public data: any
  ) 
  {
    this.dialogTitle = 'Transfer Location History';
    this.ReservationID = data?.reservationID;
  }
  @ViewChild(MatPaginator, { static: true }) paginator: MatPaginator;
  @ViewChild(MatSort, { static: true }) sort: MatSort;
  @ViewChild('filter', { static: true }) filter: ElementRef;
  @ViewChild(MatMenuTrigger)
  contextMenu: MatMenuTrigger;
  contextMenuPosition = { x: '0px', y: '0px' };
  ngOnInit() 
  {
    this.ReservationID = Number(this.ReservationID ?? this.reservationID ?? this.data?.reservationID);
    if (!this.ReservationID) {
      this.historyLoading = false;
      this.historyLoadError = 'Reservation is missing. Cannot load transfer history.';
      this.cdr.detectChanges();
      return;
    }
    if (this.data?.deferLoad) {
      this.SubscribeUpdateService();
      return;
    }
    this.loadData();
    this.SubscribeUpdateService();
  }

  completeHistoryLoad(rows: any, err?: unknown): void {
    if (err) {
      const httpErr = err as HttpErrorResponse;
      this.historyLoadError =
        typeof httpErr?.error === 'string' && httpErr.error.trim()
          ? httpErr.error.trim()
          : 'Could not load transfer history. Check that the API is running and you are logged in.';
      this.dataSource = [];
    } else {
      this.dataSource = Array.isArray(rows) ? rows : [];
      this.historyLoadError = '';
    }
    this.historyLoading = false;
    this.cdr.detectChanges();
  }

  refresh() 
  {
    this.selectedFilter='search';
    this.searchTerm='';
    this.SearchReservationLocationTransferLog = '';
    this.SearchActivationStatus = true;
    this.PageNumber=0;
    this.loadData();
  }

  onNoClick(): void {
    this.dialogRef.close();
  }

  addNew()
  {
    const dialogRef = this.dialog.open(FormDialogComponent, 
    {
      data: 
        {
          advanceTable: this.advanceTable,
          action: 'add'
        }
    });
  }

  editCall(row) {
    //  alert(row.id);
  this.bankID = row.id;
  const dialogRef = this.dialog.open(FormDialogComponent, {
    data: {
      advanceTable: row,
      action: 'edit'
    }
  });

}
deleteItem(row)
{
  this.bankID = row.id;
  const dialogRef = this.dialog.open(DeleteDialogComponent, 
  {
    data: row
  });
}

shouldShowDeleteButton(item: any): boolean {
  return item.activationStatus !== false; // Only show delete button if activationStatus is not false (not deleted)
}

  public Filter()
  {
    this.PageNumber = 0;
    this.loadData();
  }

  onBackPress(event) {
    if (event.keyCode === 8) 
    {
      this.loadData();
    }
  }

  
  public loadData() 
  {
      this.historyLoading = true;
      this.historyLoadError = '';
      this.cdr.detectChanges();
      const loadTimeout = setTimeout(() => {
        if (this.historyLoading) {
          this.completeHistoryLoad([], new HttpErrorResponse({ error: 'Request timed out while loading transfer history.' }));
        }
      }, 60000);

      this.reservationLocationTransferLogService.getTableData(this.ReservationID).subscribe({
        next: (data) => {
          clearTimeout(loadTimeout);
          this.completeHistoryLoad(data);
        },
        error: (err) => {
          clearTimeout(loadTimeout);
          this.completeHistoryLoad([], err);
        },
      });
  }

  showNotification(colorName, text, placementFrom, placementAlign) {
    this.snackBar.open(text, '', {
      duration: 2000,
      verticalPosition: placementFrom,
      horizontalPosition: placementAlign,
      panelClass: colorName
    });
  }
  onContextMenu(event: MouseEvent, item: ReservationLocationTransferLogModel) {
    event.preventDefault();
    this.contextMenuPosition.x = event.clientX + 'px';
    this.contextMenuPosition.y = event.clientY + 'px';
    this.contextMenu.menuData = { item: item };
    this.contextMenu.menu.focusFirstItem('mouse');
    this.contextMenu.openMenu();
  }
  NextCall()
  {
    if (this.dataSource?.length>0) 
    {
      this.PageNumber++;
      this.loadData();
    }
  }
  PreviousCall()
  {
    if(this.PageNumber>0)
    {
      this.PageNumber--;
      this.loadData(); 
    } 
  }

  public SearchData()
  {
    this.loadData();
    //this.SearchReservationLocationTransferLog='';
    
  }

/////////////////for Image Upload////////////////////////////
  public response: { dbPath: '' };
  public ImagePath: string;
  public uploadFinished = (event) => {
  this.response = event;
  this.ImagePath = this._generalService.getImageURL() + this.response.dbPath;
  }
/////////////////for Image Upload ends////////////////////////////

  /////////////////To Recieve Updates Start////////////////////////////
  messageReceived: string;
  MessageArray:string[]=[];
  private subscriptionName: Subscription; //important to create a subscription

  SubscribeUpdateService()
  {
    this.subscriptionName=this._generalService.getUpdate().subscribe
    (
      message => 
      { 
        //message contains the data sent from service
        this.messageReceived = message.text;
        this.MessageArray=this.messageReceived.split(":");
        if(this.MessageArray.length==3)
        {
          if(this.MessageArray[0]=="ReservationLocationTransferLogCreate")
          {
            if(this.MessageArray[1]=="ReservationLocationTransferLogView")
            {
              if(this.MessageArray[2]=="Success")
              {
                this.refresh();
                this.showNotification(
                'snackbar-success',
                'ReservationLocationTransferLog Created...!!!',
                'bottom',
                'center'
              );
              }
            }
          }
          else if(this.MessageArray[0]=="ReservationLocationTransferLogUpdate")
          {
            if(this.MessageArray[1]=="ReservationLocationTransferLogView")
            {
              if(this.MessageArray[2]=="Success")
              {
               this.refresh();
               this.showNotification(
                'snackbar-success',
                'ReservationLocationTransferLog Updated...!!!',
                'bottom',
                'center'
              );
              }
            }
          }
          else if(this.MessageArray[0]=="ReservationLocationTransferLogDelete")
          {
            if(this.MessageArray[1]=="ReservationLocationTransferLogView")
            {
              if(this.MessageArray[2]=="Success")
              {
               this.refresh();
               this.showNotification(
                'snackbar-success',
                'ReservationLocationTransferLog Deleted...!!!',
                'bottom',
                'center'
              );
              }
            }
          }
          else if(this.MessageArray[0]=="ReservationLocationTransferLogAll")
          {
            if(this.MessageArray[1]=="ReservationLocationTransferLogView")
            {
              if(this.MessageArray[2]=="Failure")
              {
               this.refresh();
               this.showNotification(
                'snackbar-danger',
                'Operation Failed.....!!!',
                'bottom',
                'center'
              );
              }
            }
          }
          else if(this.MessageArray[0]=="DataNotFound")
          {
            if(this.MessageArray[1]=="DuplicacyError")
            {
              if(this.MessageArray[2]=="Failure")
              {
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
      }
    );
  }

  SortingData(coloumName:any) {
   
    if (this.sortingData == 1) {

      this.sortingData = 0;
      this.sortType = "Ascending"
    }
    else {
      this.sortingData = 1;
      this.sortType = "Descending";
    }
    this.reservationLocationTransferLogService.getTableDataSort(this.SearchReservationLocationTransferLog,this.SearchActivationStatus, this.PageNumber,coloumName.active,this.sortType).subscribe
    (
      data =>   
      {
        this.dataSource = data;
      
      },
      (error: HttpErrorResponse) => { this.dataSource = null;}
    );
  }
}



