import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { render, screen, act, fireEvent } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import QuickNotes from '../QuickNotes';

const renderWithI18n = (component: React.ReactElement) =>
  render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);

describe('QuickNotes', () => {
  const mockOnChange = vi.fn();

  const defaultProps = {
    notes: '',
    onChange: mockOnChange,
  };

  beforeEach(() => {
    mockOnChange.mockClear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('Rendering', () => {
    it('renders section title', () => {
      renderWithI18n(<QuickNotes {...defaultProps} />);
      expect(screen.getByText(/quick notes/i)).toBeInTheDocument();
    });

    it('renders textarea with placeholder', () => {
      renderWithI18n(<QuickNotes {...defaultProps} />);
      expect(screen.getByPlaceholderText(/add notes about your adventure/i)).toBeInTheDocument();
    });

    it('renders character counter starting at 0', () => {
      renderWithI18n(<QuickNotes {...defaultProps} />);
      expect(screen.getByText('0 / 5000')).toBeInTheDocument();
    });

    it('renders with existing notes', () => {
      renderWithI18n(<QuickNotes {...defaultProps} notes="Hello world" />);
      expect(screen.getByDisplayValue('Hello world')).toBeInTheDocument();
    });

    it('does not show save indicator initially', () => {
      renderWithI18n(<QuickNotes {...defaultProps} />);
      expect(screen.queryByText(/saving/i)).not.toBeInTheDocument();
      expect(screen.queryByText(/saved/i)).not.toBeInTheDocument();
    });
  });

  describe('Character counter', () => {
    it('updates counter as user types', () => {
      renderWithI18n(<QuickNotes {...defaultProps} />);

      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Hello' } });

      expect(screen.getByText('5 / 5000')).toBeInTheDocument();
    });

    it('counter turns red near limit', () => {
      renderWithI18n(<QuickNotes {...defaultProps} notes={'x'.repeat(4900)} />);
      expect(screen.getByText('4900 / 5000')).toHaveClass('text-red-500');
    });

    it('counter is normal color below limit', () => {
      renderWithI18n(<QuickNotes {...defaultProps} notes="short" />);
      expect(screen.getByText('5 / 5000')).toHaveClass('text-gray-400');
    });
  });

  describe('Auto-save', () => {
    it('calls onChange after 2 second debounce', () => {
      renderWithI18n(<QuickNotes {...defaultProps} />);

      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Test note' } });
      act(() => vi.advanceTimersByTime(2000));

      expect(mockOnChange).toHaveBeenCalledWith('Test note');
    });

    it('does not call onChange before debounce fires', () => {
      renderWithI18n(<QuickNotes {...defaultProps} />);

      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'T' } });
      act(() => vi.advanceTimersByTime(500));

      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('shows Saving... when debounce fires', () => {
      renderWithI18n(<QuickNotes {...defaultProps} />);

      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'A' } });
      act(() => vi.advanceTimersByTime(2000));

      expect(screen.getByText(/saving/i)).toBeInTheDocument();
    });

    it('shows Saved after saving completes', () => {
      renderWithI18n(<QuickNotes {...defaultProps} />);

      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'A' } });
      act(() => vi.advanceTimersByTime(2000));
      act(() => vi.advanceTimersByTime(500));

      expect(screen.getByText(/saved/i)).toBeInTheDocument();
    });

    it('debounce resets when user keeps typing', () => {
      renderWithI18n(<QuickNotes {...defaultProps} />);

      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Hi' } });
      act(() => vi.advanceTimersByTime(1000));
      fireEvent.change(screen.getByRole('textbox'), { target: { value: 'Hi there' } });
      act(() => vi.advanceTimersByTime(1000));

      // Only 1s since last change — debounce hasn't fired
      expect(mockOnChange).not.toHaveBeenCalled();
    });
  });

  describe('Max length', () => {
    it('trims input to 5000 characters on change', () => {
      renderWithI18n(<QuickNotes {...defaultProps} />);
      const longText = 'x'.repeat(5010);

      fireEvent.change(screen.getByRole('textbox'), { target: { value: longText } });

      expect(screen.getByRole('textbox')).toHaveValue('x'.repeat(5000));
    });
  });
});
