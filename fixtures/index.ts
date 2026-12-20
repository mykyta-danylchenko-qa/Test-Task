import { test as base, expect } from '@playwright/test';
import { DashboardPage } from '../pages/DashboardPage';
import { LoginPage } from '../pages/LoginPage';
import { MyInfoPage } from '../pages/MyInfoPage';
import { UserFormPage } from '../pages/UserFormPage';
import { UsersPage } from '../pages/UsersPage';
import { VacanciesPage } from '../pages/VacanciesPage';
import { type Employee, OrangeHrmApi } from '../utils/api/OrangeHrmApi';
import { generateEmployeeName, generateJobTitle, generateVacancyName } from '../utils/data';
import { fullName } from '../utils/formatting';

export interface PreparedVacancy {
  name: string;
  jobTitle: string;
  hiringManager: string;
  status: string;
}

interface Fixtures {
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  usersPage: UsersPage;
  userFormPage: UserFormPage;
  myInfoPage: MyInfoPage;
  vacanciesPage: VacanciesPage;
  api: OrangeHrmApi;
  employee: Employee;
  trackUserForCleanup: (username: string) => void;
  trackAttachmentForCleanup: (description: string) => void;
  vacancy: PreparedVacancy;
}

export const test = base.extend<Fixtures>({
  loginPage: async ({ page }, use) => use(new LoginPage(page)),
  dashboardPage: async ({ page }, use) => use(new DashboardPage(page)),
  usersPage: async ({ page }, use) => use(new UsersPage(page)),
  userFormPage: async ({ page }, use) => use(new UserFormPage(page)),
  myInfoPage: async ({ page }, use) => use(new MyInfoPage(page)),
  vacanciesPage: async ({ page }, use) => use(new VacanciesPage(page)),

  api: async ({ page }, use) => use(new OrangeHrmApi(page.request)),

  employee: async ({ api }, use) => {
    const employee = await api.createEmployee(generateEmployeeName());
    await use(employee);
    await api.deleteEmployee(employee.empNumber);
  },

  trackUserForCleanup: async ({ api }, use) => {
    const usernames: string[] = [];
    await use((username) => usernames.push(username));
    for (const username of usernames) {
      await api.deleteUsersByUsername(username);
    }
  },

  trackAttachmentForCleanup: async ({ api }, use) => {
    const descriptions: string[] = [];
    await use((description) => descriptions.push(description));
    if (descriptions.length === 0) return;
    const empNumber = await api.getMyEmpNumber();
    for (const description of descriptions) {
      await api.deleteAttachmentsByDescription(empNumber, description);
    }
  },

  vacancy: async ({ api }, use) => {
    const jobTitle = generateJobTitle();
    const jobTitleId = await api.createJobTitle(jobTitle);
    const hiringManager = await api.createEmployee(generateEmployeeName());
    const name = generateVacancyName();
    const vacancyId = await api.createVacancy({ name, jobTitleId, hiringManagerEmpNumber: hiringManager.empNumber });

    await use({ name, jobTitle, hiringManager: fullName(hiringManager), status: 'Active' });

    await api.deleteVacancy(vacancyId);
    await api.deleteJobTitle(jobTitleId);
    await api.deleteEmployee(hiringManager.empNumber);
  },
});

export { expect };
