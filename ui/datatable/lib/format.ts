import { format, isValid, parseISO } from "date-fns";

const DEFAULT_DATE = "dd-MM-yyyy";
const DEFAULT_DATETIME = "dd-MM-yyyy HH:mm";
const DEFAULT_DATETIME_SECONDS = "dd-MM-yyyy HH:mm:ss";

function toDate(value: Date | number | string): Date | null {
  if (value instanceof Date) return isValid(value) ? value : null;
  if (typeof value === "number") {
    const date = new Date(value);
    return isValid(date) ? date : null;
  }
  const parsed = parseISO(value);
  if (isValid(parsed)) return parsed;
  const fallback = new Date(value);
  return isValid(fallback) ? fallback : null;
}

/**
 * Format a date to a readable string (default: `dd-MM-yyyy`).
 */
export function formatDate(
  date: Date | number | string,
  formatStr: string = DEFAULT_DATE,
): string {
  const value = toDate(date);
  if (!value) return "";
  return format(value, formatStr);
}

/**
 * Format a date-time (default: `dd-MM-yyyy HH:mm`).
 */
export function formatDateTime(
  date: Date | number | string,
  options?: { includeSeconds?: boolean; formatOverride?: string },
): string {
  const value = toDate(date);
  if (!value) return "";
  const formatStr =
    options?.formatOverride ??
    (options?.includeSeconds ? DEFAULT_DATETIME_SECONDS : DEFAULT_DATETIME);
  return format(value, formatStr);
}
