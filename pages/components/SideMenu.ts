import type { Locator } from '@playwright/test';
import { BaseComponent } from './BaseComponent';

export class SideMenu extends BaseComponent {
  get adminLink(): Locator {
    return this.root.locator('a[href$="/admin/viewAdminModule"]');
  }

  get myInfoLink(): Locator {
    return this.root.locator('a[href$="/pim/viewMyDetails"]');
  }

  get recruitmentLink(): Locator {
    return this.root.locator('a[href$="/recruitment/viewRecruitmentModule"]');
  }

  async openAdmin(): Promise<void> {
    await this.adminLink.click();
  }

  async openMyInfo(): Promise<void> {
    await this.myInfoLink.click();
  }

  async openRecruitment(): Promise<void> {
    await this.recruitmentLink.click();
  }
}
