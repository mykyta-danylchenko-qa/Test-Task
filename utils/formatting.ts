import type { EmployeeName } from './data';

export function fullName(employee: EmployeeName): string {
  return `${employee.firstName} ${employee.lastName}`;
}

// OrangeHRM uses decimal units (1 kB = 1000 B) with two decimals, e.g. "45.00 B", "53.16 kB".
export function formatFileSize(bytes: number): string {
  const units = ['B', 'kB', 'MB'];
  let size = bytes;
  let unit = 0;
  while (size >= 1000 && unit < units.length - 1) {
    size /= 1000;
    unit++;
  }
  return `${size.toFixed(2)} ${units[unit]}`;
}

// Formats an ISO date (yyyy-mm-dd) with an OrangeHRM date format from Admin → Localization, e.g. "Y-d-m".
export function formatDate(isoDate: string, dateFormat: string): string {
  const [year, month, day] = isoDate.split('-');
  const parts: Record<string, string> = { Y: year, m: month, d: day };
  return dateFormat.replace(/[Ymd]/g, (token) => parts[token]);
}
