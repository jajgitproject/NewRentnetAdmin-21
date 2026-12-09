export interface SupplierEmailTableRow {
  reservationId: string;
  guestName: string;
  guestMobile: string;
  pickupDate: string;
  releasingDate: string;
  reportTime: string;
  city: string;
  carBooked: string;
  package: string;
  pickupAddress: string;
  dropAddress: string;
  refNo: string;
  requestNo: string;
}

export const SUPPLIER_EMAIL_LOGO_CID = 'eco';

export interface BuildSupplierEmailHtmlOptions {
  signatoryName?: string;
  /** When true, return styles + body fragment only (no full HTML document). */
  fragment?: boolean;
}

function safeString(value: unknown): string {
  if (value === null || value === undefined) {
    return '';
  }
  return String(value).trim();
}

function escapeHtml(value: string | number | null | undefined): string {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatReportTimeDisplay(value: string): string {
  const text = safeString(value);
  if (!text || text === 'N/A') {
    return 'N/A';
  }
  const match = text.match(/^(\d{1,2}):(\d{2})/);
  if (match) {
    return `${match[1].padStart(2, '0')}:${match[2]}`;
  }
  return text;
}

export function mapMailPreviewRows(previewRows: any[]): SupplierEmailTableRow[] {
  return (previewRows || []).map((row: any) => ({
    reservationId: String(row.reservationId ?? row.ReservationId ?? 'N/A'),
    guestName: safeString(row.guestName ?? row.GuestName) || 'N/A',
    guestMobile: safeString(row.guestMobile ?? row.GuestMobile) || 'N/A',
    pickupDate: safeString(row.pickupDate ?? row.PickupDate) || 'N/A',
    releasingDate: safeString(row.releasingDate ?? row.ReleasingDate) || 'N/A',
    reportTime: formatReportTimeDisplay(safeString(row.reportTime ?? row.ReportTime)),
    city: safeString(row.city ?? row.City) || 'N/A',
    carBooked: safeString(row.carBooked ?? row.CarBooked) || 'N/A',
    package: safeString(row.package ?? row.Package) || 'N/A',
    pickupAddress: safeString(row.pickupAddress ?? row.PickupAddress) || 'N/A',
    dropAddress: safeString(row.dropAddress ?? row.DropAddress) || 'N/A',
    refNo: safeString(row.refNo ?? row.RefNo) || 'N/A',
    requestNo: safeString(row.requestNo ?? row.RequestNo) || 'N/A',
  }));
}

export function buildSupplierEmailSignatureHtml(options: {
  signatoryName?: string;
}): string {
  const signatory = escapeHtml(safeString(options.signatoryName) || 'ECO Mobility');
  const logoSrc = `cid:${SUPPLIER_EMAIL_LOGO_CID}`;

  return `
    <p>Thanks &amp; Regards,<br />${signatory}</p>
    <div class="mail-footer">
      <img src="${logoSrc}" alt="ECO Mobility" width="100" style="width:100px;height:auto;display:block;" />
      <p><strong>ECO Mobility</strong></p>
      <div class="footer-contact">
        <strong>24x7 Reservations:</strong> T: +91-11-4079-4079 |
        E: <a href="mailto:cars@ecosmobility.com">cars@ecosmobility.com</a> |
        W: <a href="https://www.ecosmobility.com">www.ecosmobility.com</a><br />
        Ground Transportation in 100+ cities in India and 30+ countries worldwide<br />
        Chauffeured Car Rental | Employee Transportation Service | Self Drive
      </div>
    </div>`;
}

function getSupplierEmailTemplateStyles(): string {
  return `<style>
    body {
      margin: 0;
      padding: 16px;
      font-family: Arial, Helvetica, sans-serif;
      color: #111;
      background: #ffffff;
      line-height: 1.45;
      font-size: 14px;
    }
    .mail-wrap {
      max-width: 1100px;
      margin: 0 auto;
    }
    .preview-meta p {
      margin: 8px 0;
    }
    .preview-meta hr {
      border: 0;
      border-top: 1px solid #ccc;
      margin: 16px 0;
    }
    .mail-table {
      width: 100%;
      border-collapse: collapse;
      table-layout: fixed;
      font-size: 12px;
      margin: 16px 0;
    }
    .mail-table th,
    .mail-table td {
      border: 1px solid #ddd;
      padding: 8px 6px;
      text-align: left;
      vertical-align: top;
      word-break: break-word;
    }
    .mail-table th {
      background: #eeeeee;
      font-weight: 700;
    }
    .mail-footer {
      margin-top: 16px;
      font-size: 14px;
      color: #555;
    }
    .mail-footer a {
      color: #0066cc;
    }
    .footer-contact {
      margin-top: 12px;
      line-height: 1.5;
    }
  </style>`;
}

function buildMailTableHtml(rows: SupplierEmailTableRow[]): string {
  const body = rows
    .map(
      (row) => `<tr>
          <td>${escapeHtml(row.reservationId)}</td>
          <td>${escapeHtml(row.guestName)}</td>
          <td>${escapeHtml(row.guestMobile)}</td>
          <td>${escapeHtml(row.pickupDate)}</td>
          <td>${escapeHtml(row.releasingDate)}</td>
          <td>${escapeHtml(row.reportTime)}</td>
          <td>${escapeHtml(row.city)}</td>
          <td>${escapeHtml(row.carBooked)}</td>
          <td>${escapeHtml(row.package)}</td>
          <td>${escapeHtml(row.pickupAddress)}</td>
          <td>${escapeHtml(row.dropAddress)}</td>
          <td>${escapeHtml(row.refNo)}</td>
          <td>${escapeHtml(row.requestNo)}</td>
        </tr>`
    )
    .join('');

  return `<table class="mail-table">
      <thead>
        <tr>
          <th>Reservation No.</th>
          <th>Guest Name</th>
          <th>Guest Mobile</th>
          <th>Pickup Date</th>
          <th>Releasing Date</th>
          <th>Report Time</th>
          <th>City</th>
          <th>Car Booked</th>
          <th>Package</th>
          <th>Pickup Address</th>
          <th>Drop Address</th>
          <th>Ref No</th>
          <th>Request No</th>
        </tr>
      </thead>
      <tbody>${body}</tbody>
    </table>`;
}

function buildSupplierEmailBodyContent(
  tableHtml: string,
  options?: BuildSupplierEmailHtmlOptions
): string {
  const signature = buildSupplierEmailSignatureHtml({
    signatoryName: options?.signatoryName,
  });

  return `
  <div class="mail-wrap">
    <p>Namaste, Dear Service Partner,</p>
    <p>Greetings from ECO Mobility!</p>
    <p>Kindly arrange the vehicle as per the below reservation details and confirm your acceptance by return email.</p>
    ${tableHtml}
    <p>Thank you for your continued support and partnership.</p>
    ${signature}
  </div>`;
}

/** Same HTML envelope as Bulk Mail To Supplier (MTSFormDialogComponent). */
export function buildSupplierEmailSendHtml(
  previewRows: any[],
  options?: BuildSupplierEmailHtmlOptions
): string {
  const rows = mapMailPreviewRows(previewRows);
  const tableHtml = buildMailTableHtml(rows);
  const styles = getSupplierEmailTemplateStyles();
  const bodyContent = buildSupplierEmailBodyContent(tableHtml, options);

  if (options?.fragment) {
    return `${styles}${bodyContent}`;
  }

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Email To Supplier</title>
  ${styles}
</head>
<body>
${bodyContent}
</body>
</html>`;
}

/** Browsers cannot load cid: images; use only for in-app Preview Email (send HTML still uses cid:eco). */
export function applySupplierEmailPreviewLogoDisplay(html: string): string {
  const logoUrl =
    typeof window !== 'undefined' && window.location?.origin
      ? `${window.location.origin}/assets/images/logoeco1.png`
      : 'assets/images/logoeco1.png';
  const cidPattern = new RegExp(
    `src=["']cid:${SUPPLIER_EMAIL_LOGO_CID}["']`,
    'gi'
  );
  return (html || '').replace(cidPattern, `src="${logoUrl}"`);
}