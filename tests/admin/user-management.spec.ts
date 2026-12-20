import { expect, test } from '../../fixtures';
import { generatePassword, generateUsername } from '../../utils/data';
import { fullName } from '../../utils/formatting';

test('TC-USR-01: Admin can add, verify, edit and delete a user', async ({
  page,
  dashboardPage,
  usersPage,
  userFormPage,
  employee,
  trackUserForCleanup,
}) => {
  const user = {
    role: 'ESS',
    employee,
    status: 'Enabled',
    username: generateUsername(),
    password: generatePassword(),
  };
  const changes = { role: 'Admin', status: 'Disabled' };
  trackUserForCleanup(user.username);

  await test.step('Open Admin → User Management → Users', async () => {
    await dashboardPage.open();
    await dashboardPage.sideMenu.openAdmin();
    await usersPage.openUsersFromTopMenu();
    await expect(page).toHaveURL(usersPage.path);
  });

  await test.step('Open the Add User form', async () => {
    await usersPage.openAddForm();
    await expect(page).toHaveURL(userFormPage.path);
  });

  await test.step('Add a new user', async () => {
    await userFormPage.addUser(user);
    await expect(userFormPage.toast.message).toHaveText('Successfully Saved');
    await expect(page).toHaveURL(usersPage.path);
  });

  await test.step('Verify the user appears in the list with correct details', async () => {
    await usersPage.searchByUsername(user.username);
    await expect(usersPage.table.rows).toHaveCount(1);
    await expect(usersPage.table.cells(usersPage.userRow(user.username))).toHaveText([
      '',
      user.username,
      user.role,
      fullName(employee),
      user.status,
      '',
    ]);
  });

  await test.step('Edit the user role and status', async () => {
    await usersPage.openEditForm(user.username);
    await userFormPage.editUser(changes);
    await expect(userFormPage.toast.message).toHaveText('Successfully Updated');
    await expect(page).toHaveURL(usersPage.path);
  });

  await test.step('Verify the edited details in the list', async () => {
    await usersPage.searchByUsername(user.username);
    await expect(usersPage.table.cells(usersPage.userRow(user.username))).toHaveText([
      '',
      user.username,
      changes.role,
      fullName(employee),
      changes.status,
      '',
    ]);
  });

  await test.step('Delete the user', async () => {
    await usersPage.requestUserDeletion(user.username);
    await expect(usersPage.confirmDialog.root).toBeVisible();
    await usersPage.confirmDialog.confirm();
    await expect(usersPage.toast.message).toHaveText('Successfully Deleted');
  });

  await test.step('Verify the user no longer appears in the list', async () => {
    await usersPage.searchByUsername(user.username);
    await expect(usersPage.userRow(user.username)).toHaveCount(0);
    await expect(usersPage.table.recordsFound).toHaveText('No Records Found');
  });
});
