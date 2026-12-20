import type { Locator } from '@playwright/test';
import { AppPage } from './AppPage';
import { DataTable } from './components/DataTable';

export class UsersPage extends AppPage {
  readonly path = '/web/index.php/admin/viewSystemUsers';

  get filterForm(): Locator {
    return this.page.locator('.oxd-table-filter form');
  }

  get usernameFilterInput(): Locator {
    return this.filterForm.locator('input.oxd-input');
  }

  get searchButton(): Locator {
    return this.filterForm.locator('button[type="submit"]');
  }

  get addButton(): Locator {
    return this.page.locator('.orangehrm-header-container button');
  }

  get table(): DataTable {
    return new DataTable(this.page.locator('.orangehrm-paper-container'));
  }

  get userManagementTab(): Locator {
    return this.moduleTab(0);
  }

  // "Users" is the only item in the User Management menu.
  get usersMenuItem(): Locator {
    return this.userManagementTab.locator('.oxd-topbar-body-nav-tab-link');
  }

  userRow(username: string): Locator {
    return this.table.rowContaining(username);
  }

  async openUsersFromTopMenu(): Promise<void> {
    await this.userManagementTab.click();
    await this.usersMenuItem.click();
  }

  async searchByUsername(username: string): Promise<void> {
    await this.usernameFilterInput.fill(username);
    const usersLoaded = this.page.waitForResponse(
      (response) => response.url().includes('/api/v2/admin/users?') && response.request().method() === 'GET',
    );
    await this.searchButton.click();
    await usersLoaded;
  }

  async openAddForm(): Promise<void> {
    await this.addButton.click();
  }

  async openEditForm(username: string): Promise<void> {
    const userLoaded = this.page.waitForResponse((response) => /\/api\/v2\/admin\/users\/\d+$/.test(response.url()));
    await this.table.editButton(this.userRow(username)).click();
    await userLoaded;
  }

  async requestUserDeletion(username: string): Promise<void> {
    await this.table.deleteButton(this.userRow(username)).click();
  }
}
