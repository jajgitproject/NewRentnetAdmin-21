// @ts-nocheck
import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  standalone: true,
  selector: 'app-inventory-on-hold-alert',
  imports: [CommonModule],
  template: `
    <div class="vehicle-on-hold-alert" role="alert">
      <span class="vehicle-on-hold-alert__symbol" aria-hidden="true">&#9888;</span>
      <div class="vehicle-on-hold-alert__body">
        <strong>
          Vehicle {{ registrationNumber }} is on hold. Allotment not permitted.
        </strong>
        <br />
        Reason: {{ reason }}
        &nbsp; | &nbsp; Hold by: {{ holdBy }}
        &nbsp; | &nbsp; Since: {{ since }}
        <br />
        <small>
          Please contact the authorised BH/OH for release. Both Soft and Hard Allotment are restricted.
        </small>
      </div>
    </div>
  `,
  styles: [
    `
      .vehicle-on-hold-alert {
        display: flex;
        align-items: flex-start;
        gap: 12px;
        background: #fff1f1;
        border: 1px solid #edb4b8;
        border-left: 4px solid #c4313b;
        color: #9a2029;
        padding: 13px 15px;
        margin: 0 0 15px;
        border-radius: 3px;
        font-size: 12px;
        line-height: 1.65;
      }
      .vehicle-on-hold-alert strong {
        font-size: 14px;
        font-weight: 700;
      }
      .vehicle-on-hold-alert__symbol {
        font-size: 22px;
        line-height: 1.25;
        flex-shrink: 0;
      }
      .vehicle-on-hold-alert small {
        font-size: 11px;
      }
    `,
  ],
})
export class InventoryOnHoldAlertComponent {
  @Input() registrationNumber = '';
  @Input() reason = '—';
  @Input() holdBy = '—';
  @Input() since = '—';
}