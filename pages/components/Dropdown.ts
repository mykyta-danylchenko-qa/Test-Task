import type { Locator } from '@playwright/test';
import { exactText } from '../../utils/text';
import { BaseComponent } from './BaseComponent';

export class Dropdown extends BaseComponent {
  get selectedValue(): Locator {
    return this.root.locator('.oxd-select-text-input');
  }

  get options(): Locator {
    return this.root.locator('.oxd-select-dropdown .oxd-select-option');
  }

  async selectOption(value: string): Promise<void> {
    await this.root.locator('.oxd-select-text').click();
    await this.options.filter({ hasText: exactText(value) }).click();
  }
}
