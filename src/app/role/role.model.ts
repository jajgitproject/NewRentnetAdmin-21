// @ts-nocheck
import { formatDate } from '@angular/common';
export class Role {
   roleID: number;
   role: string;
   roleFor: string;
   remark: string;
   canCreateReservation: boolean;
   activationStatus: boolean;
   isThisAKeyAccountManagerRole: boolean;
   canThisRoleCreateBackDateBooking: boolean;
   canThisRoleCreateBillOnClosingScreen: boolean;
   canThisRoleViewBillOnClosingScreen: boolean;
   canThisRoleDoGoodForBillingOnClosingScreen: boolean;
   canThisRoleViewDummyInvoice: boolean;
   canActAsContractTariffAuditor: boolean;
   canActAsContractTariffVerifier: boolean;
   canResetOdometer: boolean;
   canDeleteFuelEntry: boolean;
   canFindFuelEntry: boolean;
   canCloseIncident: boolean;
   canCancelBackDateAllotment: boolean;
   canCancelBackDateReservation: boolean;
   canReactivateBackDateReservation: boolean;
   canEditDSAfterGoodForBilling: boolean;
   canEditAutoBilling: boolean;
   canBypassOTP: boolean;
   canSendDataToMisOnClosingScreen: boolean;
   canSendMyfLatLonOnClosingScreen: boolean;
   canSendMyfClosingDataOnClosingScreen: boolean;

  constructor(role) {
    {
       this.roleID = role.roleID ?? role.RoleID ?? role.id ?? role.Id ?? -1;
       this.role = role.role || '';
       this.roleFor = role.roleFor || '';
       this.remark = role.remark  || '';
       // Booleans: default Yes (true) when null/undefined; preserve explicit false from API
       this.activationStatus = role.activationStatus ?? true;
       this.canCreateReservation = role.canCreateReservation ?? '';
       this.isThisAKeyAccountManagerRole = role.isThisAKeyAccountManagerRole ?? '';
       this.canThisRoleCreateBackDateBooking = role.canThisRoleCreateBackDateBooking ?? '';
       this.canThisRoleCreateBillOnClosingScreen = role.canThisRoleCreateBillOnClosingScreen ?? '';
       this.canThisRoleViewBillOnClosingScreen = role.canThisRoleViewBillOnClosingScreen ?? '';
       this.canThisRoleDoGoodForBillingOnClosingScreen = role.canThisRoleDoGoodForBillingOnClosingScreen ?? '';
       this.canThisRoleViewDummyInvoice = role.canThisRoleViewDummyInvoice ?? '';
       this.canActAsContractTariffAuditor = role.canActAsContractTariffAuditor ?? role.CanActAsContractTariffAuditor ?? '';
       this.canActAsContractTariffVerifier = role.canActAsContractTariffVerifier ?? role.CanActAsContractTariffVerifier ?? '';
       this.canResetOdometer = role.canResetOdometer ?? role.CanResetOdometer ?? '';
       this.canDeleteFuelEntry = role.canDeleteFuelEntry ?? role.CanDeleteFuelEntry ?? '';
       this.canFindFuelEntry = role.canFindFuelEntry ?? role.CanFindFuelEntry ?? '';
       this.canCloseIncident = Role.toBoolOrEmpty(
         role.canCloseIncident ?? role.CanCloseIncident
       );
       this.canCancelBackDateAllotment = Role.toBoolOrEmpty(
         role.canCancelBackDateAllotment ?? role.CanCancelBackDateAllotment
       );
       this.canCancelBackDateReservation = Role.toBoolOrEmpty(
         role.canCancelBackDateReservation ?? role.CanCancelBackDateReservation
       );
       this.canReactivateBackDateReservation = Role.toBoolOrEmpty(
         role.canReactivateBackDateReservation ?? role.CanReactivateBackDateReservation
       );
       this.canEditDSAfterGoodForBilling = Role.toBoolOrEmpty(
         role.canEditDSAfterGoodForBilling ?? role.CanEditDSAfterGoodForBilling
       );
       this.canEditAutoBilling = Role.toBoolOrEmpty(
         role.canEditAutoBilling ?? role.CanEditAutoBilling
       );
       this.canBypassOTP = Role.toBoolOrEmpty(
         role.canBypassOTP ?? role.CanBypassOTP ?? false
       );
       if (this.canBypassOTP === '') {
         this.canBypassOTP = false;
       }
       this.canSendDataToMisOnClosingScreen = Role.toBoolOrEmpty(
         role.canSendDataToMisOnClosingScreen ?? role.CanSendDataToMisOnClosingScreen
       );
       this.canSendMyfLatLonOnClosingScreen = Role.toBoolOrEmpty(
         role.canSendMyfLatLonOnClosingScreen ?? role.CanSendMyfLatLonOnClosingScreen
       );
       this.canSendMyfClosingDataOnClosingScreen = Role.toBoolOrEmpty(
         role.canSendMyfClosingDataOnClosingScreen ?? role.CanSendMyfClosingDataOnClosingScreen
       );

    }
  }

  private static toBoolOrEmpty(value: any): boolean | '' {
    if (value === true || value === 1 || value === '1' || value === 'true' || value === 'True') {
      return true;
    }
    if (value === false || value === 0 || value === '0' || value === 'false' || value === 'False') {
      return false;
    }
    return '';
  }
}

