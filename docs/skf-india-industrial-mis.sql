-- SKF India (Industrial) MIS — reference SQL (runtime query built in SkfIndiaIndustrialMISSqlBuilder.cs)
-- Filters: active invoice rows, optional customer group / customer / invoice date / pickup date.
/*
  Column mapping (from customer Excel Sheet1):
  - GSTIN of SKF          -> InvoiceCustomer.CustomerGSTNumber
  - Submitted to          -> InvoiceSummary.BillSubmittedTo
  - Location              -> Reservation.ServiceLocation (OrganizationalEntity_1)
  - Name of Supplier      -> Eco company org (parent of InvoiceEcoBranch.BranchID)
  - GSTIN of supplier     -> InvoiceEcoBranch.BranchGSTNumber
  - Nature of Service     -> ServiceType via PackageType
  - SAC/HSN               -> InvoiceGST.GSTSAC or Invoice.HSN (general bill)
  - Place of supply       -> Invoice.PlaceOfSupply
  - Legal Entity          -> InvoiceCustomer.CustomerName
  - Type Of Car           -> Vehicle.Vehicle
  - Invoice no / date     -> Invoice.*
  - TRAVEL DATE           -> Reservation.PickupDate
  - Emp Code / Cost Code  -> Reservation.CustomerSpecificFields JSON
  - Name Of User          -> Guest.CustomerPersonName
  - Itinerary Number      -> IntegrationRequest.CustomerTravelRequestNumber
  - BASIC                 -> InvoiceCalculation.DutyTotalPackageAmount
  - FGR KM AMT            -> InvoicePackageFGR.FGRKMAmount
  - EXTRA KM/HR           -> InvoicePackageValues
  - Driver Allowance      -> InvoiceDriverAllowance
  - TOLL RECEIPT AMT      -> Toll + Parking + Fastag + RFID (TollParkingAgg CTE)
  - Total                 -> sum of charge lines (before GST)
  - SGST/CGST/IGST        -> InvoiceGST
  - Grand Total / Invoice Amt -> InvoiceCalculation.TotalAmountAfterGST
*/