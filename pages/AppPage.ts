import type { Locator } from '@playwright/test';
import { BasePage } from './BasePage';
import { ConfirmDialog } from './components/ConfirmDialog';
import { SideMenu } from './components/SideMenu';
import { Toast } from './components/Toast';
import { TopBar } from './components/TopBar';

export abstract class AppPage extends BasePage {
  get topBar(): TopBar {
    return new TopBar(this.page.locator('.oxd-topbar'));
  }

  get sideMenu(): SideMenu {
    return new SideMenu(this.page.locator('.oxd-sidepanel'));
  }

  get toast(): Toast {
    return new Toast(this.page.locator('.oxd-toast-container'));
  }

  get confirmDialog(): ConfirmDialog {
    return new ConfirmDialog(this.page.locator('.orangehrm-dialog-popup'));
  }

  // Module tabs in the top menu have no id, name or href (href="#"), only their caption, so they are picked by position.
  moduleTab(position: number): Locator {
    return this.page.locator('.oxd-topbar-body-nav-tab').nth(position);
  }
}
