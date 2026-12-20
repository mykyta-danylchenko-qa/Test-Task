import { expect, test } from '../../fixtures';

const invalidLabels = ['', 'undefined', 'null', 'NaN'];
const aggregateLabels = ['Other', 'Unassigned'];

test('TC-DASH-01: Validate two chart widgets, including negative assertions', async ({ page, dashboardPage }) => {
  const legends = await test.step('Open the Dashboard', async () => {
    const loadedLegends = await dashboardPage.openWithChartLegends();
    await expect(page).toHaveURL(dashboardPage.path);
    return loadedLegends;
  });

  const charts = [
    {
      name: 'Sub Unit',
      widget: dashboardPage.subUnitChart,
      title: 'Employee Distribution by Sub Unit',
      legend: legends.subUnit,
      otherLegend: legends.location,
    },
    {
      name: 'Location',
      widget: dashboardPage.locationChart,
      title: 'Employee Distribution by Location',
      legend: legends.location,
      otherLegend: legends.subUnit,
    },
  ];

  for (const chart of charts) {
    await test.step(`Validate the ${chart.name} chart`, async () => {
      await expect(chart.widget.title).toHaveText(chart.title);
      await expect(chart.widget.canvas).toBeVisible();
      await expect(chart.widget.legendLabels).toHaveText(chart.legend);
    });

    await test.step(`Negative checks on the ${chart.name} chart`, async () => {
      await expect(chart.widget.noContent).toHaveCount(0);
      for (const label of invalidLabels) {
        await expect(chart.widget.legendLabel(label)).toHaveCount(0);
      }
      for (const label of chart.legend) {
        await expect(chart.widget.legendLabel(label), `"${label}" is listed once`).toHaveCount(1);
      }
      for (const label of aggregateLabels.filter((aggregate) => !chart.legend.includes(aggregate))) {
        await expect(chart.widget.legendLabel(label)).toHaveCount(0);
      }
      for (const label of chart.otherLegend.filter((item) => !chart.legend.includes(item))) {
        await expect(chart.widget.legendLabel(label)).toHaveCount(0);
      }
    });
  }
});
