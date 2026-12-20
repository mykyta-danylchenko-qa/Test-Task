import type { Locator, Response } from '@playwright/test';
import { AppPage } from './AppPage';
import { ChartWidget } from './components/ChartWidget';

export interface ChartLegends {
  subUnit: string[];
  location: string[];
}

interface DistributionResponse {
  data: ({ subunit?: { name: string }; location?: { name: string } } & { count: number })[];
  meta: { otherEmployeeCount: number; unassignedEmployeeCount: number };
}

export class DashboardPage extends AppPage {
  readonly path = '/web/index.php/dashboard/index';

  get chartWidgets(): Locator {
    return this.page.locator('.oxd-sheet.orangehrm-dashboard-widget').filter({ has: this.page.locator('.oxd-pie-chart') });
  }

  // The two distribution charts share the same markup and differ only by their title text,
  // so they are picked by their fixed order on the dashboard; the test asserts each title.
  get subUnitChart(): ChartWidget {
    return new ChartWidget(this.chartWidgets.nth(0));
  }

  get locationChart(): ChartWidget {
    return new ChartWidget(this.chartWidgets.nth(1));
  }

  // The charts show shared demo data, so the expected legends come from the responses the dashboard loads.
  async openWithChartLegends(): Promise<ChartLegends> {
    const subUnitResponse = this.waitForDistribution('/dashboard/employees/subunit');
    const locationResponse = this.waitForDistribution('/dashboard/employees/locations');
    await this.open();
    return {
      subUnit: legendFrom(await (await subUnitResponse).json()),
      location: legendFrom(await (await locationResponse).json()),
    };
  }

  private waitForDistribution(apiPath: string): Promise<Response> {
    return this.page.waitForResponse((response) => response.url().includes(`/api/v2${apiPath}`) && response.ok());
  }
}

// The legend lists the named items in the order received, then "Other" and "Unassigned" when their counts are above zero.
function legendFrom(response: DistributionResponse): string[] {
  const names = response.data.map((item) => (item.subunit ?? item.location)!.name);
  if (response.meta.otherEmployeeCount > 0) names.push('Other');
  if (response.meta.unassignedEmployeeCount > 0) names.push('Unassigned');
  return names;
}
