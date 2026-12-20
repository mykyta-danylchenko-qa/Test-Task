import type { Locator } from '@playwright/test';
import { BaseComponent } from './BaseComponent';

export class Toast extends BaseComponent {
  // Toasts stack for a few seconds, so the newest one is the last in the container.
  get message(): Locator {
    return this.root.locator('.oxd-text--toast-message').last();
  }
}
