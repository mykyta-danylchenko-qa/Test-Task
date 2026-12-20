import type { Locator } from '@playwright/test';
import { BaseComponent } from './BaseComponent';

export class Autocomplete extends BaseComponent {
  get input(): Locator {
    return this.root.locator('input');
  }

  get options(): Locator {
    return this.root.locator('.oxd-autocomplete-dropdown .oxd-autocomplete-option');
  }

  async selectOption(searchText: string, optionText: string): Promise<void> {
    await this.input.fill(searchText);
    await this.options.filter({ hasText: optionText }).click();
  }
}
