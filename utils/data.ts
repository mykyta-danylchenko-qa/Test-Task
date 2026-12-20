function uniqueSuffix(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

export interface EmployeeName {
  firstName: string;
  lastName: string;
}

export function generateUsername(): string {
  return `qa_user_${uniqueSuffix()}`;
}

// Satisfies the demo's password policy: at least 7 characters, one lower-case letter and one number.
export function generatePassword(): string {
  return `Qa1!${uniqueSuffix()}`;
}

export function generateEmployeeName(): EmployeeName {
  return { firstName: 'Qa', lastName: `Employee${uniqueSuffix()}` };
}

export function generateDescription(): string {
  return `QA upload ${uniqueSuffix()}`;
}

export function generateVacancyName(): string {
  return `QA Vacancy ${uniqueSuffix()}`;
}

export function generateJobTitle(): string {
  return `QA Title ${uniqueSuffix()}`;
}
