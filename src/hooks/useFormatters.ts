import { useTranslation } from 'react-i18next';
import { useMemo } from 'react';
import {
  formatDate as formatDateUtil,
  formatDateShort as formatDateShortUtil,
  formatDateTime as formatDateTimeUtil,
  formatNumber as formatNumberUtil,
  formatCurrency as formatCurrencyUtil,
  formatPercent as formatPercentUtil,
  formatRelativeTime as formatRelativeTimeUtil,
} from '@/utils/formatters';

/**
 * Custom hook that provides formatting utilities that automatically
 * use the current i18n locale
 */
export function useFormatters() {
  const { i18n } = useTranslation();
  const locale = i18n.language;

  return useMemo(
    () => ({
      /**
       * Format a date according to the current locale
       */
      formatDate: (date: Date | string | number, options?: Intl.DateTimeFormatOptions) =>
        formatDateUtil(date, locale, options),

      /**
       * Format a date as short format
       */
      formatDateShort: (date: Date | string | number) => formatDateShortUtil(date, locale),

      /**
       * Format a date with time
       */
      formatDateTime: (date: Date | string | number) => formatDateTimeUtil(date, locale),

      /**
       * Format a number according to the current locale
       */
      formatNumber: (value: number, options?: Intl.NumberFormatOptions) =>
        formatNumberUtil(value, locale, options),

      /**
       * Format a number as currency
       */
      formatCurrency: (value: number, currency: string = 'USD') =>
        formatCurrencyUtil(value, locale, currency),

      /**
       * Format a number as percentage
       */
      formatPercent: (value: number, decimals: number = 0) =>
        formatPercentUtil(value, locale, decimals),

      /**
       * Format a relative time
       */
      formatRelativeTime: (date: Date | string | number) =>
        formatRelativeTimeUtil(date, locale),

      /**
       * Get the current locale
       */
      locale,
    }),
    [locale]
  );
}

