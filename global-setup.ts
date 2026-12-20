import { rmSync } from 'node:fs';
import { allureResultsDir } from './utils/paths';

// allure-playwright adds result files to the folder on every run, so old runs would mix into the report.
export default function globalSetup(): void {
  rmSync(allureResultsDir, { recursive: true, force: true });
}
