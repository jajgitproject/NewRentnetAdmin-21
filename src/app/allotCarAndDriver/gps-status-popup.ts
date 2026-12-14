// @ts-nocheck
import Swal from 'sweetalert2';

export function readGpsStatusText(result: any): string {
  const ok = result?.ok === true || result?.Ok === true;
  if (!ok) {
    return 'GPS status could not be read';
  }
  const text = result.status || result.Status || result.message || result.Message || '';
  return String(text).trim();
}

export function isGpsFailedOrInactive(status: string): boolean {
  const text = String(status || '').trim().toLowerCase();
  if (!text || text === 'reading gps status...' || text === 'gps status could not be read') {
    return false;
  }
  return text.includes('failed') || text.includes('inactive');
}

export function isGpsNotWorking(status: string): boolean {
  const text = String(status || '').trim().toLowerCase();
  if (!text) {
    return false;
  }
  return (
    text.includes('failed') ||
    text.includes('inactive') ||
    text.includes('fail') ||
    text.includes('error') ||
    text.includes('could not be read') ||
    text.includes('not working') ||
    text.includes('not active')
  );
}

function escapeGpsHtml(value: string): string {
  return String(value || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function cleanGpsText(value: any): string {
  return String(value ?? '')
    .replace(/<[^>]*>/g, ' ')
    .replace(/Deprecated:[\s\S]*?(?=\{|$)/gi, ' ')
    .replace(/Warning:[\s\S]*?(?=\{|$)/gi, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function labelGpsField(name: string): string {
  return String(name || '')
    .replace(/_/g, ' ')
    .replace(/([a-z])([A-Z])/g, '$1 $2')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function gpsRow(label: string, value: string): string {
  return `<div style="display:flex;align-items:flex-start;gap:12px;margin:0 0 8px;text-align:left;line-height:1.45;">
    <span style="flex:0 0 140px;font-weight:700;color:#212121;">${escapeGpsHtml(label)}</span>
    <span style="flex:1;color:#424242;word-break:break-word;">${escapeGpsHtml(value)}</span>
  </div>`;
}

export function readGpsResponseMessage(result: any): string {
  if (typeof result === 'string') {
    return cleanGpsText(result) || 'GPS status could not be read';
  }
  const status = cleanGpsText(result?.status ?? result?.Status ?? '');
  if (status) {
    return status;
  }
  const message = cleanGpsText(result?.message ?? result?.Message ?? '');
  if (message) {
    return message;
  }
  return 'GPS status could not be read';
}

function buildGpsStatusHtml(result: any): string {
  if (result == null || typeof result === 'string') {
    const text = readGpsResponseMessage(result);
    return `<div style="text-align:left;">${gpsRow('Status', text)}</div>`;
  }

  const rows: string[] = [];
  const vehicle = cleanGpsText(result.vehicleNumber ?? result.VehicleNumber ?? '');
  const status = cleanGpsText(result.status ?? result.Status ?? '');
  const code = cleanGpsText(result.code ?? result.Code ?? '');
  const message = cleanGpsText(result.message ?? result.Message ?? '');
  if (vehicle) {
    rows.push(gpsRow('Vehicle number', vehicle));
  }
  rows.push(gpsRow('Status', status || message || 'GPS status could not be read'));
  if (code) {
    rows.push(gpsRow('Code', code));
  }
  if (message && message !== status) {
    rows.push(gpsRow('Message', message));
  }

  const details = result.details ?? result.Details;
  if (details && typeof details === 'object') {
    Object.keys(details).forEach((key) => {
      const value = cleanGpsText(details[key]);
      if (value) {
        rows.push(gpsRow(labelGpsField(key), value));
      }
    });
  }

  return `<div style="text-align:left;">${rows.join('')}</div>`;
}

export function showGpsStatusResponsePopup(result: any): Promise<boolean> {
  return Swal.fire({
    title: 'GPS status',
    html: buildGpsStatusHtml(result),
    icon: 'info',
    width: 520,
    showCancelButton: false,
    showCloseButton: true,
    confirmButtonText: 'OK',
    allowOutsideClick: false,
    allowEscapeKey: true
  }).then((popupResult) => popupResult?.isConfirmed === true);
}

export function showGpsInactivePopup(status: string): Promise<void> {
  if (!isGpsFailedOrInactive(status)) {
    return Promise.resolve();
  }
  const safeStatus = String(status || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
  return Swal.fire({
    title: 'GPS not active',
    html: `The GPS for this vehicle is not active or working.<br><br>Status: <b>${safeStatus}</b><br><br>You can continue with allotment.`,
    icon: 'warning',
    showCancelButton: true,
    showCloseButton: true,
    confirmButtonText: 'OK',
    cancelButtonText: 'Cancel',
    allowOutsideClick: true,
    allowEscapeKey: true
  }).then(() => undefined);
}
