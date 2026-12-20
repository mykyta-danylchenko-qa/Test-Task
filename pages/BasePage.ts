import type { Locator, Page } from '@playwright/test';

export abstract class BasePage {
  abstract readonly path: string;

  constructor(protected readonly page: Page) {}

  async open(): Promise<void> {
    await this.page.goto(this.path);
  }

  inputGroup(container: Locator, innerSelector: string): Locator {
    return container.locator('.oxd-input-group').filter({ has: this.page.locator(innerSelector) });
  }

  fieldError(field: Locator): Locator {
    return field.locator('.oxd-input-field-error-message');
  }
}
