import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import HealthCounter from '../HealthCounter';

// Helper to render with i18n context
const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('HealthCounter', () => {
  const mockOnChange = vi.fn();

  const defaultProps = {
    label: 'Health',
    current: 15,
    max: 20,
    onChange: mockOnChange,
  };

  beforeEach(() => {
    mockOnChange.mockClear();
  });

  describe('Rendering', () => {
    it('should display label', () => {
      renderWithI18n(<HealthCounter {...defaultProps} />);
      expect(screen.getByText(/health/i)).toBeInTheDocument();
    });

    it('should display current and max values', () => {
      renderWithI18n(<HealthCounter {...defaultProps} />);
      expect(screen.getByText('15 / 20')).toBeInTheDocument();
    });

    it('should display all buttons', () => {
      renderWithI18n(<HealthCounter {...defaultProps} />);
      expect(screen.getByText('-5')).toBeInTheDocument();
      expect(screen.getByText('-1')).toBeInTheDocument();
      expect(screen.getByText('+1')).toBeInTheDocument();
      expect(screen.getByText('+5')).toBeInTheDocument();
    });

    it('should show progress bar by default', () => {
      const { container } = renderWithI18n(<HealthCounter {...defaultProps} />);
      const progressBar = container.querySelector('[role="progressbar"]');
      expect(progressBar).toBeInTheDocument();
    });

    it('should hide progress bar when showProgressBar is false', () => {
      const { container } = renderWithI18n(
        <HealthCounter {...defaultProps} showProgressBar={false} />
      );
      const progressBar = container.querySelector('[role="progressbar"]');
      expect(progressBar).not.toBeInTheDocument();
    });

    it('should display percentage', () => {
      renderWithI18n(<HealthCounter {...defaultProps} />);
      expect(screen.getByText('75%')).toBeInTheDocument();
    });
  });

  describe('Increment Buttons', () => {
    it('should call onChange with +1 when +1 button clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<HealthCounter {...defaultProps} />);

      const button = screen.getByText('+1');
      await user.click(button);

      expect(mockOnChange).toHaveBeenCalledWith(16);
    });

    it('should call onChange with +5 when +5 button clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<HealthCounter {...defaultProps} />);

      const button = screen.getByText('+5');
      await user.click(button);

      expect(mockOnChange).toHaveBeenCalledWith(20);
    });

    it('should not exceed max value', async () => {
      const user = userEvent.setup();
      renderWithI18n(<HealthCounter {...defaultProps} current={18} />);

      const button = screen.getByText('+5');
      await user.click(button);

      expect(mockOnChange).toHaveBeenCalledWith(20);
    });

    it('should disable +1 button when at max', () => {
      renderWithI18n(<HealthCounter {...defaultProps} current={20} />);
      const button = screen.getByText('+1');
      expect(button).toBeDisabled();
    });

    it('should disable +5 button when at max', () => {
      renderWithI18n(<HealthCounter {...defaultProps} current={20} />);
      const button = screen.getByText('+5');
      expect(button).toBeDisabled();
    });
  });

  describe('Decrement Buttons', () => {
    it('should call onChange with -1 when -1 button clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<HealthCounter {...defaultProps} />);

      const button = screen.getByText('-1');
      await user.click(button);

      expect(mockOnChange).toHaveBeenCalledWith(14);
    });

    it('should call onChange with -5 when -5 button clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<HealthCounter {...defaultProps} />);

      const button = screen.getByText('-5');
      await user.click(button);

      expect(mockOnChange).toHaveBeenCalledWith(10);
    });

    it('should not go below 0', async () => {
      const user = userEvent.setup();
      renderWithI18n(<HealthCounter {...defaultProps} current={3} />);

      const button = screen.getByText('-5');
      await user.click(button);

      expect(mockOnChange).toHaveBeenCalledWith(0);
    });

    it('should disable -1 button when at 0', () => {
      renderWithI18n(<HealthCounter {...defaultProps} current={0} />);
      const button = screen.getByText('-1');
      expect(button).toBeDisabled();
    });

    it('should disable -5 button when at 0', () => {
      renderWithI18n(<HealthCounter {...defaultProps} current={0} />);
      const button = screen.getByText('-5');
      expect(button).toBeDisabled();
    });
  });

  describe('Direct Input', () => {
    it('should show input when display is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<HealthCounter {...defaultProps} />);

      const display = screen.getByRole('button', { name: /health: 15 of 20/i });
      await user.click(display);

      const input = screen.getByRole('spinbutton');
      expect(input).toBeInTheDocument();
      expect(input).toHaveFocus();
    });

    it('should accept valid input and call onChange', async () => {
      const user = userEvent.setup();
      renderWithI18n(<HealthCounter {...defaultProps} />);

      const display = screen.getByRole('button', { name: /health: 15 of 20/i });
      await user.click(display);

      const input = screen.getByRole('spinbutton');
      await user.clear(input);
      await user.type(input, '18');
      await user.keyboard('{Enter}');

      expect(mockOnChange).toHaveBeenCalledWith(18);
    });

    it('should clamp value to max when input exceeds max', async () => {
      const user = userEvent.setup();
      renderWithI18n(<HealthCounter {...defaultProps} />);

      const display = screen.getByRole('button', { name: /health: 15 of 20/i });
      await user.click(display);

      const input = screen.getByRole('spinbutton');
      await user.clear(input);
      await user.type(input, '25');
      await user.keyboard('{Enter}');

      expect(mockOnChange).toHaveBeenCalledWith(20);
    });

    it('should clamp value to 0 when input is negative', async () => {
      const user = userEvent.setup();
      renderWithI18n(<HealthCounter {...defaultProps} />);

      const display = screen.getByRole('button', { name: /health: 15 of 20/i });
      await user.click(display);

      const input = screen.getByRole('spinbutton');
      await user.clear(input);
      await user.type(input, '-5');
      await user.keyboard('{Enter}');

      expect(mockOnChange).toHaveBeenCalledWith(0);
    });

    it('should revert to current value on invalid input', async () => {
      const user = userEvent.setup();
      renderWithI18n(<HealthCounter {...defaultProps} />);

      const display = screen.getByRole('button', { name: /health: 15 of 20/i });
      await user.click(display);

      const input = screen.getByRole('spinbutton');
      await user.clear(input);
      await user.type(input, 'abc');
      await user.keyboard('{Enter}');

      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should close input on Escape key', async () => {
      const user = userEvent.setup();
      renderWithI18n(<HealthCounter {...defaultProps} />);

      const display = screen.getByRole('button', { name: /health: 15 of 20/i });
      await user.click(display);

      const input = screen.getByRole('spinbutton');
      await user.keyboard('{Escape}');

      await waitFor(() => {
        expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
      });
      expect(mockOnChange).not.toHaveBeenCalled();
    });

    it('should submit on blur', async () => {
      const user = userEvent.setup();
      renderWithI18n(<HealthCounter {...defaultProps} />);

      const display = screen.getByRole('button', { name: /health: 15 of 20/i });
      await user.click(display);

      const input = screen.getByRole('spinbutton');
      await user.clear(input);
      await user.type(input, '12');
      await user.tab();

      expect(mockOnChange).toHaveBeenCalledWith(12);
    });
  });

  describe('Progress Bar Colors', () => {
    it('should show green when > 60%', () => {
      const { container } = renderWithI18n(
        <HealthCounter {...defaultProps} current={15} max={20} />
      );
      const progressBar = container.querySelector('.bg-green-600');
      expect(progressBar).toBeInTheDocument();
    });

    it('should show yellow when 30-60%', () => {
      const { container } = renderWithI18n(
        <HealthCounter {...defaultProps} current={10} max={20} />
      );
      const progressBar = container.querySelector('.bg-yellow-500');
      expect(progressBar).toBeInTheDocument();
    });

    it('should show red when < 30%', () => {
      const { container } = renderWithI18n(
        <HealthCounter {...defaultProps} current={5} max={20} />
      );
      const progressBar = container.querySelector('.bg-red-600');
      expect(progressBar).toBeInTheDocument();
    });

    it('should use fixed color when progressBarColor is provided', () => {
      const { container } = renderWithI18n(
        <HealthCounter {...defaultProps} current={5} max={20} progressBarColor="bg-blue-600" />
      );
      // Should use blue even though health is low (would normally be red)
      const progressBar = container.querySelector('.bg-blue-600');
      expect(progressBar).toBeInTheDocument();
      // Should NOT have red color
      const redBar = container.querySelector('.bg-red-600');
      expect(redBar).not.toBeInTheDocument();
    });
  });

  describe('Disabled State', () => {
    it('should disable all buttons when disabled', () => {
      renderWithI18n(<HealthCounter {...defaultProps} disabled={true} />);

      expect(screen.getByText('-5')).toBeDisabled();
      expect(screen.getByText('-1')).toBeDisabled();
      expect(screen.getByText('+1')).toBeDisabled();
      expect(screen.getByText('+5')).toBeDisabled();
    });

    it('should not open input when display is clicked while disabled', async () => {
      const user = userEvent.setup();
      renderWithI18n(<HealthCounter {...defaultProps} disabled={true} />);

      const display = screen.getByRole('button', { name: /health: 15 of 20/i });
      await user.click(display);

      expect(screen.queryByRole('spinbutton')).not.toBeInTheDocument();
    });
  });

  describe('Custom Large Steps', () => {
    it('should use custom large steps', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <HealthCounter {...defaultProps} largeSteps={[-10, 10]} current={5} />
      );

      const incrementButton = screen.getByText('+10');
      await user.click(incrementButton);

      expect(mockOnChange).toHaveBeenCalledWith(15);
    });

    it('should not show large step buttons if not provided', () => {
      renderWithI18n(
        <HealthCounter {...defaultProps} largeSteps={[]} />
      );

      expect(screen.queryByText('-5')).not.toBeInTheDocument();
      expect(screen.queryByText('+5')).not.toBeInTheDocument();
      expect(screen.getByText('-1')).toBeInTheDocument();
      expect(screen.getByText('+1')).toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have proper ARIA labels for buttons', () => {
      renderWithI18n(<HealthCounter {...defaultProps} />);

      expect(screen.getByLabelText(/increase health by 1/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/increase health by 5/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/decrease health by 1/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/decrease health by 5/i)).toBeInTheDocument();
    });

    it('should have proper progressbar attributes', () => {
      const { container } = renderWithI18n(<HealthCounter {...defaultProps} />);
      const progressBar = container.querySelector('[role="progressbar"]');

      expect(progressBar?.getAttribute('aria-valuenow')).toBe('15');
      expect(progressBar?.getAttribute('aria-valuemin')).toBe('0');
      expect(progressBar?.getAttribute('aria-valuemax')).toBe('20');
    });

    it('should have minimum touch target size for increment/decrement buttons', () => {
      renderWithI18n(<HealthCounter {...defaultProps} />);

      // Check increment/decrement buttons (not the display button)
      const incrementButtons = [
        screen.getByText('-5'),
        screen.getByText('-1'),
        screen.getByText('+1'),
        screen.getByText('+5'),
      ];

      incrementButtons.forEach((button) => {
        expect(button.className).toContain('min-w-[44px]');
        expect(button.className).toContain('min-h-[44px]');
      });
    });
  });
});
