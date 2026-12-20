import loginRequiredFieldCases from '../../test-data/login-required-fields.json';
import { expect, test } from '../../fixtures';
import { loginViaApi } from '../../utils/api/auth';
import { generatePassword, generateUsername } from '../../utils/data';
import { env } from '../../utils/env';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Login', () => {
  test.beforeEach(async ({ loginPage }) => {
    await loginPage.open();
  });

  test('TC-LOGIN-01: Admin logs in with valid credentials', async ({ page, loginPage, dashboardPage }) => {
    await loginPage.fillCredentials(env.adminUsername, env.adminPassword);
    await expect(loginPage.usernameInput).toHaveValue(env.adminUsername);
    await expect(loginPage.passwordInput).toHaveAttribute('type', 'password');

    await loginPage.loginButton.click();

    await expect(page).toHaveURL(dashboardPage.path);
    await expect(dashboardPage.topBar.moduleTitle).toHaveText('Dashboard');
    await expect(dashboardPage.topBar.userDropdown).toBeVisible();
  });

  test('TC-LOGIN-02: Login fails with invalid password', async ({ page, loginPage, dashboardPage }) => {
    await loginPage.login(env.adminUsername, generatePassword());

    await expect(loginPage.errorAlert).toHaveText('Invalid credentials');
    await expect(page).toHaveURL(loginPage.path);
    await expect(dashboardPage.topBar.userDropdown).not.toBeVisible();
  });

  test('TC-LOGIN-03: Login fails with non-existent username', async ({ page, loginPage }) => {
    await loginPage.login(generateUsername(), generatePassword());

    await expect(loginPage.errorAlert).toHaveText('Invalid credentials');
    await expect(page).toHaveURL(loginPage.path);
  });

  for (const data of loginRequiredFieldCases) {
    test(`TC-LOGIN-04: Required field validation - ${data.case}`, async ({ page, loginPage }) => {
      await loginPage.login(data.fillUsername ? env.adminUsername : '', data.fillPassword ? env.adminPassword : '');

      const usernameError = loginPage.fieldError(loginPage.usernameField);
      const passwordError = loginPage.fieldError(loginPage.passwordField);
      if (data.fillUsername) {
        await expect(usernameError).toHaveCount(0);
      } else {
        await expect(usernameError).toHaveText('Required');
      }
      if (data.fillPassword) {
        await expect(passwordError).toHaveCount(0);
      } else {
        await expect(passwordError).toHaveText('Required');
      }
      await expect(loginPage.errorAlert).toHaveCount(0);
      await expect(page).toHaveURL(loginPage.path);
    });
  }

  test('TC-LOGIN-05: Logged-in user can log out', async ({ page, loginPage, dashboardPage }) => {
    // Logging out ends the session on the server, so this test uses its own session, not the shared one.
    await loginViaApi(page.request, env.adminUsername, env.adminPassword);
    await dashboardPage.open();

    await test.step('Open the user dropdown', async () => {
      await dashboardPage.topBar.openUserMenu();
      await expect(dashboardPage.topBar.logoutLink).toBeVisible();
    });

    await test.step('Log out', async () => {
      await dashboardPage.topBar.logoutLink.click();
      await expect(page).toHaveURL(loginPage.path);
      await expect(loginPage.form).toBeVisible();
    });

    await test.step('Open the dashboard after logout', async () => {
      await dashboardPage.open();
      await expect(page).toHaveURL(loginPage.path);
    });
  });

  test('TC-LOGIN-06: Protected page redirects to login when not authenticated', async ({ page, loginPage, dashboardPage }) => {
    await dashboardPage.open();

    await expect(page).toHaveURL(loginPage.path);
    await expect(loginPage.form).toBeVisible();
  });
});
