export type CalendarPeriod = 'Daily' | 'Weekly' | 'Monthly' | 'Yearly';

export interface DateRange {
  from_date: string;
  to_date: string;
}

// The backend uses Asia/Kolkata. Its current offset is UTC+05:30; shifting the
// instant before reading UTC calendar fields avoids device-local and ISO-date
// conversion differences while retaining date-only values for the API.
const FINANCIAL_TIMEZONE_OFFSET_MS = 5.5 * 60 * 60 * 1000;
const DAY_MS = 24 * 60 * 60 * 1000;

function formatDate(date: Date): string {
  const year = date.getUTCFullYear();
  const month = String(date.getUTCMonth() + 1).padStart(2, '0');
  const day = String(date.getUTCDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getFinancialToday(now: Date): Date {
  const shifted = new Date(now.getTime() + FINANCIAL_TIMEZONE_OFFSET_MS);
  return new Date(Date.UTC(
    shifted.getUTCFullYear(),
    shifted.getUTCMonth(),
    shifted.getUTCDate(),
  ));
}

export function getCalendarDateRange(period: CalendarPeriod, now = new Date()): DateRange {
  const today = getFinancialToday(now);
  const year = today.getUTCFullYear();
  const month = today.getUTCMonth();
  let start: Date;

  switch (period) {
    case 'Daily':
      start = today;
      break;
    case 'Weekly': {
      const daysSinceMonday = (today.getUTCDay() + 6) % 7;
      start = new Date(today.getTime() - daysSinceMonday * DAY_MS);
      break;
    }
    case 'Monthly':
      start = new Date(Date.UTC(year, month, 1));
      break;
    case 'Yearly':
      start = new Date(Date.UTC(year, 0, 1));
      break;
  }

  return { from_date: formatDate(start), to_date: formatDate(today) };
}
