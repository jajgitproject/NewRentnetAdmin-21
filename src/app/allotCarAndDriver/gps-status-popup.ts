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

function gpsRow(label: string, value: string): string {
  return `<div style="display:flex;align-items:flex-start;gap:12px;margin:0 0 8px;text-align:left;line-height:1.45;">
    <span style="flex:0 0 140px;font-weight:700;color:#212121;">${escapeGpsHtml(label)}</span>
    <span style="flex:1;color:#424242;word-break:break-word;">${escapeGpsHtml(value)}</span>
  </div>`;
}

function gpsFieldText(result: any): string {
  if (result == null) {
    return '';
  }
  if (typeof result !== 'string') {
    const details = result.details ?? result.Details;
    const fromDetails = details?.gps_status ?? details?.gpsStatus ?? details?.GpsStatus;
    const direct = result.gps_status ?? result.gpsStatus;
    const field = fromDetails ?? direct;
    if (field != null && String(field).trim() !== '') {
      return String(field).trim();
    }
    const status = result.status ?? result.Status;
    if (status != null && String(status).trim() !== '') {
      return String(status).trim();
    }
  }
  return String(result);
}

function gpsFullText(value: any): string {
  if (value == null) {
    return '';
  }
  if (typeof value === 'string') {
    return value;
  }
  return [
    value.status,
    value.Status,
    value.message,
    value.Message,
    value.code,
    value.Code,
    gpsFieldText(value)
  ]
    .filter((part) => part != null && String(part).trim() !== '')
    .map((part) => String(part))
    .join(' ');
}

export function isGpsWorkingStatus(value: any): boolean {
  const text = gpsFieldText(value).trim();
  if (!text) {
    return false;
  }
  if (text.toLowerCase() === 'working') {
    return true;
  }
  return /"gps_status"\s*:\s*"working"/i.test(text);
}

export function isGpsNotFoundStatus(value: any): boolean {
  const text = gpsFullText(value).toLowerCase();
  if (!text || isGpsWorkingStatus(value)) {
    return false;
  }
  if (text === 'gps not found' || text === 'not installed') {
    return true;
  }
  return (
    text.includes('not found') ||
    text.includes('"code":404') ||
    text.includes('"code": 404') ||
    /"vehicle_found"\s*:\s*false/i.test(text)
  );
}

export function gpsWorkingLabel(value: any): string {
  const text = gpsFullText(value).trim();
  if (!text) {
    return '';
  }
  if (isGpsWorkingStatus(value)) {
    return 'Working';
  }
  if (isGpsNotFoundStatus(value)) {
    return 'Not Installed';
  }
  return 'Not Working';
}

export function readGpsResponseMessage(result: any): string {
  return gpsWorkingLabel(result) || 'Not Working';
}

function buildGpsStatusHtml(result: any): string {
  const answer = gpsWorkingLabel(result) || 'Not Working';
  return `<div style="text-align:left;">${gpsRow('GPS status', answer)}</div>`;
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
