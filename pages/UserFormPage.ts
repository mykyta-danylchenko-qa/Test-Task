import type { Locator } from '@playwright/test';
import type { EmployeeName } from '../utils/data';
import { AppPage } from './AppPage';
import { Autocomplete } from './components/Autocomplete';
import { Dropdown } from './components/Dropdown';

export interface NewUser {
  role: string;
  employee: EmployeeName;
  status: string;
  username: string;
  password: string;
}

export interface UserChanges {
  role: string;
  status: string;
}

export class UserFormPage extends AppPage {
  readonly path = '/web/index.php/admin/saveSystemUser';

  get form(): Locator {
    return this.page.locator('.orangehrm-card-container form');
  }

  // User Role and Status are both unnamed oxd-selects; Role is always first in the form, Status second.
  get roleDropdown(): Dropdown {
    return new Dropdown(this.form.locator('.oxd-select-wrapper').nth(0));
  }

  get statusDropdown(): Dropdown {
    return new Dropdown(this.form.locator('.oxd-select-wrapper').nth(1));
  }

  get employeeAutocomplete(): Autocomplete {
    return new Autocomplete(this.form.locator('.oxd-autocomplete-wrapper'));
  }

  get usernameInput(): Locator {
    return this.form.locator('input.oxd-input:not([type="password"])');
  }

  get passwordInput(): Locator {
    return this.form.locator('.user-password-cell input[type="password"]');
  }

  get confirmPasswordInput(): Locator {
    return this.form.locator('.user-password-row .oxd-grid-item:not(.user-password-cell) input[type="password"]');
  }

  get saveButton(): Locator {
    return this.form.locator('button[type="submit"]');
  }

  async addUser(user: NewUser): Promise<void> {
    await this.roleDropdown.selectOption(user.role);
    await this.employeeAutocomplete.selectOption(user.employee.lastName, user.employee.lastName);
    await this.statusDropdown.selectOption(user.status);
    await this.usernameInput.fill(user.username);
    await this.passwordInput.fill(user.password);
    await this.confirmPasswordInput.fill(user.password);
    await this.saveButton.click();
  }

  async editUser(changes: UserChanges): Promise<void> {
    await this.roleDropdown.selectOption(changes.role);
    await this.statusDropdown.selectOption(changes.status);
    await this.saveButton.click();
  }
}
