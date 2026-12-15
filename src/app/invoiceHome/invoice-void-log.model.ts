// @ts-nocheck

export class InvoiceVoidLogFieldRow {
  label: string;
  value: string;

  constructor(label: string, value: string) {
    this.label = label;
    this.value = value;
  }
}

export class InvoiceVoidLogCalculationSection {
  title: string;
  fields: InvoiceVoidLogFieldRow[];

  constructor(title: string, fields: InvoiceVoidLogFieldRow[]) {
    this.title = title;
    this.fields = fields;
  }
}

export class InvoiceVoidLogDisplayResolveRequest {
  invoiceTemplateIds: number[] = [];
  customerIds: number[] = [];
  vehicleTypeIds: number[] = [];
  branchIds: number[] = [];
  stateCodes: string[] = [];
}

export class InvoiceVoidLogDisplayResolution {
  invoiceTemplateNames: Record<string, string> = {};
  customerNames: Record<string, string> = {};
  vehicleTypeNames: Record<string, string> = {};
  branchNames: Record<string, string> = {};
  stateNames: Record<string, string> = {};

  constructor(api?: any) {
    this.invoiceTemplateNames = InvoiceVoidLogDisplayResolution.normalizeIntKeyMap(
      api?.invoiceTemplateNames ?? api?.InvoiceTemplateNames
    );
    this.customerNames = InvoiceVoidLogDisplayResolution.normalizeIntKeyMap(
      api?.customerNames ?? api?.CustomerNames
    );
    this.vehicleTypeNames = InvoiceVoidLogDisplayResolution.normalizeIntKeyMap(
      api?.vehicleTypeNames ?? api?.VehicleTypeNames
    );
    this.branchNames = InvoiceVoidLogDisplayResolution.normalizeIntKeyMap(
      api?.branchNames ?? api?.BranchNames
    );
    this.stateNames = InvoiceVoidLogDisplayResolution.normalizeStringKeyMap(
      api?.stateNames ?? api?.StateNames
    );
  }

  static normalizeIntKeyMap(source: any): Record<string, string> {
    if (!source || typeof source !== 'object') {
      return {};
    }
    const result: Record<string, string> = {};
    Object.keys(source).forEach((key) => {
      const value = source[key];
      if (value !== null && value !== undefined && String(value).trim() !== '') {
        result[String(key)] = String(value).trim();
      }
    });
    return result;
  }

  static normalizeStringKeyMap(source: any): Record<string, string> {
    return InvoiceVoidLogDisplayResolution.normalizeIntKeyMap(source);
  }
}

export class InvoiceVoidLogEntry {
  invoiceVoidLogID: number;
  invoiceID: number;
  invoiceVoidDate: string | Date | null;
  invoiceVoidTime: string | null;
  invoiceVoidByID: number;
  invoiceVoidByName: string;
  invoiceJsonWithInvoiceCalculation: string;
  prettyJson: string;
  invoiceFields: InvoiceVoidLogFieldRow[];
  invoiceCalculationSections: InvoiceVoidLogCalculationSection[];

  constructor(item?: any, display?: InvoiceVoidLogDisplayResolution) {
    this.invoiceVoidLogID = item?.invoiceVoidLogID ?? item?.InvoiceVoidLogID ?? 0;
    this.invoiceID = item?.invoiceID ?? item?.InvoiceID ?? 0;
    this.invoiceVoidDate = item?.invoiceVoidDate ?? item?.InvoiceVoidDate ?? null;
    this.invoiceVoidTime = item?.invoiceVoidTime ?? item?.InvoiceVoidTime ?? null;
    this.invoiceVoidByID = item?.invoiceVoidByID ?? item?.InvoiceVoidByID ?? 0;
    this.invoiceVoidByName = item?.invoiceVoidByName ?? item?.InvoiceVoidByName ?? '';
    this.invoiceJsonWithInvoiceCalculation =
      item?.invoiceJsonWithInvoiceCalculation ?? item?.InvoiceJsonWithInvoiceCalculation ?? '';
    this.prettyJson = InvoiceVoidLogEntry.formatPrettyJson(this.invoiceJsonWithInvoiceCalculation);
    const structured = InvoiceVoidLogEntry.parseStructuredUnderstandableFields(
      this.invoiceJsonWithInvoiceCalculation,
      display
    );
    this.invoiceFields = structured.invoiceFields;
    this.invoiceCalculationSections = structured.invoiceCalculationSections;
  }

  static buildResolveRequest(logItems: any[]): InvoiceVoidLogDisplayResolveRequest {
    const request = new InvoiceVoidLogDisplayResolveRequest();
    const templateIds = new Set<number>();
    const customerIds = new Set<number>();
    const vehicleTypeIds = new Set<number>();
    const branchIds = new Set<number>();
    const stateCodes = new Set<string>();

    (logItems || []).forEach((item) => {
      const raw =
        item?.invoiceJsonWithInvoiceCalculation ?? item?.InvoiceJsonWithInvoiceCalculation ?? '';
      InvoiceVoidLogEntry.collectResolveIdsFromJson(raw, {
        templateIds,
        customerIds,
        vehicleTypeIds,
        branchIds,
        stateCodes,
      });
    });

    request.invoiceTemplateIds = Array.from(templateIds);
    request.customerIds = Array.from(customerIds);
    request.vehicleTypeIds = Array.from(vehicleTypeIds);
    request.branchIds = Array.from(branchIds);
    request.stateCodes = Array.from(stateCodes);
    return request;
  }

  static collectResolveIdsFromJson(
    raw: string,
    targets: {
      templateIds: Set<number>;
      customerIds: Set<number>;
      vehicleTypeIds: Set<number>;
      branchIds: Set<number>;
      stateCodes: Set<string>;
    }
  ): void {
    if (!raw || !String(raw).trim()) {
      return;
    }
    try {
      const parsed = JSON.parse(raw);
      const invoice = parsed?.Invoice ?? parsed?.invoice;
      if (invoice && typeof invoice === 'object') {
        InvoiceVoidLogEntry.collectResolveIdsFromRecord(invoice, targets);
      }
      const calculations = parsed?.InvoiceCalculations ?? parsed?.invoiceCalculations ?? [];
      if (Array.isArray(calculations)) {
        calculations.forEach((calc) => {
          if (calc && typeof calc === 'object') {
            InvoiceVoidLogEntry.collectResolveIdsFromRecord(calc, targets);
          }
        });
      }
    } catch (e) {
      // ignore invalid snapshot JSON
    }
  }

  static collectResolveIdsFromRecord(
    record: Record<string, any>,
    targets: {
      templateIds: Set<number>;
      customerIds: Set<number>;
      vehicleTypeIds: Set<number>;
      branchIds: Set<number>;
      stateCodes: Set<string>;
    }
  ): void {
    InvoiceVoidLogEntry.addPositiveInt(targets.templateIds, InvoiceVoidLogEntry.readInt(record, 'InvoiceTemplateID'));
    InvoiceVoidLogEntry.addPositiveInt(targets.customerIds, InvoiceVoidLogEntry.readInt(record, 'CustomerID'));
    InvoiceVoidLogEntry.addPositiveInt(targets.vehicleTypeIds, InvoiceVoidLogEntry.readInt(record, 'VehicleTypeID'));
    InvoiceVoidLogEntry.addPositiveInt(targets.branchIds, InvoiceVoidLogEntry.readInt(record, 'BranchID'));

    const stateCode = InvoiceVoidLogEntry.readString(record, 'StateCode');
    if (stateCode) {
      targets.stateCodes.add(stateCode);
    }
  }

  static readInt(record: Record<string, any>, key: string): number {
    const pascal = record?.[key];
    const camel = record?.[key.charAt(0).toLowerCase() + key.slice(1)];
    const raw = pascal ?? camel;
    const parsed = Number(raw);
    return Number.isFinite(parsed) ? parsed : 0;
  }

  static readString(record: Record<string, any>, key: string): string {
    const pascal = record?.[key];
    const camel = record?.[key.charAt(0).toLowerCase() + key.slice(1)];
    const raw = pascal ?? camel;
    return raw === null || raw === undefined ? '' : String(raw).trim();
  }

  static addPositiveInt(target: Set<number>, value: number): void {
    if (value > 0) {
      target.add(value);
    }
  }

  static formatPrettyJson(raw: string): string {
    if (!raw || !String(raw).trim()) {
      return '';
    }
    try {
      return JSON.stringify(JSON.parse(raw), null, 2);
    } catch (e) {
      return raw;
    }
  }

  static parseStructuredUnderstandableFields(
    raw: string,
    display?: InvoiceVoidLogDisplayResolution
  ): {
    invoiceFields: InvoiceVoidLogFieldRow[];
    invoiceCalculationSections: InvoiceVoidLogCalculationSection[];
  } {
    if (!raw || !String(raw).trim()) {
      return { invoiceFields: [], invoiceCalculationSections: [] };
    }
    try {
      const parsed = JSON.parse(raw);
      const invoiceFields: InvoiceVoidLogFieldRow[] = [];
      const invoiceCalculationSections: InvoiceVoidLogCalculationSection[] = [];

      const invoice = parsed?.Invoice ?? parsed?.invoice;
      if (invoice && typeof invoice === 'object') {
        invoiceFields.push(...InvoiceVoidLogEntry.objectToFieldRows(invoice, display));
      }

      const calculations = parsed?.InvoiceCalculations ?? parsed?.invoiceCalculations ?? [];
      if (Array.isArray(calculations) && calculations.length) {
        calculations.forEach((calc, index) => {
          if (!calc || typeof calc !== 'object') {
            return;
          }
          const fields = InvoiceVoidLogEntry.objectToFieldRows(calc, display);
          invoiceCalculationSections.push(
            new InvoiceVoidLogCalculationSection(
              InvoiceVoidLogEntry.getCalculationSectionTitle(calc, index),
              fields
            )
          );
        });
      }

      if (!invoiceFields.length && !invoiceCalculationSections.length) {
        invoiceFields.push(new InvoiceVoidLogFieldRow('Details', raw));
      }

      return { invoiceFields, invoiceCalculationSections };
    } catch (e) {
      return {
        invoiceFields: [new InvoiceVoidLogFieldRow('Details', raw)],
        invoiceCalculationSections: [],
      };
    }
  }

  static getCalculationSectionTitle(calc: any, index: number): string {
    const calculationId =
      calc?.InvoiceCalculationID ?? calc?.invoiceCalculationID ?? calc?.InvoiceCalculationId;
    const dutySlipId = calc?.DutySlipID ?? calc?.dutySlipID ?? calc?.DutySlipId;
    if (calculationId) {
      return `InvoiceCalculation — ID ${calculationId}`;
    }
    if (dutySlipId) {
      return `InvoiceCalculation — Duty Slip ${dutySlipId}`;
    }
    return `InvoiceCalculation ${index + 1}`;
  }

  static objectToFieldRows(
    record: Record<string, any>,
    display?: InvoiceVoidLogDisplayResolution
  ): InvoiceVoidLogFieldRow[] {
    return Object.keys(record).map(
      (key) =>
        new InvoiceVoidLogFieldRow(
          key,
          InvoiceVoidLogEntry.formatFieldValue(key, record[key], record, display)
        )
    );
  }

  static formatFieldValue(
    key: string,
    value: any,
    record: Record<string, any>,
    display?: InvoiceVoidLogDisplayResolution
  ): string {
    const base = InvoiceVoidLogEntry.formatValue(value);
    if (!display || base === '—') {
      return base;
    }

    let name = '';
    switch (key) {
      case 'InvoiceTemplateID':
        name = display.invoiceTemplateNames[String(InvoiceVoidLogEntry.readInt(record, 'InvoiceTemplateID'))] || '';
        break;
      case 'CustomerID':
        name = display.customerNames[String(InvoiceVoidLogEntry.readInt(record, 'CustomerID'))] || '';
        break;
      case 'VehicleTypeID':
        name = display.vehicleTypeNames[String(InvoiceVoidLogEntry.readInt(record, 'VehicleTypeID'))] || '';
        break;
      case 'BranchID':
        name = display.branchNames[String(InvoiceVoidLogEntry.readInt(record, 'BranchID'))] || '';
        break;
      case 'StateCode': {
        const code = InvoiceVoidLogEntry.readString(record, 'StateCode');
        name = display.stateNames[code] || '';
        break;
      }
      default:
        break;
    }

    if (name) {
      return `${base} — ${name}`;
    }
    return base;
  }

  static formatValue(value: any): string {
    if (value === null || value === undefined) {
      return '—';
    }
    if (typeof value === 'object') {
      try {
        return JSON.stringify(value);
      } catch (e) {
        return String(value);
      }
    }
    return String(value);
  }

  get actionDateTimeDisplay(): string {
    const datePart = this.invoiceVoidDate
      ? new Date(this.invoiceVoidDate).toLocaleDateString('en-GB')
      : '';
    const timePart = (this.invoiceVoidTime || '').toString().substring(0, 8);
    return [datePart, timePart].filter((x) => !!x).join(' ');
  }
}