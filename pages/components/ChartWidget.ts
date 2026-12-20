import type { Locator } from '@playwright/test';
import { exactText } from '../../utils/text';
import { BaseComponent } from './BaseComponent';

export class ChartWidget extends BaseComponent {
  get title(): Locator {
    return this.root.locator('.orangehrm-dashboard-widget-name p');
  }

  get canvas(): Locator {
    return this.root.locator('.oxd-pie-chart canvas');
  }

  get legendLabels(): Locator {
    return this.root.locator('.oxd-chart-legend span.oxd-text');
  }

  get noContent(): Locator {
    return this.root.locator('.orangehrm-dashboard-widget-body-nocontent');
  }

  legendLabel(text: string): Locator {
    return this.legendLabels.filter({ hasText: exactText(text) });
  }
}
