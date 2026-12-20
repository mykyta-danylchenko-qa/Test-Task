import type { Locator } from '@playwright/test';
import { BaseComponent } from './BaseComponent';

export class ConfirmDialog extends BaseComponent {
  get confirmButton(): Locator {
    return this.root.locator('.orangehrm-modal-footer .oxd-button--label-danger');
  }

  get cancelButton(): Locator {
    return this.root.locator('.orangehrm-modal-footer .oxd-button--ghost');
  }

  async confirm(): Promise<void> {
    await this.confirmButton.click();
  }
}
