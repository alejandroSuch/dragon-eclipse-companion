import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import ConfirmDialog from '../ConfirmDialog';

// Helper to render with i18n context
const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('ConfirmDialog', () => {
  const mockOnConfirm = vi.fn();
  const mockOnCancel = vi.fn();

  const defaultProps = {
    isOpen: true,
    title: 'Test Title',
    message: 'Test message',
    onConfirm: mockOnConfirm,
    onCancel: mockOnCancel,
  };

  beforeEach(() => {
    mockOnConfirm.mockClear();
    mockOnCancel.mockClear();
  });

  describe('Rendering', () => {
    it('should not render when isOpen is false', () => {
      const { container } = renderWithI18n(
        <ConfirmDialog {...defaultProps} isOpen={false} />
      );
      expect(container.firstChild).toBeNull();
    });

    it('should render when isOpen is true', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      expect(screen.getByText('Test Title')).toBeInTheDocument();
      expect(screen.getByText('Test message')).toBeInTheDocument();
    });

    it('should display the title', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} title="Custom Title" />);
      expect(screen.getByText('Custom Title')).toBeInTheDocument();
    });

    it('should display the message', () => {
      renderWithI18n(
        <ConfirmDialog {...defaultProps} message="Custom message" />
      );
      expect(screen.getByText('Custom message')).toBeInTheDocument();
    });

    it('should have Cancel and Confirm buttons', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      expect(screen.getByText('Cancel')).toBeInTheDocument();
      expect(screen.getByText('Confirm')).toBeInTheDocument();
    });
  });

  describe('Button interactions', () => {
    it('should call onCancel when Cancel button is clicked', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);
      expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });

    it('should call onConfirm when Confirm button is clicked', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const confirmButton = screen.getByText('Confirm');
      fireEvent.click(confirmButton);
      expect(mockOnConfirm).toHaveBeenCalledTimes(1);
    });

    it('should not call onConfirm when Cancel is clicked', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const cancelButton = screen.getByText('Cancel');
      fireEvent.click(cancelButton);
      expect(mockOnConfirm).not.toHaveBeenCalled();
    });

    it('should not call onCancel when Confirm is clicked', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const confirmButton = screen.getByText('Confirm');
      fireEvent.click(confirmButton);
      expect(mockOnCancel).not.toHaveBeenCalled();
    });
  });

  describe('Overlay interactions', () => {
    it('should call onCancel when clicking overlay', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const overlay = screen.getByRole('dialog').parentElement;
      if (overlay) {
        fireEvent.click(overlay);
        expect(mockOnCancel).toHaveBeenCalledTimes(1);
      }
    });

    it('should not close when clicking dialog content', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const dialog = screen.getByRole('dialog');
      fireEvent.click(dialog);
      expect(mockOnCancel).not.toHaveBeenCalled();
    });
  });

  describe('Keyboard interactions', () => {
    it('should call onCancel when pressing Escape key', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });

    it('should not call onCancel for other keys', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      fireEvent.keyDown(document, { key: 'Enter' });
      expect(mockOnCancel).not.toHaveBeenCalled();
    });

    it('should not register Escape when dialog is closed', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} isOpen={false} />);
      fireEvent.keyDown(document, { key: 'Escape' });
      expect(mockOnCancel).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should have role="dialog"', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should have aria-labelledby pointing to title', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-labelledby', 'dialog-title');
    });

    it('should have aria-describedby pointing to message', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-describedby', 'dialog-description');
    });

    it('should have correct id on title', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const title = screen.getByText('Test Title');
      expect(title).toHaveAttribute('id', 'dialog-title');
    });

    it('should have correct id on message', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const message = screen.getByText('Test message');
      expect(message).toHaveAttribute('id', 'dialog-description');
    });

    it('should have minimum touch target size for buttons', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const cancelButton = screen.getByText('Cancel');
      const confirmButton = screen.getByText('Confirm');

      expect(cancelButton.className).toContain('min-h-[44px]');
      expect(cancelButton.className).toContain('min-w-[44px]');
      expect(confirmButton.className).toContain('min-h-[44px]');
      expect(confirmButton.className).toContain('min-w-[44px]');
    });
  });

  describe('Styling', () => {
    it('should have overlay with correct styling', () => {
      const { container } = renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const overlay = container.firstChild as HTMLElement;
      expect(overlay.className).toContain('fixed');
      expect(overlay.className).toContain('inset-0');
      expect(overlay.className).toContain('bg-black');
      expect(overlay.className).toContain('bg-opacity-50');
    });

    it('should have high z-index', () => {
      const { container } = renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const overlay = container.firstChild as HTMLElement;
      expect(overlay.className).toContain('z-50');
    });

    it('should have primary button with correct styling', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const confirmButton = screen.getByText('Confirm');
      expect(confirmButton.className).toContain('bg-primary');
      expect(confirmButton.className).toContain('text-white');
    });

    it('should have cancel button with border', () => {
      renderWithI18n(<ConfirmDialog {...defaultProps} />);
      const cancelButton = screen.getByText('Cancel');
      expect(cancelButton.className).toContain('border');
    });
  });
});

