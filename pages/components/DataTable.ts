import type { Locator } from '@playwright/test';
import { BaseComponent } from './BaseComponent';

export class DataTable extends BaseComponent {
  get rows(): Locator {
    return this.root.locator('.oxd-table-body .oxd-table-card');
  }

  get recordsFound(): Locator {
    return this.root.locator('.orangehrm-horizontal-padding > span.oxd-text');
  }

  rowContaining(text: string): Locator {
    return this.rows.filter({ hasText: text });
  }

  cells(row: Locator): Locator {
    return row.locator('.oxd-table-cell');
  }

  editButton(row: Locator): Locator {
    return this.actionButton(row, 'i.bi-pencil-fill');
  }

  deleteButton(row: Locator): Locator {
    return this.actionButton(row, 'i.bi-trash');
  }

  downloadButton(row: Locator): Locator {
    return this.actionButton(row, 'i.bi-download');
  }

  private actionButton(row: Locator, iconSelector: string): Locator {
    return row.locator('.oxd-table-cell-actions button').filter({ has: this.page.locator(iconSelector) });
  }
}
