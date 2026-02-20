import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import TokenCounter from '../TokenCounter';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('TokenCounter', () => {
  const mockOnChange = vi.fn();
  const mockOnDelete = vi.fn();

  const defaultProps = {
    label: 'Test Token',
    icon: '🎲',
    value: 3,
    onChange: mockOnChange,
  };

  beforeEach(() => {
    mockOnChange.mockClear();
    mockOnDelete.mockClear();
  });

  describe('Rendering', () => {
    it('renders label and icon', () => {
      renderWithI18n(<TokenCounter {...defaultProps} />);

      expect(screen.getByText(/🎲 Test Token/)).toBeInTheDocument();
    });

    it('renders current value', () => {
      renderWithI18n(<TokenCounter {...defaultProps} value={7} />);

      expect(screen.getByText('7')).toBeInTheDocument();
    });

    it('renders default steps [-1, +1, +5]', () => {
      renderWithI18n(<TokenCounter {...defaultProps} />);

      expect(screen.getByLabelText(/decrease test token by 1/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/increase test token by 1/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/increase test token by 5/i)).toBeInTheDocument();
    });

    it('renders custom steps when provided', () => {
      renderWithI18n(<TokenCounter {...defaultProps} steps={[-5, -1, 1, 5]} />);

      expect(screen.getByLabelText(/decrease test token by 5/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/decrease test token by 1/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/increase test token by 1/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/increase test token by 5/i)).toBeInTheDocument();
    });

    it('does not render delete button when onDelete is not provided', () => {
      renderWithI18n(<TokenCounter {...defaultProps} />);

      expect(screen.queryByLabelText(/delete test token/i)).not.toBeInTheDocument();
    });

    it('renders delete button when onDelete is provided', () => {
      renderWithI18n(<TokenCounter {...defaultProps} onDelete={mockOnDelete} />);

      expect(screen.getByLabelText(/delete test token/i)).toBeInTheDocument();
    });
  });

  describe('Step buttons', () => {
    it('calls onChange with value + 1 when +1 is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<TokenCounter {...defaultProps} value={3} />);

      await user.click(screen.getByLabelText(/increase test token by 1/i));

      expect(mockOnChange).toHaveBeenCalledWith(4);
    });

    it('calls onChange with value + 5 when +5 is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<TokenCounter {...defaultProps} value={3} />);

      await user.click(screen.getByLabelText(/increase test token by 5/i));

      expect(mockOnChange).toHaveBeenCalledWith(8);
    });

    it('calls onChange with value - 1 when -1 is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<TokenCounter {...defaultProps} value={3} />);

      await user.click(screen.getByLabelText(/decrease test token by 1/i));

      expect(mockOnChange).toHaveBeenCalledWith(2);
    });

    it('disables -1 when value is 0', () => {
      renderWithI18n(<TokenCounter {...defaultProps} value={0} />);

      expect(screen.getByLabelText(/decrease test token by 1/i)).toBeDisabled();
    });

    it('disables -5 when value is less than 5', () => {
      renderWithI18n(<TokenCounter {...defaultProps} value={3} steps={[-5, -1, 1, 5]} />);

      expect(screen.getByLabelText(/decrease test token by 5/i)).toBeDisabled();
    });

    it('enables -5 when value is exactly 5', () => {
      renderWithI18n(<TokenCounter {...defaultProps} value={5} steps={[-5, -1, 1, 5]} />);

      expect(screen.getByLabelText(/decrease test token by 5/i)).not.toBeDisabled();
    });

    it('positive steps are never disabled', () => {
      renderWithI18n(<TokenCounter {...defaultProps} value={999} />);

      expect(screen.getByLabelText(/increase test token by 1/i)).not.toBeDisabled();
      expect(screen.getByLabelText(/increase test token by 5/i)).not.toBeDisabled();
    });
  });

  describe('Delete button', () => {
    it('calls onDelete when delete button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<TokenCounter {...defaultProps} onDelete={mockOnDelete} />);

      await user.click(screen.getByLabelText(/delete test token/i));

      expect(mockOnDelete).toHaveBeenCalledTimes(1);
    });
  });

  describe('Direct input', () => {
    it('shows input when value display is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<TokenCounter {...defaultProps} value={3} />);

      await user.click(screen.getByLabelText(/test token: 3. click to edit/i));

      expect(screen.getByLabelText(/test token value/i)).toBeInTheDocument();
    });

    it('submits new value on Enter', async () => {
      const user = userEvent.setup();
      renderWithI18n(<TokenCounter {...defaultProps} value={3} />);

      await user.click(screen.getByLabelText(/test token: 3. click to edit/i));
      await user.clear(screen.getByLabelText(/test token value/i));
      await user.type(screen.getByLabelText(/test token value/i), '10{Enter}');

      expect(mockOnChange).toHaveBeenCalledWith(10);
    });

    it('clamps to 0 when negative value entered', async () => {
      const user = userEvent.setup();
      renderWithI18n(<TokenCounter {...defaultProps} value={3} />);

      await user.click(screen.getByLabelText(/test token: 3. click to edit/i));
      await user.clear(screen.getByLabelText(/test token value/i));
      await user.type(screen.getByLabelText(/test token value/i), '-5{Enter}');

      expect(mockOnChange).toHaveBeenCalledWith(0);
    });
  });
});
