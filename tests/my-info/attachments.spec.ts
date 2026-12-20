import { expect, test } from '../../fixtures';
import { generateDescription } from '../../utils/data';
import { env } from '../../utils/env';
import { readDownload, readTestFile, testFiles } from '../../utils/files';
import { formatDate, formatFileSize } from '../../utils/formatting';

test('TC-ATT-01: Upload, verify, download and delete an attachment', async ({
  api,
  dashboardPage,
  myInfoPage,
  trackAttachmentForCleanup,
}) => {
  const file = testFiles.textAttachment;
  const fileContent = await readTestFile(file);
  const description = generateDescription();
  trackAttachmentForCleanup(description);

  await test.step('Open My Info', async () => {
    await dashboardPage.open();
    await dashboardPage.sideMenu.openMyInfo();
    await expect(myInfoPage.attachmentsSection).toBeVisible();
  });

  await test.step('Upload an attachment with a description', async () => {
    await myInfoPage.uploadAttachment(file, description);
    await expect(myInfoPage.toast.message).toHaveText('Successfully Saved');
    await expect(myInfoPage.attachmentForm).not.toBeVisible();
  });

  await test.step('Verify the file is uploaded and listed correctly', async () => {
    const stored = await api.findAttachmentByDescription(await api.getMyEmpNumber(), description);
    expect(stored, 'attachment stored on the server').toBeDefined();
    const dateFormat = await api.getDateFormat();

    const row = myInfoPage.attachmentRow(description);
    await expect(row).toHaveCount(1);
    await expect(myInfoPage.attachmentsTable.cells(row)).toHaveText([
      '',
      file.name,
      description,
      formatFileSize(fileContent.length),
      file.mimeType,
      formatDate(stored!.attachedDate, dateFormat),
      env.adminUsername,
      '',
    ]);
  });

  await test.step('Download the file and confirm its name and content', async () => {
    const download = await myInfoPage.downloadAttachment(description);
    expect(download.suggestedFilename()).toBe(file.name);
    expect(await readDownload(download)).toEqual(fileContent);
  });

  await test.step('Delete the attachment and confirm its removal', async () => {
    await myInfoPage.requestAttachmentDeletion(description);
    await expect(myInfoPage.confirmDialog.root).toBeVisible();
    await myInfoPage.confirmDialog.confirm();
    await expect(myInfoPage.toast.message).toHaveText('Successfully Deleted');
    await expect(myInfoPage.attachmentRow(description)).toHaveCount(0);
  });
});
