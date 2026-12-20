import type { Locator } from '@playwright/test';
import { BasePage } from './BasePage';

export class LoginPage extends BasePage {
  readonly path = '/web/index.php/auth/login';

  get form(): Locator {
    return this.page.locator('.orangehrm-login-form form');
  }

  get usernameInput(): Locator {
    return this.form.locator('input[name="username"]');
  }

  get passwordInput(): Locator {
    return this.form.locator('input[name="password"]');
  }

  get usernameField(): Locator {
    return this.inputGroup(this.form, 'input[name="username"]');
  }

  get passwordField(): Locator {
    return this.inputGroup(this.form, 'input[name="password"]');
  }

  get loginButton(): Locator {
    return this.form.locator('button[type="submit"]');
  }

  get errorAlert(): Locator {
    return this.page.locator('.orangehrm-login-error .oxd-alert--error');
  }

  async fillCredentials(username: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
  }

  async login(username: string, password: string): Promise<void> {
    await this.fillCredentials(username, password);
    await this.loginButton.click();
  }
}
