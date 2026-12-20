# OrangeHRM E2E Tests (Playwright + TypeScript)

End-to-end tests for the [OrangeHRM demo](https://opensource-demo.orangehrmlive.com/), written for the
QA Automation Engineer task.

| Spec section | Test case(s) | Spec file |
|---|---|---|
| 2.1 Login | TC-LOGIN-01 … 06 (positive, negative, data-driven required fields, logout, redirect) | `tests/login/login.spec.ts` |
| 2.2 Admin → User Management | TC-USR-01 add → verify → edit → delete | `tests/admin/user-management.spec.ts` |
| 2.3 My Info → Attachments | TC-ATT-01 upload → verify → download → delete | `tests/my-info/attachments.spec.ts` |
| 2.4 Dashboard charts | TC-DASH-01 two chart widgets + negative assertions | `tests/dashboard/dashboard.spec.ts` |
| 2.5 Recruitment → Vacancies | TC-VAC-01 search with filters | `tests/recruitment/vacancies.spec.ts` |

Every automated test title starts with the ID of its manual test case (e.g. `TC-USR-01`). The task PDF and the
manual test cases are kept locally in `docs/` and are not part of this repository.

## Prerequisites

- Node.js 20+
- Internet access to the demo site

## Setup

```bash
npm install
npx playwright install chromium
cp .env.example .env   # then fill in BASE_URL, ADMIN_USERNAME, ADMIN_PASSWORD
```

## Running the tests

```bash
npm test                         # whole suite (Chromium)
npm run test:login               # login tests only
npx playwright test tests/admin  # one module
npx playwright test --headed     # watch the browser
npm run report                   # open the Playwright HTML report of the last run
npm run allure:last-run          # Allure report of the latest run only
npm run allure:history           # Allure report of the latest run + trends from earlier runs
npm run allure:open              # open the generated Allure report in the browser
npm run typecheck                # TypeScript check
```

The `setup` project (`tests/auth.setup.ts`) logs in once via HTTP and saves the session to
`playwright/.auth/admin.json`; the `chromium` project reuses it. The suite runs on Chromium only,
at a 1920×1080 viewport.

## Project structure

```
pages/
  BasePage.ts          abstract: path + open(), form helpers (inputGroup, fieldError)
  AppPage.ts           abstract: pages behind login (topBar, sideMenu, toast, confirmDialog, moduleTab)
  LoginPage.ts, DashboardPage.ts, UsersPage.ts, UserFormPage.ts, MyInfoPage.ts, VacanciesPage.ts
  components/
    BaseComponent.ts   abstract: wraps a root Locator
    TopBar, SideMenu, Toast, ConfirmDialog, Dropdown, Autocomplete, DataTable, ChartWidget
fixtures/index.ts      page objects, API client, data setup + cleanup fixtures
utils/
  api/auth.ts          loginViaApi (CSRF token + /auth/validate)
  api/OrangeHrmApi.ts  REST client (/web/index.php/api/v2) for setup and cleanup
  data.ts              unique data generators
  env.ts, paths.ts, files.ts, formatting.ts, text.ts
test-data/
  login-required-fields.json   data for the data-driven login test
  files/qa-attachment.txt      committed upload file
tests/                 spec files grouped by module
global-setup.ts        clears old Allure results before every run
allure-history.config.mjs  Allure config used by allure:history
```

## Approach

- **Page Object Model in two layers.** Abstract bases (`BasePage`, `AppPage`, `BaseComponent`) hold what is
  shared; concrete pages compose reusable components. Locators are getters returning `Locator`; page objects
  perform user actions and never assert. All assertions are web-first `expect` calls in the specs.
- **Locators** use stable attributes and OrangeHRM component classes (`name`, `href`, `.oxd-*`,
  `.orangehrm-*`), never visible text. Where the app offers nothing but position (unnamed filter
  dropdowns, top-menu tabs, the two pie charts), the position is used and commented, and the test asserts the
  visible title so a wrong pick fails loudly.
- **One end-to-end test per spec section 2.2–2.5**, each PDF step as a `test.step`. Login has several cases
  because the spec only says "verify the login functionality".
- **Test data** is generated per run (unique usernames, descriptions, employees, job titles, vacancies) and
  created via API where it is a precondition. Everything the test creates is registered for cleanup up front
  and deleted via API in fixture teardown, so runs stay repeatable even when a test fails.
- **Shared demo data is not hard-coded.** The dashboard legends are compared with the responses the page
  itself loaded; dates use the Admin → Localization format and the server's stored date; file sizes use the
  app's decimal-unit format.
- **Data-driven:** the required-field login test runs once per entry in `test-data/login-required-fields.json`.
- **Reports:** list reporter in the console, Playwright HTML report in `playwright-report/`, and an
  Allure report (`allure-playwright` writes raw results to `allure-results/`; the Allure 3 CLI, which runs on
  Node and needs no Java, builds `allure-report/`). Old Allure results are cleared at the start of every run
  (`global-setup.ts`), however the tests were started, and the report folder is rebuilt from scratch.
  `allure:last-run` shows only the latest run. `allure:history` shows the same run and also appends it to
  `allure-history/history.jsonl` (local, not committed), so the report shows trends and changes across every
  run built with that command. Each `test.step` appears as a step in both
  reports; screenshots on failure, trace on retry.

## Use of AI tools

An AI coding assistant (Claude Code) was used as a pair programmer, working within a set of project
rules I defined (scope, architecture, locator rules, code style). It was used to:

- draft the manual test cases from the task PDF, which were then reviewed and refined;
- inspect the live application (via Playwright MCP and Playwright scripts) to collect locators and the REST
  API endpoints used for test data;
- write the framework code: page objects and components, fixtures with data setup and cleanup, utilities,
  and the end-to-end tests;
- run the suite, investigate failures, and draft this README.


## Assumptions and limitations

- The demo site is public and shared: other people may change or reset data at any time. Tests depend only on
  data they create; the dashboard test reads its expected values at run time.
- The pie chart is drawn on a `<canvas>`, so slice values cannot be read from the DOM; the test validates the
  title, the canvas, and the legend (labels, order, uniqueness, absent items).
- Attachments are added to the logged-in Admin's own employee record (My Info).
- The Admin credentials in `.env.example` are left blank; the demo shows them on its login page.

## Suggestions for improvement

- Run in CI (GitHub Actions) with the HTML report published as an artifact.
- Keep Allure history between CI runs to show trends.
- Add an API-level smoke check before the run to fail fast when the demo site is down.
