import { test as setup } from '@playwright/test';
import { loginViaApi } from '../utils/api/auth';
import { env } from '../utils/env';
import { adminStorageState } from '../utils/paths';

setup('authenticate as Admin', async ({ page }) => {
  await loginViaApi(page.request, env.adminUsername, env.adminPassword);
  await page.context().storageState({ path: adminStorageState });
});
