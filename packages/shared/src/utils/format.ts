import { DEFAULT_CURRENCY, type SupportedCurrency } from '../constants/pricing';

const currencyFormatters = new Map<string, Intl.NumberFormat>();

function getCurrencyFormatter(currency: SupportedCurrency, locale: string): Intl.NumberFormat {
  const key = `${currency}-${locale}`;
  let formatter = currencyFormatters.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      style: 'currency',
      currency,
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });
    currencyFormatters.set(key, formatter);
  }
  return formatter;
}

export function formatPrice(
  cents: number | null | undefined,
  currency: SupportedCurrency = DEFAULT_CURRENCY,
  locale: string = 'en-IE',
): string {
  if (cents == null) return '—';
  const formatter = getCurrencyFormatter(currency, locale);
  return formatter.format(cents / 100);
}

export function formatNumber(value: number, locale: string = 'en-IE'): string {
  return new Intl.NumberFormat(locale).format(value);
}

export function formatPercentage(value: number, decimals: number = 1): string {
  return `${(value * 100).toFixed(decimals)}%`;
}

export function formatPriceChange(
  changeCents: number,
  currency: SupportedCurrency = DEFAULT_CURRENCY,
): { text: string; isPositive: boolean; isNeutral: boolean } {
  const isPositive = changeCents > 0;
  const isNeutral = changeCents === 0;
  const prefix = isPositive ? '+' : '';
  const text = `${prefix}${formatPrice(Math.abs(changeCents), currency)}`;
  return { text, isPositive, isNeutral };
}

export function formatPercentageChange(
  value: number,
): { text: string; isPositive: boolean; isNeutral: boolean } {
  const isPositive = value > 0;
  const isNeutral = value === 0;
  const prefix = isPositive ? '+' : '';
  const text = `${prefix}${(value * 100).toFixed(2)}%`;
  return { text, isPositive, isNeutral };
}

export function formatRelativeTime(dateString: string, locale: string = 'en'): string {
  const date = new Date(dateString);
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffSeconds = Math.floor(diffMs / 1000);
  const diffMinutes = Math.floor(diffSeconds / 60);
  const diffHours = Math.floor(diffMinutes / 60);
  const diffDays = Math.floor(diffHours / 24);

  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

  if (diffDays > 30) return rtf.format(-Math.floor(diffDays / 30), 'month');
  if (diffDays > 0) return rtf.format(-diffDays, 'day');
  if (diffHours > 0) return rtf.format(-diffHours, 'hour');
  if (diffMinutes > 0) return rtf.format(-diffMinutes, 'minute');
  return rtf.format(-diffSeconds, 'second');
}
