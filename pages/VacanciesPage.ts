import type { Locator } from '@playwright/test';
import { AppPage } from './AppPage';
import { DataTable } from './components/DataTable';
import { Dropdown } from './components/Dropdown';

export interface VacancyFilters {
  jobTitle: string;
  vacancy: string;
  hiringManager: string;
  status: string;
}

export class VacanciesPage extends AppPage {
  readonly path = '/web/index.php/recruitment/viewJobVacancy';

  get filterForm(): Locator {
    return this.page.locator('.oxd-table-filter form');
  }

  // The four filters are unnamed oxd-selects in a fixed order: Job Title, Vacancy, Hiring Manager, Status.
  get jobTitleFilter(): Dropdown {
    return this.filterDropdown(0);
  }

  get vacancyFilter(): Dropdown {
    return this.filterDropdown(1);
  }

  get hiringManagerFilter(): Dropdown {
    return this.filterDropdown(2);
  }

  get statusFilter(): Dropdown {
    return this.filterDropdown(3);
  }

  get searchButton(): Locator {
    return this.filterForm.locator('button[type="submit"]');
  }

  get table(): DataTable {
    return new DataTable(this.page.locator('.orangehrm-paper-container'));
  }

  // Recruitment's top menu tabs are Candidates, then Vacancies.
  get vacanciesTab(): Locator {
    return this.moduleTab(1);
  }

  async openVacanciesFromTopMenu(): Promise<void> {
    await this.vacanciesTab.click();
  }

  async searchVacancies(filters: VacancyFilters): Promise<void> {
    await this.jobTitleFilter.selectOption(filters.jobTitle);
    await this.vacancyFilter.selectOption(filters.vacancy);
    await this.hiringManagerFilter.selectOption(filters.hiringManager);
    await this.statusFilter.selectOption(filters.status);
    const vacanciesLoaded = this.page.waitForResponse(
      (response) => response.url().includes('/api/v2/recruitment/vacancies?') && response.request().method() === 'GET',
    );
    await this.searchButton.click();
    await vacanciesLoaded;
  }

  private filterDropdown(position: number): Dropdown {
    return new Dropdown(this.filterForm.locator('.oxd-select-wrapper').nth(position));
  }
}
