// @ts-nocheck
import { RouteInfo } from './sidebar.metadata';
export const ROUTES: RouteInfo[] = [
  {
    path: '',
    title: 'Ticketing',
    moduleName: 'ticketing',
    icon: 'fas fa-ticket-alt',
    class: 'menu-toggle',
    groupTitle: false,
    submenu: [
      {
        path: 'ticket',
        title: 'Tickets',
        moduleName: 'ticket',
        icon: 'fas fa-ticket-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'raiseTicket',
        title: 'Raise Ticket',
        moduleName: 'raiseTicket',
        icon: 'fas fa-ticket-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'ticketDashboard',
        title: 'Ticket Dashboard',
        moduleName: 'ticketDashboard',
        icon: 'fas fa-ticket-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'ticketPerformance',
        title: 'Developer Performance',
        moduleName: 'ticketPerformance',
        icon: 'fas fa-ticket-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'ticketMasters',
        title: 'Ticket Masters',
        moduleName: 'ticketMasters',
        icon: 'fas fa-ticket-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      }
    ],
    isAccess: false
  },
  {
    path: '',
    title: 'Menu',
    moduleName: 'Masters',
    icon: 'fas fa-tachometer-alt',
    class: 'menu-toggle',
    groupTitle: false,
    submenu: [
      // {
      //   path: 'CarAndDriverAllotment',
      //   title: 'Car And Driver Allotment',
      //   moduleName: 'CarAndDriverAllotment',
      //   icon: 'fas fa-tachometer-alt',
      //   class: '',
      //   groupTitle: false,
      //   submenu: [],
      //   isAccess: false
      // },
      {
        path: 'controlPanelDesign',
        title: 'Control Panel',
        moduleName: 'controlPanelDesign',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'controlPanelTemp',
        title: 'Control Panel Temp',
        moduleName: 'controlPanelTemp',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'upsellDeclineReason',
        title: 'UpSell Decline Reason',
        pageKey: 'UpSell Decline Reason',
        moduleName: 'upsellDeclineReason',
        alternateAccessPageKeys: ['upsellDeclineReason', 'UpSell Decline Reason'],
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'CarAndDriverAllotmentTemp',
        title: 'Car And Driver Allotment Temp',
        moduleName: 'CarAndDriverAllotmentTemp',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      // {
      //   path: 'reservationList',
      //   title: 'Reservation List',
      //   moduleName: 'reservationList',
      //   icon: 'fas fa-tachometer-alt',
      //   class: '',
      //   groupTitle: false,
      //   submenu: [],
      //isAccess: false
      // },
      {
        path: 'role',
        title: 'Role',
        moduleName: 'role',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'page',
        title: 'Page',
        moduleName: 'page',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      {
        path: 'pageGroup',
        title: 'Page Group',
        moduleName: 'pageGroup',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'auditTrail',
        title: 'Audit Trail',
        moduleName: 'auditTrail',
        icon: 'fas fa-clipboard-list',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'callMasking',
        title: 'Call Masking',
        moduleName: 'callMasking',
        icon: 'fas fa-phone',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'customerCallMasking',
        title: 'Customer Call Masking',
        moduleName: 'customerCallMasking',
        icon: 'fas fa-phone',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'sendFailureEventsData',
        title: 'Send Failure Events Data',
        pageKey: 'Send Failure Events Data',
        moduleName: 'sendFailureEventsData',
        alternateAccessPageKeys: ['sendFailureEventsData', 'Send Failure Events Data'],
        icon: 'fas fa-paper-plane',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'addB2CServiceLocation',
        title: 'Add B2C Service Location',
        moduleName: 'addB2CServiceLocation',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      {
        path: 'driverInventoryAssociation',
        title: 'Driver Inventory Association',
        alternateAccessPageKeys: [
          'Driver Association',
          'Inventory Association',
          'Driver inventory association',
          'Inventory association',
        ],
        moduleName: 'driverInventoryAssociation',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'bookingBackupMIS',
        title: 'Booking Backup MIS',
        moduleName: 'bookingBackupMIS',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'bookingMis',
        title: 'Booking MIS',
        pageKey: 'Booking MIS',
        moduleName: 'bookingMis',
        alternateAccessPageKeys: ['bookingMis', 'Booking MIS'],
        icon: 'fas fa-file-export',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'employeeLoginMIS',
        title: 'Employee Login MIS',
        pageKey: 'Employee Login MIS',
        moduleName: 'employeeLoginMIS',
        alternateAccessPageKeys: ['Employee Login Hours MIS', 'employeeLoginHoursMIS'],
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'bookingRequest',
        title: 'Booking Request',
        moduleName: 'bookingRequest',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'bookingRefusal',
        title: 'Booking Refusal',
        pageKey: 'Booking Refusal',
        moduleName: 'bookingRefusal',
        alternateAccessPageKeys: ['bookingRefusal', 'Booking Refusal'],
        icon: 'fas fa-ban',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

       {
        path: 'rejectedQCDriverPhoto',
        title: 'Rejected QC Driver Photo',
        pageKey: 'Rejected QC Driver Photo',
        moduleName: 'rejectedQCDriverPhoto',
        alternateAccessPageKeys: ['rejectedQCDriverPhoto', 'Rejected QC Driver Photo'],
        icon: 'fas fa-file-archive',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'integrationLogDetail',
        title: 'Integration Log',
        moduleName: 'integrationLogDetail',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'integrationHealth',
        title: 'Integration Health',
        moduleName: 'integrationHealth',
        icon: 'fas fa-heartbeat',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'driverAppBillingLog',
        title: 'Driver App Billing Log',
        moduleName: 'driverAppBillingLog',
        icon: 'fas fa-file-invoice-dollar',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'driverAppApiLog',
        title: 'Driver App API Log',
        moduleName: 'driverAppApiLog',
        icon: 'fas fa-mobile-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'cdpBookingRequest',
        title: 'Cab Drive Pro Booking Request',
        moduleName: 'cdpBookingRequest',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'kamAddressCorrection',
        title: 'Update Pickup Location',
        moduleName: 'kamAddressCorrection',
        alternateAccessPageKeys: [
          'kamAddressCorrection',
          'Update Pickup Location',
          'Update Pickup Location'
        ],
        icon: 'fas fa-map-marked-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'migrationBookingRequest',
        title: 'Migration Booking Request',
        moduleName: 'migrationBookingRequest',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'emailBookingRequest',
        title: 'Email Booking Request',
        pageKey: 'Email Booking Request',
        moduleName: 'emailBookingRequest',
        alternateAccessPageKeys: ['emailBookingRequest', 'Email Booking Request'],
        icon: 'fas fa-envelope-open-text',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'customerMisMenu',
        title: 'Customer MIS',
        moduleName: 'customerMisMenu',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [
          {
            path: 'customerMIS',
            title: 'Customer MIS',
            pageKey: 'Customer MIS',
            moduleName: 'customerMIS',
            alternateAccessPageKeys: ['customerMIS', 'Customer MIS'],
            icon: 'fas fa-tachometer-alt',
            class: '',
            groupTitle: false,
            submenu: [],
            isAccess: false
          },
          {
            path: 'skfIndiaIndustrialMis',
            title: 'SKF India Industrial MIS',
            pageKey: 'SKF India Industrial MIS',
            moduleName: 'skfIndiaIndustrialMis',
            alternateAccessPageKeys: ['skfIndiaIndustrialMis', 'SKF India Industrial MIS'],
            visibleWhenHasPageAccess: ['customerMIS', 'Customer MIS'],
            icon: 'fas fa-file-excel',
            class: '',
            groupTitle: false,
            submenu: [],
            isAccess: false
          }
        ],
        isAccess: false
      },

      {
        path: 'acrisCode',
        title: 'ACRISS Code',
        moduleName: 'acrisCode',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'amenitie',
        title: 'Amenitie',
        moduleName: 'amenitie',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'debitType',
        title: 'Debit Type',
        pageKey: 'Debit Type',
        moduleName: 'debitType',
        alternateAccessPageKeys: ['debitType', 'Debit Type'],
        visibleWhenHasPageAccess: ['role', 'Role'],
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'debit',
        title: 'Debits',
        pageKey: 'Debits',
        moduleName: 'debit',
        alternateAccessPageKeys: ['debit', 'Debits'],
        visibleWhenHasPageAccess: ['debitType', 'Debit Type'],
        icon: 'fas fa-money-bill-wave',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'debitMIS',
        title: 'Debit MIS',
        pageKey: 'Debit MIS',
        moduleName: 'debitMIS',
        alternateAccessPageKeys: ['debitMIS', 'Debit MIS'],
        visibleWhenHasPageAccess: ['debit', 'Debits'],
        icon: 'fas fa-table',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      // {
      //   path: 'dailyReport',
      //   title: 'Daily Report',
      //   moduleName: 'dailyReport',
      //   icon: 'fas fa-tachometer-alt',
      //   class: '',
      //   groupTitle: false,
      //   submenu: [],
      //isAccess: false
      // },

      {
        path: 'generateBillMain',
        title: 'General Bill',
        moduleName: 'generateBillMain',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      {
        path: 'additionalService',
        title: 'Additional Service',
        moduleName: 'additionalService',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'appDutyMIS',
        title: 'App Duty MIS',
        moduleName: 'appDutyMIS',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'bank',
        title: 'Bank',
        moduleName: 'bank',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'bankBranch',
        title: 'Bank Branch',
        moduleName: 'bankBranch',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'bankChargeConfig',
        title: 'Bank Charge Config',
        moduleName: 'bankChargeConfig',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
       {
        path: 'billingCycleName',
        title: 'Billing Cycle Name',
        moduleName: 'billingCycleName',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'billingType',
        title: 'Billing Type',
        moduleName: 'billingType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'businessType',
        title: 'Business Type',
        moduleName: 'businessType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'card',
        title: 'Card',
        moduleName: 'card',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'clearIMEI',
        title: 'Clear IMEI',
        moduleName: 'clearIMEI',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'carMasterMIS',
        title: 'Car Master MIS',
        moduleName: 'carMasterMIS',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'carPaidTaxMIS',
        title: 'Car Paid Tax MIS',
        moduleName: 'carPaidTaxMIS',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'carUtilizationMIS',
        title: 'Car Utilization MIS',
        pageKey: 'Car Utilization MIS',
        moduleName: 'carUtilizationMIS',
        alternateAccessPageKeys: ['carUtilizationMIS', 'Car Utilization MIS'],
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'cardProcessingCharge',
        title: 'Card Processing Charge',
        moduleName: 'cardProcessingCharge',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'cardType',
        title: 'Card Type',
        moduleName: 'cardType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'changeEntity',
        title: 'Change Entity',
        moduleName: 'changeEntity',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'changePassenger',
        title: 'Change Passenger',
        moduleName: 'changePassenger',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'changeModeOfPayment',
        title: 'Change Mode Of Payment',
        moduleName: 'changeModeOfPayment',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'changeBooker',
        title: 'Change Booker',
        moduleName: 'changeBooker',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },


      {
        path: 'changeVendor',
        title: 'Change Vendor',
        moduleName: 'changeVendor',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'changeCarType',
        title: 'Change Car Type',
        moduleName: 'changeCarType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'city',
        title: 'City',
        moduleName: 'city',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'color',
        title: 'Color',
        moduleName: 'color',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'cityTier',
        title: 'City Tier',
        moduleName: 'cityTier',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'cityGroup',
        title: 'City Group',
        moduleName: 'cityGroup',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'clientWiseReport',
        title: 'Client Wise Report',
        moduleName: 'clientWiseReport',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'country',
        title: 'Country',
        moduleName: 'country',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'creditNoteHome',
        title: 'Credit Note Home',
        moduleName: 'creditNoteHome',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'creditNoteApproval',
        title: 'Credit Note Approval',
        moduleName: 'creditNoteApproval',
        icon: 'fas fa-check-circle',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'creditNoteManagement',
        title: 'Credit Note Management',
        moduleName: 'creditNoteManagement',
        icon: 'fas fa-file-invoice',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'creditNoteMis',
        title: 'Credit Note MIS',
        pageKey: 'Credit Note MIS',
        moduleName: 'creditNoteMis',
        alternateAccessPageKeys: ['creditNoteMis', 'Credit Note MIS'],
        icon: 'fas fa-file-export',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      {
        path: 'currency',
        title: 'Currency',
        moduleName: 'currency',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      {
        path: 'currencyExchangeRate',
        title: 'Currency Exchange Rate',
        moduleName: 'currencyExchangeRate',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'customer',
        title: 'Customer',
        moduleName: 'customer',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'customerAlertMessageType',
        title: 'Customer Alert Message Type',
        moduleName: 'customerAlertMessageType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'customerContract',
        title: 'Customer Contract',
        moduleName: 'customerContract',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'contractTariffVerification',
        title: 'Contract Tariff Verification',
        pageKey: 'Contract Tariff Verification',
        alternateAccessPageKeys: [
          'contractTariffVerification',
          'Contract Tariff',
        ],
        moduleName: 'contractTariffVerification',
        icon: 'fas fa-clipboard-check',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'customerGroup',
        title: 'Customer Group',
        moduleName: 'customerGroup',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'cappingFacilityConfig',
        title: 'Capping Facility Config',
        moduleName: 'cappingFacilityConfig',
        icon: 'fas fa-calendar-check',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'customerCategorySoldOutConfig',
        title: 'Customer Category Sold-Out Config',
        moduleName: 'customerCategorySoldOutConfig',
        icon: 'fas fa-ban',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'customerMeeting',
        title: 'Customer Meeting',
        moduleName: 'customerMeeting',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'customerCategory',
        title: 'Customer Category',
        moduleName: 'customerCategory',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'customerType',
        title: 'Customer Type',
        moduleName: 'customerType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
       {
        path: 'customerIntegrationMapping',
        title: 'Customer Integration Mapping',
        moduleName: 'customerIntegrationMapping',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      {
        path: 'department',
        title: 'Department',
        moduleName: 'department',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'disputeType',
        title: 'Dispute Type',
        moduleName: 'disputeType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'dateWiseCarwiseBookingReport',
        title: 'DateWise Carwise Booking Report',
        moduleName: 'dateWiseCarwiseBookingReport',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'designation',
        title: 'Designation',
        moduleName: 'designation',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'document',
        title: 'Document',
        moduleName: 'document',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'driver',
        title: 'Driver',
        moduleName: 'driver',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
       {
        path: 'driverComplianceDashboard',
        title: 'Driver Compliance Dashboard',
        moduleName: 'driver Compliance Dashboard',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'complianceApprovalCenter',
        title: 'Compliance Approval Center',
        moduleName: 'complianceApprovalCenter',
        icon: 'fas fa-check-circle',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'complianceMonitor',
        title: 'Compliance Monitor',
        moduleName: 'complianceMonitor',
        icon: 'fas fa-heartbeat',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'supplierComplianceDashboard',
        title: 'Supplier Compliance Dashboard',
        moduleName: 'supplier Compliance Dashboard',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'branchOverviewDashboard',
        title: 'Branch Overview Dashboard',
        moduleName: 'branch Overview Dashboard',
        icon: 'fas fa-building',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'financeDashboard',
        title: 'Finance Dashboard',
        moduleName: 'Finance Dashboard',
        icon: 'fas fa-file-invoice-dollar',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      {
        path: 'driverMIS',
        title: 'Driver MIS',
        moduleName: 'driver MIS',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'driverCarChangesMIS',
        title: 'Driver Car Changes',
        moduleName: 'driverCarChangesMIS',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'driverCarSupplierMIS',
        title: 'Driver Car Supplier MIS',
        moduleName: 'driverCarSupplierMIS',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'driverCarWithoutDutyMIS',
        title: 'Driver Car Without DutyMIS',
        moduleName: 'driverCarWithoutDutyMIS',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'dutyAllotmentStatusSearch',
        title: 'Duty Allotment Status Search',
        moduleName: 'dutyAllotmentStatusSearch',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'driverGrade',
        title: 'Driver Grade',
        moduleName: 'driverGrade',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'driverReward',
        title: 'Driver Reward',
        moduleName: 'driverReward',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'dutyRegister',
        title: 'Duty Register',
        moduleName: 'dutyRegister',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'vendorMis',
        title: 'Vendor MIS',
        pageKey: 'Vendor MIS',
        moduleName: 'vendorMis',
        alternateAccessPageKeys: ['vendorMis', 'Vendor MIS'],
        icon: 'fas fa-file-export',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'billDetailMis',
        title: 'Bill Detail MIS',
        pageKey: 'Bill Detail MIS',
        moduleName: 'billDetailMis',
        alternateAccessPageKeys: ['billDetailMis', 'Bill Detail MIS'],
        icon: 'fas fa-file-invoice',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'dutyregisterforcontractcenter',
        title: 'Duty Register For Contract Center',
        moduleName: 'dutyRegisterForContractCenter',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'ecosbcpBookingAndAllotmentMIS',
        title: 'ECOSBCP Booking And Allotment MIS',
        pageKey: 'ECOSBCP Booking And Allotment MIS',
        moduleName: 'ecosbcpBookingAndAllotmentMIS',
        alternateAccessPageKeys: [
          'ecosbcpBookingAndAllotmentMIS',
          'ECOSBCP Booking And Allotment MIS'
        ],
        icon: 'fas fa-file-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'eventDeligationBookingMIS',
        title: 'Event Delegation Booking MIS',
        pageKey: 'Event Delegation Booking MIS',
        moduleName: 'eventDeligationBookingMIS',
        alternateAccessPageKeys: [
          'eventDeligationBookingMIS',
          'Event Delegation Booking MIS',
          'Event Deligation Booking MIS',
          'Event_Deligation Booking MIS'
        ],
        icon: 'fas fa-file-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'zonalDutyRegister',
        title: 'Zonal Duty Register',
        moduleName: 'zonalDutyRegister',
        alternateAccessPageKeys: [
          'Zonal Duty Register',
          'zonaldutyRegister',
          'ZonalDutyRegister'
        ],
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'driverPayoutMIS',
        title: 'Driver Payout MIS',
        moduleName: 'driverPayoutMIS',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'supplierPayout',
        title: 'Supplier Payout',
        moduleName: 'supplierPayout',
        icon: 'fas fa-money-check-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

       {
        path: 'changeKamForCustomers',
        title: 'Customer KAM Change',
        moduleName: 'changeKamForCustomers',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'bulkChangeCustomerKAM',
        title: 'Bulk Change Customer KAM',
        moduleName: 'bulkChangeCustomerKAM',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'bulkChangeCustomerBillingExecutive',
        title: 'Bulk Change Customer Billing Executive',
        moduleName: 'bulkChangeCustomerBillingExecutive',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
         {
        path: 'changeSaleForCustomers',
        title: 'Customer Sales Manager Change',
        moduleName: 'customerSalesManagerChange',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'employee',
        title: 'Employee',
        moduleName: 'employee',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'unlockEmployee',
        title: 'Unlock Employee',
        moduleName: 'unlockEmployee',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'expense',
        title: 'Expense',
        moduleName: 'expense',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'dutyExpense',
        title: 'Duty Expense',
        moduleName: 'dutyExpense',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'feedbackEmailMIS',
        title: 'Feedback Email MIS',
        moduleName: 'feedbackEmailMIS',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'fuelType',
        title: 'Fuel Type',
        moduleName: 'fuelType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'fuelEntryManual',
        title: 'Fuel Entry - Manual',
        moduleName: 'fuelEntryManual',
        icon: 'fas fa-gas-pump',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'fuelEntryVerification',
        title: 'Fuel Entry Verification',
        moduleName: 'fuelEntryVerification',
        icon: 'fas fa-clipboard-check',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'fuelEntryMIS',
        title: 'Fuel Entry MIS',
        moduleName: 'fuelEntryMIS',
        icon: 'fas fa-clipboard-check',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'fuelRate',
        title: 'Fuel Rate',
        moduleName: 'fuelRate',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'geoPointType',
        title: 'Geo Point Type',
        moduleName: 'geoPointType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'generateEInvoice',
        title: 'Generate E - Invoice',
        moduleName: 'generateEInvoice',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'bulkEInvoice',
        title: 'Bulk E-Invoice',
        pageKey: 'Bulk E-Invoice',
        moduleName: 'bulkEInvoice',
        alternateAccessPageKeys: ['bulkEInvoice', 'generateEInvoice', 'Generate E - Invoice'],
        icon: 'fas fa-file-invoice',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'bulkGfb',
        title: 'Bulk GFB',
        pageKey: 'Bulk GFB',
        moduleName: 'bulkGfb',
        alternateAccessPageKeys: ['bulkGfb', 'closingOne', 'Closing', 'generateEInvoice', 'Generate E - Invoice'],
        icon: 'fas fa-check-square',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'markReadyForBulkBilling',
        title: 'Mark Ready For Bulk Billing',
        pageKey: 'Mark Ready For Bulk Billing',
        moduleName: 'markReadyForBulkBilling',
        alternateAccessPageKeys: ['markReadyForBulkBilling', 'bulkInvoice', 'bulkGfb', 'closingOne', 'Closing', 'generateEInvoice', 'Generate E - Invoice'],
        icon: 'fas fa-tags',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'bulkInvoice',
        title: 'Bulk Invoice',
        pageKey: 'Bulk Invoice',
        moduleName: 'bulkInvoice',
        alternateAccessPageKeys: ['bulkInvoice', 'bulkGfb', 'closingOne', 'Closing', 'generateEInvoice', 'Generate E - Invoice'],
        icon: 'fas fa-file-invoice-dollar',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'gtrackRunningDetails',
        title: 'Gtrack Running Details',
        pageKey: 'Gtrack Running Details',
        moduleName: 'gtrackRunningDetails',
        alternateAccessPageKeys: ['gtrackRunningDetails', 'bulkInvoice', 'Closing', 'closingOne'],
        icon: 'fas fa-route',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'gtrackApiLog',
        title: 'Make GTrack API Log',
        pageKey: 'Make GTrack API Log',
        moduleName: 'gtrackApiLog',
        alternateAccessPageKeys: ['gtrackApiLog', 'Make GTrack API Log'],
        icon: 'fas fa-satellite-dish',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'gtrackGetKmsHistory',
        title: 'Get KMS History',
        pageKey: 'Get KMS History',
        moduleName: 'gtrackGetKmsHistory',
        alternateAccessPageKeys: ['gtrackGetKmsHistory', 'Get KMS History'],
        icon: 'fas fa-history',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },


      {
        path: 'gstPercentage',
        title: 'GST Percentage',
        moduleName: 'gstPercentage',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'inventory',
        title: 'Inventory',
        moduleName: 'inventory',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'inventoryHold',
        title: 'Inventory Hold',
        moduleName: 'inventoryHold',
        alternateAccessPageKeys: ['inventoryHold', 'Inventory Hold'],
        icon: 'fas fa-pause-circle',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'inventoryComplianceDashboard',
        title: 'Inventory Compliance Dashboard',
        moduleName: 'inventoryComplianceDashboard',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      
      {
        path: 'issueRelatedTo',
        title: 'Incidence Type',
        moduleName: 'incidenceType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      {
        path: 'issueCategory',
        title: 'Issue Category',
        moduleName: 'issueCategory',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'incidenceEmailToBeSentTo',
        title: 'Incidence Email To Be Sent To',
        moduleName: 'incidenceEmailToBeSentTo',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'qcMisCst',
        title: 'QC MIS (CST)',
        pageKey: 'QC MIS (CST)',
        moduleName: 'qcMisCst',
        alternateAccessPageKeys: ['qcMisCst', 'QC MIS (CST)', 'QCMIS(CST)'],
        icon: 'fas fa-clipboard-check',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false,
        alwaysAccessible: true
      },
      {
        path: 'postPickupCallMis',
        title: 'Post Pickup Call MIS',
        pageKey: 'Post Pickup Call MIS',
        moduleName: 'postPickupCallMis',
        alternateAccessPageKeys: ['postPickupCallMis', 'Post Pickup Call MIS'],
        icon: 'fas fa-phone',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {        
        path: 'incidenceMIS',
        title: 'Incidence MIS',
        moduleName: 'incidenceMIS',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'invoiceHome',
        title: 'Invoice Home',
        moduleName: 'invoiceHome',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'dynamicsMenu',
        title: 'Dynamics',
        moduleName: 'dynamicsMenu',
        icon: 'fas fa-cloud',
        class: '',
        groupTitle: false,
        submenu: [
          {
            path: 'sendDataToDynamics',
            title: 'Invoices → Dynamics',
            pageKey: 'Send Data To Dynamics',
            moduleName: 'sendDataToDynamics',
            alternateAccessPageKeys: [
              'Send Data To Dynamics',
              'sendDataToDynamics',
              'Send Invoice to Dynamics',
              'Send Invoices To Dynamics'
            ],
            icon: 'fas fa-cloud-upload-alt',
            class: '',
            groupTitle: false,
            submenu: [],
            isAccess: false
          },
          {
            path: 'sendCreditNotesToDynamics',
            title: 'Credit note → Dynamics',
            pageKey: 'Send Credit Notes To Dynamics',
            moduleName: 'sendCreditNotesToDynamics',
            alternateAccessPageKeys: [
              'Send Credit Notes To Dynamics',
              'sendCreditNotesToDynamics',
              'DynamicsCreditNote',
              'Dynamics Credit Note'
            ],
            icon: 'fas fa-file-invoice-dollar',
            class: '',
            groupTitle: false,
            submenu: [],
            isAccess: false
          },
          {
            path: 'dynamicsMis20',
            title: 'Dynamics MIS 2.0',
            pageKey: 'dynamicsMis20',
            moduleName: 'dynamicsMis20',
            alternateAccessPageKeys: ['dynamicsMis20', 'Dynamics MIS 2.0', 'Dynamics MIS'],
            icon: 'fas fa-chart-bar',
            class: '',
            groupTitle: false,
            submenu: [],
            isAccess: false
          },
          {
            path: 'dynamicsMis21',
            title: 'Dynamics MIS 2.1',
            pageKey: 'dynamicsMis21',
            moduleName: 'dynamicsMis21',
            alternateAccessPageKeys: ['dynamicsMis21', 'Dynamics MIS 2.1'],
            icon: 'fas fa-chart-bar',
            class: '',
            groupTitle: false,
            submenu: [],
            isAccess: false
          },
          {
            path: 'dynamicsMis22',
            title: 'Dynamics MIS 2.2',
            pageKey: 'dynamicsMis22',
            moduleName: 'dynamicsMis22',
            alternateAccessPageKeys: ['dynamicsMis22', 'Dynamics MIS 2.2'],
            icon: 'fas fa-chart-bar',
            class: '',
            groupTitle: false,
            submenu: [],
            isAccess: false
          }
        ],
        isAccess: false
      },
      {
        path: 'sendDataToMyf',
        title: 'Duties → MYF',
        pageKey: 'Send Data To MYF',
        moduleName: 'sendDataToMyf',
        alternateAccessPageKeys: ['Send Data To MYF', 'sendDataToMyf'],
        icon: 'fas fa-location-arrow',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'acceptMyfKms',
        title: 'Accept MYF Kms',
        pageKey: 'Accept MYF Kms',
        moduleName: 'acceptMyfKms',
        alternateAccessPageKeys: ['Accept MYF Kms', 'acceptMyfKms'],
        icon: 'fas fa-check',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'sendVendorClosingData',
        title: 'Send Vendor Closing Data',
        pageKey: 'Send Vendor Closing Data',
        moduleName: 'sendVendorClosingData',
        alternateAccessPageKeys: ['Send Vendor Closing Data', 'sendVendorClosingData'],
        icon: 'fas fa-paper-plane',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'invoicePaidStatus',
        title: 'Invoice Paid Status',
        moduleName: 'invoicePaidStatus',
        icon: 'fas fa-money-check-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'bulkBillsDownload',
        title: 'Bulk Bills Download',
        pageKey: 'Bulk Bills Download',
        moduleName: 'bulkBillsDownload',
        icon: 'fas fa-file-archive',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'bulkBillsDownload2',
        title: 'Bulk Bills Download 2.0',
        pageKey: 'Bulk Bills Download 2.0',
        alternateAccessPageKeys: ['Bulk Bills Download'],
        moduleName: 'bulkBillsDownload2',
        icon: 'fas fa-file-archive',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'Forensic',
        title: 'Forensic',
        pageKey: 'Forensic',
        moduleName: 'Forensic',
        alternateAccessPageKeys: ['invoiceExport', 'Invoice Export', 'Forensic'],
        icon: 'fas fa-file-excel',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'adminReportDownloadMonitoring',
        title: 'Admin Report Download Monitoring',
        pageKey: 'Admin Report Download Monitoring',
        moduleName: 'adminReportDownloadMonitoring',
        alternateAccessPageKeys: [
          'adminReportDownloadMonitoring',
          'Admin Report Download Monitoring'
        ],
        icon: 'fas fa-tasks',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'appBillingReceipt',
        title: 'App Billing Receipt',
        pageKey: 'App Billing Receipt',
        moduleName: 'appBillingReceipt',
        alternateAccessPageKeys: ['appBillingReceipt', 'invoiceExport', 'Invoice Export'],
        icon: 'fas fa-receipt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'testBooking',
        title: 'Test Booking',
        pageKey: 'testBooking',
        moduleName: 'testBooking',
        icon: 'fas fa-clipboard-check',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'invoiceTemplate',
        title: 'Invoice Template',
        moduleName: 'invoiceTemplate',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      // {
      //   path: 'lut',
      //   title: 'LUT',
      //   moduleName: 'lut',
      //   icon: 'fas fa-tachometer-alt',
      //   class: '',
      //   groupTitle: false,
      //   submenu: [],
      //   isAccess: false
      // },
      {
        path: 'locationGroup',
        title: 'Location Group',
        moduleName: 'locationGroup',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'locationCityMapping',
        title: 'Location City Mapping',
        pageKey: 'Location City Mapping',
        moduleName: 'locationCityMapping',
        alternateAccessPageKeys: ['locationCityMapping', 'Location City Mapping'],
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'attachOrDetachInvoicesToSummary',
        title: 'Attach or Detach Invoices to Invoice Summary',
        moduleName: 'attachOrDetachInvoicesToSummary',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'attachInvoicesToSummary',
        title: 'Attach Invoices To Summary',
        moduleName: 'attachInvoicesToSummary',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'invoiceSummary',
        title: 'Invoice Summary',
        moduleName: 'invoiceSummary',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
         {
        path: 'changeBillingExecutiveForCustomers',
        title: 'Change Billing Executive For Customers',
        moduleName: 'changeBillingExecutiveForCustomers',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'bulkChangeCustomerCollectionExecutive',
        title: 'Bulk Change Customer Collection Executive',
        moduleName: 'bulkChangeCustomerCollectionExecutive',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

            {
        path: 'changeCollectionExecutiveForCustomers',
        title: 'Change Collection Executive For Customers',
        moduleName: 'changeCollectionExecutiveForCustomers',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'messageType',
        title: 'Message Type',
        moduleName: 'messageType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
     
      {
        path: 'modeOfPayment',
        title: 'Mode Of Payment',
        moduleName: 'modeOfPayment',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'tallyMis',
        title: 'MIS Tally',
        moduleName: 'tallyMisModule',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'tallyMis20',
        title: 'Tally MIS 2.0',
        pageKey: 'tallyMis20',
        moduleName: 'tallyMis20',
        alternateAccessPageKeys: ['tallyMis20', 'Tally MIS 2.0'],
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'driverCarChangesMIS',
        title: 'Driver Car Changes',
        moduleName: 'driverCarChangesMIS',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      {
        path: 'showLateAllotmentMIS',
        title: 'Show Late Allotment',
        moduleName: 'showLateAllotmentMIS',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'showLateDispatchMIS',
        title: 'Show Late Dispatch',
        moduleName: 'showLateDispatchMIS',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'onHoldReason',
        title: 'On Hold Reason',
        pageKey: 'On Hold Reason',
        moduleName: 'onHoldReason',
        alternateAccessPageKeys: ['onHoldReason', 'On Hold Reason'],
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'organizationalEntity',
        title: 'OrganizationalEntity',
        moduleName: 'organizationalEntity',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },   
      
      {
        path: 'supplierRequiredDocument',
        title: 'Supplier Required Document',
        moduleName: 'supplierRequiredDocument',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
    
      {
        path: 'organizationalEntityMessage',
        title: 'Organizational Entity Message',
        moduleName: 'organizationalEntityMessage',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'organizationalEntityStakeHolders',
        title: 'Organizational Entity Stake Holders',
        moduleName: 'organizationalEntityStakeHolders',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'supplierEmailHistory',
        title: 'Supplier Email History',
        moduleName: 'supplierEmailHistory',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'package',
        title: 'Package',
        moduleName: 'package',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'packageType',
        title: 'Package Type',
        moduleName: 'packageType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'paymentCycle',
        title: 'Payment Cycle',
        moduleName: 'paymentCycle',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'paymentNetwork',
        title: 'Payment Network',
        moduleName: 'paymentNetwork',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'password',
        title: 'Password',
        moduleName: 'password',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'qualification',
        title: 'Qualification',
        moduleName: 'qualification',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'reservationGroup',
        title: 'Reservation Group',
        moduleName: 'reservationGroup',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'salutation',
        title: 'Salutation',
        moduleName: 'salutation',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'sac',
        title: 'SAC',
        moduleName: 'sac',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'serviceType',
        title: 'Service Type',
        moduleName: 'serviceType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'spotInCity',
        title: 'Spot In City',
        moduleName: 'spotInCity',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      {
        path: 'state',
        title: 'State',
        moduleName: 'state',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'supplier',
        title: 'Supplier',
        moduleName: 'supplier',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'supplierContract',
        title: 'Supplier Contract',
        moduleName: 'supplierContract',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'supplierCustomerFixedForAllPercentage',
        title: 'Supplier Customer Fixed Percentage For All',
        moduleName: 'supplierCustomerFixedForAllPercentage',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'supplierType',
        title: 'Supplier Type',
        moduleName: 'supplierType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'transmissionType',
        title: 'Transmission Type',
        moduleName: 'transmissionType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      

      {
        path: 'tollParkingType',
        title: 'Toll Parking Type',
        moduleName: 'tollParkingType',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      {
        path: 'uom',
        title: 'UOM',
        moduleName: 'uom',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'vehicle',
        title: 'Vehicle',
        moduleName: 'vehicle',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      {
        path: 'vehicleCategory',
        title: 'Vehicle Category',
        moduleName: 'vehicleCategory',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      {
        path: 'vehicleManufacturer',
        title: 'Vehicle Manufacturer',
        moduleName: 'vehicleManufacturer',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      {
        path: 'reservationSource',
        title: 'Reservation Source',
        moduleName: 'reservationSource',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'reservationOTP',
        title: 'Reservation OTP',
        moduleName: 'reservationOTP',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },

      {
        path: 'vendorContract',
        title: 'Vendor Contract',
        moduleName: 'reservationSource',
        icon: 'fas fa-tachometer-alt',
        class: '',
        groupTitle: false,
        submenu: [],
        isAccess: false
      },
      
      // {
      //   path: 'test',
      //   title: 'Test',
      //   moduleName: 'test',
      //   icon: 'fas fa-tachometer-alt',
      //   class: '',
      //   groupTitle: false,
      //   submenu: [],
      //isAccess: false
      // },
      
    ],
    isAccess: true
  },
]

