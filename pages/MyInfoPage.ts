import type { Download, Locator } from '@playwright/test';
import type { TestFile } from '../utils/files';
import { AppPage } from './AppPage';
import { DataTable } from './components/DataTable';

export class MyInfoPage extends AppPage {
  readonly path = '/web/index.php/pim/viewMyDetails';

  get attachmentsSection(): Locator {
    return this.page.locator('.orangehrm-attachment');
  }

  get addAttachmentButton(): Locator {
    return this.attachmentsSection.locator('.orangehrm-action-header button');
  }

  get attachmentForm(): Locator {
    return this.attachmentsSection.locator('form');
  }

  get fileInput(): Locator {
    return this.attachmentForm.locator('input[type="file"]');
  }

  get descriptionInput(): Locator {
    return this.attachmentForm.locator('textarea');
  }

  get saveAttachmentButton(): Locator {
    return this.attachmentForm.locator('button[type="submit"]');
  }

  get attachmentsTable(): DataTable {
    return new DataTable(this.attachmentsSection);
  }

  attachmentRow(description: string): Locator {
    return this.attachmentsTable.rowContaining(description);
  }

  async uploadAttachment(file: TestFile, description: string): Promise<void> {
    await this.addAttachmentButton.click();
    await this.fileInput.setInputFiles(file.path);
    await this.descriptionInput.fill(description);
    const attachmentsReloaded = this.page.waitForResponse(
      (response) => response.url().includes('/screen/personal/attachments?') && response.request().method() === 'GET',
    );
    await this.saveAttachmentButton.click();
    await attachmentsReloaded;
  }

  async downloadAttachment(description: string): Promise<Download> {
    const download = this.page.waitForEvent('download');
    await this.attachmentsTable.downloadButton(this.attachmentRow(description)).click();
    return download;
  }

  async requestAttachmentDeletion(description: string): Promise<void> {
    await this.attachmentsTable.deleteButton(this.attachmentRow(description)).click();
  }
}
