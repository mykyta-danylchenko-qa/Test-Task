import type { Locator } from '@playwright/test';
import { BaseComponent } from './BaseComponent';

export class TopBar extends BaseComponent {
  get moduleTitle(): Locator {
    return this.root.locator('.oxd-topbar-header-breadcrumb-module');
  }

  get userDropdown(): Locator {
    return this.root.locator('.oxd-userdropdown-tab');
  }

  get logoutLink(): Locator {
    return this.root.locator('.oxd-dropdown-menu a[href$="/auth/logout"]');
  }

  async openUserMenu(): Promise<void> {
    await this.userDropdown.click();
  }

  async logout(): Promise<void> {
    await this.openUserMenu();
    await this.logoutLink.click();
  }
}
