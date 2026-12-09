/**
 * Formatting helpers for currency, dates, percentages, and files.
 */

export type SupportedCurrency = "INR" | "USD" | "EUR" | "GBP";

const SUPPORTED_CURRENCIES: SupportedCurrency[] = ["INR", "USD", "EUR", "GBP"];

function resolveDefaultCurrency(): SupportedCurrency {
  const envCurrency = process.env.NEXT_PUBLIC_DEFAULT_CURRENCY?.toUpperCase() as
    | SupportedCurrency
    | undefined;
  if (envCurrency && SUPPORTED_CURRENCIES.includes(envCurrency)) {
    return envCurrency;
  }
  return "INR";
}

const DEFAULT_CURRENCY: SupportedCurrency = resolveDefaultCurrency();

/**
 * Formats a monetary amount into a clean currency string.
 * Default is INR (₹) with Indian number grouping or standard international formatting.
 */
export function formatCurrency(
  amount: number,
  currency: SupportedCurrency = DEFAULT_CURRENCY
): string {
  const validAmount = Number.isFinite(amount) ? amount : 0;

  try {
    return new Intl.NumberFormat(currency === "INR" ? "en-IN" : "en-US", {
      style: "currency",
      currency,
      maximumFractionDigits: 2,
      minimumFractionDigits: 0,
    }).format(validAmount);
  } catch {
    return `${currency} ${validAmount.toFixed(2)}`;
  }
}

/**
 * Formats an ISO string or Date into a human-readable date (e.g. 'Oct 14, 2026').
 */
export function formatDate(dateInput?: string | Date | null): string {
  if (!dateInput) return "—";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

/**
 * Formats a date into a clean HTML input date format (YYYY-MM-DD).
 */
export function formatDateForInput(dateInput?: string | Date | null): string {
  if (!dateInput) return "";
  const date = new Date(dateInput);
  if (isNaN(date.getTime())) return "";
  return date.toISOString().split("T")[0];
}

/**
 * Formats bytes into KB, MB, or GB.
 */
export function formatBytes(bytes?: number): string {
  if (!bytes || bytes === 0) return "0 B";
  const k = 1024;
  const sizes = ["B", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

