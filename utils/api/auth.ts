import type { APIRequestContext } from '@playwright/test';

const loginPath = '/web/index.php/auth/login';
const validatePath = '/web/index.php/auth/validate';

// The login page renders the CSRF token as a Vue prop: :token="&quot;<token>&quot;"
function extractCsrfToken(html: string): string {
  const match = html.match(/:token="&quot;(.+?)&quot;"/);
  if (!match) {
    throw new Error('CSRF token not found on the login page');
  }
  return match[1];
}

export async function loginViaApi(request: APIRequestContext, username: string, password: string): Promise<void> {
  const loginPage = await request.get(loginPath);
  const token = extractCsrfToken(await loginPage.text());

  const response = await request.post(validatePath, {
    form: { _token: token, username, password },
  });

  if (!response.url().includes('/dashboard/index')) {
    throw new Error(`API login failed for "${username}": ended on ${response.url()}`);
  }
}
