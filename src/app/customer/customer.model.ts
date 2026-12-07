// @ts-nocheck
import { formatDate } from '@angular/common';
export class Customer {
  customerID: number;
  customerGroupID: number;
  customerName: string;
  customerGroup:string;
  customerCategoryID:number;
  companyID:number;
   companyName:string;
   corporateCompanyID:number;
   corporateCompany:string;
   treatAsNewCustomerTillDate:Date;
   treatAsNewCustomerTillDateString:string;
   customerCreationDate:Date;
   customerCreationDateString:string;
   countryForISDCodeID:number;
   contactNo:string;
   email:string;
   customerTypeID:number;
   customerCreatedByID:number;
   serviceLocationID:number;
   serviceLocation:string;
   maximumAgeOfCarToBeSent:number;
   maximumAgeOfCarToBeSentRemark:string;
   customerCodeForAPIIntegration:string;
   customerType:string;
   customerCategory:string;
   geoPointName:string;
   country:string;
   organizationalEntityName:string;
   activationStatus: boolean;
   corporateCompanyName:string;
   latLonRequired:boolean;
   callMasking:boolean;
   locationCollectionInterval:number;
   locationUploadInterval:number;
   countryCode:string;
   newCustomer:boolean;
   contactPerson:string;
    tallyCustomerID:number;
   locationOutIntervalInMinutes:number;
      customerPriority:boolean;
   customerSector:string;
    dutySlipType:string;
    printRunningDetailOnDutySlip:boolean;  
    showRateOnDutySlip:boolean;
      showOTPOnDutySlip:boolean;
      roundOffTime:boolean;
      showDistanceOnDutySlipPdf:boolean;
      isBookerAllowedToBeCreatedFromReservation:boolean;
      isPostPickUpCallAllowed:boolean;
      isFeedbackEmailAllowed:boolean;
      isCPEmailMandatry:boolean;
      panNo:string;
      customerIdentityNumber:string;
      gstCustomerType:string;
      segment:string;
      businessType:string;
      businessServices:string;
      businessTypeID:number;
      isBillToShipToCustomer:boolean;
      isAggregator:boolean;
      aggregatorCustomerID:number;
      aggregatorCustomerName:string;
      showBillingInApp:boolean;
      geocage:boolean;
      showOdometerFromZero:boolean;
      showRatesOnB2B:boolean;
      isAppBasedCustomer:string;
  constructor(customer) {
    {
       this.customerID = customer.customerID || -1;
       this.customerGroupID = customer.customerGroupID || '';
       this.customerTypeID = customer.customerTypeID || '';
       this.customerType = customer.customerType || '';
       this.customerName = customer.customerName || '';
       this.customerCategory = customer.customerCategory || '';
       this.newCustomer = customer.newCustomer || '';
       this.customerGroup = customer.customerGroup || '';
       this.customerCategoryID = customer.customerCategoryID || '';
       this.corporateCompanyID = customer.corporateCompanyID || 0;
       this.treatAsNewCustomerTillDateString = customer.treatAsNewCustomerTillDateString || '';
       this.customerCreationDateString = customer.customerCreationDateString || '';
       this.countryForISDCodeID = customer.countryForISDCodeID || '';
       this.contactNo = customer.contactNo || '';
          this.businessTypeID = customer.businessTypeID || '';
       this.email = customer.email || '';
       this.customerCreatedByID = customer.customerCreatedByID || 0;
        this.tallyCustomerID = customer.tallyCustomerID || '';
       this.serviceLocationID  = customer.serviceLocationID  || 0;
       this.maximumAgeOfCarToBeSent = customer.maximumAgeOfCarToBeSent || 0;
       this.maximumAgeOfCarToBeSentRemark = customer.maximumAgeOfCarToBeSentRemark || '';
       this.latLonRequired = customer.latLonRequired ?? false;
       this.callMasking = customer.callMasking === true;
       this.locationCollectionInterval = customer.locationCollectionInterval || 0;
       this.locationUploadInterval = customer.locationUploadInterval || 0;
       this.activationStatus = customer.activationStatus ?? true;
       this.customerPriority = customer.customerPriority ?? false;
       this.dutySlipType = customer.dutySlipType || 'GeneralDutySlipWithoutMap';
       this.printRunningDetailOnDutySlip = customer.printRunningDetailOnDutySlip ?? false;
       this.showRateOnDutySlip = customer.showRateOnDutySlip ?? false;
       this.showOTPOnDutySlip = customer.showOTPOnDutySlip ?? false;
       this.roundOffTime = customer.roundOffTime ?? true;
       this.showDistanceOnDutySlipPdf = customer.showDistanceOnDutySlipPdf ?? false;
       this.isBookerAllowedToBeCreatedFromReservation = customer.isBookerAllowedToBeCreatedFromReservation ?? false;
       this.isPostPickUpCallAllowed = customer.isPostPickUpCallAllowed ?? false;
       this.isFeedbackEmailAllowed = customer.isFeedbackEmailAllowed === true || customer.isFeedbackEmailAllowed === false
         ? customer.isFeedbackEmailAllowed
         : null;
       const cpEmailMandatory = customer.isCPEmailMandatry ?? customer.isCPEmailIDMandatory;
       this.isCPEmailMandatry = cpEmailMandatory === true || cpEmailMandatory === false
         ? cpEmailMandatory
         : null;
       this.customerSector = customer.customerSector || '';
       this.contactPerson = customer.contactPerson || '';
       this.locationOutIntervalInMinutes =customer.locationOutIntervalInMinutes || 0;
       //this.treatAsNewCustomerTillDate=new Date();
       this.customerCreationDate=new Date();
       this.panNo = customer.panNo || '';
       this.customerIdentityNumber = customer.customerIdentityNumber || '';
       this.gstCustomerType = customer.gstCustomerType || '';
       this.segment = customer.segment || '';
       this.businessType = customer.businessType || '';
       this.businessServices = customer.businessServices || '';
       this.isBillToShipToCustomer = customer.isBillToShipToCustomer ?? false;
       this.isAggregator = customer.isAggregator ?? false;
       this.aggregatorCustomerID = customer.aggregatorCustomerID || null;
       this.aggregatorCustomerName = customer.aggregatorCustomerName || '';
       this.showBillingInApp = customer.showBillingInApp ?? false;
       this.geocage = customer.geocage ?? false;
       this.showOdometerFromZero = customer.showOdometerFromZero ?? customer.ShowOdometerFromZero ?? false;
       this.showRatesOnB2B = customer.showRatesOnB2B ?? customer.ShowRatesOnB2B ?? false;
       this.isAppBasedCustomer = customer.isAppBasedCustomer ?? customer.IsAppBasedCustomer ?? 'No';
    }
  }
  
}

export class CustomerNameModel{
  customerName: string;
  isDuplicate: boolean;
}
