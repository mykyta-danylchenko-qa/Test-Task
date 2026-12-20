import { expect, test } from '../../fixtures';

test('TC-VAC-01: Search vacancies with filters and confirm the results', async ({
  page,
  dashboardPage,
  vacanciesPage,
  vacancy,
}) => {
  await test.step('Open Recruitment → Vacancies', async () => {
    await dashboardPage.open();
    await dashboardPage.sideMenu.openRecruitment();
    await vacanciesPage.openVacanciesFromTopMenu();
    await expect(page).toHaveURL(vacanciesPage.path);
  });

  await test.step('Apply the filters and confirm the results', async () => {
    await vacanciesPage.searchVacancies({
      jobTitle: vacancy.jobTitle,
      vacancy: vacancy.name,
      hiringManager: vacancy.hiringManager,
      status: vacancy.status,
    });

    await expect(vacanciesPage.table.rows).toHaveCount(1);
    await expect(vacanciesPage.table.recordsFound).toHaveText('(1) Record Found');
    await expect(vacanciesPage.table.cells(vacanciesPage.table.rows)).toHaveText([
      '',
      vacancy.name,
      vacancy.jobTitle,
      vacancy.hiringManager,
      vacancy.status,
      '',
    ]);
  });
});
