import { defineConfig } from 'allure';

// Used by `npm run allure:history`: every generated report appends the run to this file and shows trends.
export default defineConfig({
  name: 'OrangeHRM E2E',
  historyPath: './allure-history/history.jsonl',
  appendHistory: true,
});
