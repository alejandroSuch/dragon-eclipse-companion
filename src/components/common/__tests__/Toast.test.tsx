import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import Toast from '../Toast';

describe('Toast', () => {
  const mockOnClose = vi.fn();

  beforeEach(() => {
    mockOnClose.mockClear();
  });

  afterEach(() => {
    vi.clearAllTimers();
  });

  describe('Rendering', () => {
    it('should render with message', () => {
      render(<Toast message="Test message" onClose={mockOnClose} />);
      expect(screen.getByText('Test message')).toBeInTheDocument();
    });

    it('should render success type by default', () => {
      const { container } = render(<Toast message="Success" onClose={mockOnClose} />);
      const toast = container.querySelector('[role="alert"]');
      expect(toast?.className).toContain('bg-green-600');
    });

    it('should render error type', () => {
      const { container } = render(<Toast message="Error" type="error" onClose={mockOnClose} />);
      const toast = container.querySelector('[role="alert"]');
      expect(toast?.className).toContain('bg-red-600');
    });

    it('should render info type', () => {
      const { container } = render(<Toast message="Info" type="info" onClose={mockOnClose} />);
      const toast = container.querySelector('[role="alert"]');
      expect(toast?.className).toContain('bg-blue-600');
    });

    it('should render warning type', () => {
      const { container } = render(<Toast message="Warning" type="warning" onClose={mockOnClose} />);
      const toast = container.querySelector('[role="alert"]');
      expect(toast?.className).toContain('bg-yellow-600');
    });

    it('should have correct icon for success', () => {
      const { container } = render(<Toast message="Success" type="success" onClose={mockOnClose} />);
      const svg = container.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });
  });

  describe('Auto-close', () => {
    it('should auto-close after default duration (3000ms)', async () => {
      render(<Toast message="Test" onClose={mockOnClose} />);

      expect(mockOnClose).not.toHaveBeenCalled();

      // Wait for the toast to auto-close
      await waitFor(
        () => {
          expect(mockOnClose).toHaveBeenCalledTimes(1);
        },
        { timeout: 3500 }
      );
    });

    it('should auto-close after custom duration', async () => {
      render(<Toast message="Test" duration={1000} onClose={mockOnClose} />);

      expect(mockOnClose).not.toHaveBeenCalled();

      // Wait for the toast to auto-close
      await waitFor(
        () => {
          expect(mockOnClose).toHaveBeenCalledTimes(1);
        },
        { timeout: 1500 }
      );
    });

    it('should not call onClose before duration', async () => {
      render(<Toast message="Test" duration={2000} onClose={mockOnClose} />);

      // Wait a bit but not the full duration
      await new Promise(resolve => setTimeout(resolve, 500));

      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  describe('Manual close', () => {
    it('should have close button', () => {
      render(<Toast message="Test" onClose={mockOnClose} />);
      const closeButton = screen.getByLabelText('Close notification');
      expect(closeButton).toBeInTheDocument();
    });

    it('should call onClose when close button is clicked', async () => {
      const user = userEvent.setup();
      render(<Toast message="Test" onClose={mockOnClose} />);

      const closeButton = screen.getByLabelText('Close notification');
      await user.click(closeButton);

      // Wait for exit animation to complete (300ms)
      await waitFor(() => {
        expect(mockOnClose).toHaveBeenCalledTimes(1);
      }, { timeout: 500 });
    });
  });

  describe('Accessibility', () => {
    it('should have role="alert"', () => {
      render(<Toast message="Test" onClose={mockOnClose} />);
      const alert = screen.getByRole('alert');
      expect(alert).toBeInTheDocument();
    });

    it('should have aria-live="assertive"', () => {
      const { container } = render(<Toast message="Test" onClose={mockOnClose} />);
      const alert = container.querySelector('[aria-live="assertive"]');
      expect(alert).toBeInTheDocument();
    });

    it('should have accessible close button label', () => {
      render(<Toast message="Test" onClose={mockOnClose} />);
      expect(screen.getByLabelText('Close notification')).toBeInTheDocument();
    });
  });

  describe('Styling', () => {
    it('should have slide-up animation class', () => {
      const { container } = render(<Toast message="Test" onClose={mockOnClose} />);
      const toast = container.querySelector('[role="alert"]');
      expect(toast?.className).toContain('animate-slide-up');
    });

    it('should be positioned fixed bottom-right', () => {
      const { container } = render(<Toast message="Test" onClose={mockOnClose} />);
      const toast = container.querySelector('[role="alert"]');
      expect(toast?.className).toContain('fixed');
      expect(toast?.className).toContain('bottom-4');
      expect(toast?.className).toContain('right-4');
    });

    it('should have high z-index', () => {
      const { container } = render(<Toast message="Test" onClose={mockOnClose} />);
      const toast = container.querySelector('[role="alert"]');
      expect(toast?.className).toContain('z-50');
    });
  });

  describe('Different toast types icons', () => {
    it('should show different icon for each type', () => {
      const { container: successContainer } = render(
        <Toast message="Success" type="success" onClose={mockOnClose} />
      );
      const { container: errorContainer } = render(
        <Toast message="Error" type="error" onClose={mockOnClose} />
      );

      const successSvg = successContainer.querySelector('svg');
      const errorSvg = errorContainer.querySelector('svg');

      expect(successSvg).toBeInTheDocument();
      expect(errorSvg).toBeInTheDocument();
      expect(successSvg?.innerHTML).not.toBe(errorSvg?.innerHTML);
    });
  });
});

