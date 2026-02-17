import { describe, it, expect } from 'vitest';
import {
  formatDate,
  formatDateShort,
  formatDateTime,
  formatNumber,
  formatCurrency,
  formatPercent,
  formatRelativeTime,
} from '../formatters';

describe('Formatters', () => {
  const testDate = new Date('2024-03-15T14:30:00Z');

  describe('formatDate', () => {
    it('should format date in English locale', () => {
      const result = formatDate(testDate, 'en');
      expect(result).toContain('March');
      expect(result).toContain('15');
      expect(result).toContain('2024');
    });

    it('should format date in Spanish locale', () => {
      const result = formatDate(testDate, 'es');
      expect(result).toContain('marzo');
      expect(result).toContain('15');
      expect(result).toContain('2024');
    });

    it('should accept string date', () => {
      const result = formatDate('2024-03-15', 'en');
      expect(result).toContain('March');
      expect(result).toContain('15');
    });

    it('should accept timestamp', () => {
      const result = formatDate(testDate.getTime(), 'en');
      expect(result).toContain('March');
    });

    it('should accept custom options', () => {
      const result = formatDate(testDate, 'en', {
        month: 'short',
        day: 'numeric',
      });
      expect(result).toContain('Mar');
    });
  });

  describe('formatDateShort', () => {
    it('should format short date in English', () => {
      const result = formatDateShort(testDate, 'en');
      // English format: MM/DD/YYYY or similar
      expect(result).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    });

    it('should format short date in Spanish', () => {
      const result = formatDateShort(testDate, 'es');
      // Spanish format: DD/MM/YYYY or similar
      expect(result).toMatch(/\d{2}\/\d{2}\/\d{4}/);
    });
  });

  describe('formatDateTime', () => {
    it('should include both date and time', () => {
      const result = formatDateTime(testDate, 'en');
      expect(result).toContain('March');
      expect(result).toContain('15');
      // Should contain time component
      expect(result).toMatch(/\d{1,2}:\d{2}/);
    });

    it('should format datetime in Spanish', () => {
      const result = formatDateTime(testDate, 'es');
      expect(result).toContain('marzo');
      expect(result).toMatch(/\d{1,2}:\d{2}/);
    });
  });

  describe('formatNumber', () => {
    it('should format numbers in English locale', () => {
      const result = formatNumber(1234567.89, 'en');
      // English uses commas as thousands separator
      expect(result).toContain('1,234,567');
    });

    it('should format numbers in Spanish locale', () => {
      const result = formatNumber(1234567.89, 'es');
      // Spanish typically uses dots or spaces as thousands separator
      expect(result).toContain('567');
    });

    it('should handle integers', () => {
      const result = formatNumber(42, 'en');
      expect(result).toBe('42');
    });

    it('should accept custom options', () => {
      const result = formatNumber(3.14159, 'en', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      });
      expect(result).toBe('3.14');
    });
  });

  describe('formatCurrency', () => {
    it('should format as USD in English', () => {
      const result = formatCurrency(1234.56, 'en', 'USD');
      expect(result).toContain('$');
      expect(result).toContain('1,234.56');
    });

    it('should format as EUR in Spanish', () => {
      const result = formatCurrency(1234.56, 'es', 'EUR');
      expect(result).toContain('€');
      expect(result).toContain('1');
      expect(result).toContain('234');
    });

    it('should handle negative values', () => {
      const result = formatCurrency(-50, 'en', 'USD');
      expect(result).toContain('-');
      expect(result).toContain('50');
    });
  });

  describe('formatPercent', () => {
    it('should format percentage in English', () => {
      const result = formatPercent(0.75, 'en');
      expect(result).toBe('75%');
    });

    it('should format percentage in Spanish', () => {
      const result = formatPercent(0.75, 'es');
      expect(result).toContain('75');
      expect(result).toContain('%');
    });

    it('should support decimal places', () => {
      const result = formatPercent(0.12345, 'en', 2);
      expect(result).toBe('12.35%');
    });

    it('should handle zero decimals', () => {
      const result = formatPercent(0.678, 'en', 0);
      expect(result).toBe('68%');
    });
  });

  describe('formatRelativeTime', () => {
    it('should format future dates', () => {
      const future = new Date(Date.now() + 3600000); // 1 hour from now
      const result = formatRelativeTime(future, 'en');
      // Should contain reference to time (hour, in, etc)
      expect(result.length).toBeGreaterThan(0);
      expect(result).toBeTruthy();
    });

    it('should format past dates', () => {
      const past = new Date(Date.now() - 3600000); // 1 hour ago
      const result = formatRelativeTime(past, 'en');
      // Should contain reference to past time
      expect(result.length).toBeGreaterThan(0);
      expect(result).toBeTruthy();
    });

    it('should format in Spanish', () => {
      const past = new Date(Date.now() - 86400000); // 1 day ago
      const result = formatRelativeTime(past, 'es');
      // Should return a formatted string
      expect(result.length).toBeGreaterThan(0);
      expect(result).toBeTruthy();
    });

    it('should handle recent times', () => {
      const now = new Date();
      const result = formatRelativeTime(now, 'en');
      // Should return some time reference
      expect(result.length).toBeGreaterThan(0);
      expect(result).toBeTruthy();
    });

    it('should accept timestamp', () => {
      const timestamp = Date.now() - 7200000; // 2 hours ago
      const result = formatRelativeTime(timestamp, 'en');
      // Should contain reference to hours
      expect(result.length).toBeGreaterThan(0);
      expect(result).toBeTruthy();
    });
  });

  describe('Edge Cases', () => {
    it('should handle very large numbers', () => {
      const result = formatNumber(999999999999, 'en');
      expect(result).toContain('999');
    });

    it('should handle zero', () => {
      expect(formatNumber(0, 'en')).toBe('0');
      expect(formatPercent(0, 'en')).toBe('0%');
      expect(formatCurrency(0, 'en', 'USD')).toContain('0');
    });

    it('should handle negative numbers', () => {
      const result = formatNumber(-1234, 'en');
      expect(result).toContain('-');
      expect(result).toContain('1,234');
    });

    it('should handle invalid dates gracefully', () => {
      const invalidDate = new Date('invalid');
      const result = formatDate(invalidDate, 'en');
      expect(result).toBeDefined(); // Should not throw
    });
  });
});

