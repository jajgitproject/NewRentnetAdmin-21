// @ts-nocheck
export class CustomerGroupInvoiceTemplate {
  customerGroupInvoiceTemplateID: number;
  invoiceTemplateID: number;
  customerGroupID: number;
  startDate: Date;
  endDate: Date;
  startDateString: string;
  endDateString: string;
  invoiceTemplateName: string;
  activationStatus: boolean;
  userID: number;

  constructor(customerGroupInvoiceTemplate) {
    this.customerGroupInvoiceTemplateID = customerGroupInvoiceTemplate.customerGroupInvoiceTemplateID || -1;
    this.invoiceTemplateID = customerGroupInvoiceTemplate.invoiceTemplateID || '';
    this.customerGroupID = customerGroupInvoiceTemplate.customerGroupID || '';
    this.invoiceTemplateName = customerGroupInvoiceTemplate.invoiceTemplateName || '';
    this.startDateString = customerGroupInvoiceTemplate.startDateString || '';
    this.endDateString = customerGroupInvoiceTemplate.endDateString || '';
    this.activationStatus = customerGroupInvoiceTemplate.activationStatus || '';
    this.startDate = new Date();
    this.endDate = new Date();
  }
}