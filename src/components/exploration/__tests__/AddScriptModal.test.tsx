import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import AddScriptModal from '../AddScriptModal';

// Helper to render with i18n context
const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('AddScriptModal', () => {
  const mockOnClose = vi.fn();
  const mockOnSave = vi.fn();

  const defaultProps = {
    isOpen: true,
    onClose: mockOnClose,
    onSave: mockOnSave,
  };

  beforeEach(() => {
    mockOnClose.mockClear();
    mockOnSave.mockClear();
  });

  describe('Rendering', () => {
    it('should not render when isOpen is false', () => {
      const { container } = renderWithI18n(
        <AddScriptModal {...defaultProps} isOpen={false} />
      );
      expect(container.firstChild).toBeNull();
    });

    it('should render when isOpen is true', () => {
      renderWithI18n(<AddScriptModal {...defaultProps} />);
      expect(screen.getByText(/add script/i)).toBeInTheDocument();
    });

    it('should have Script ID field', () => {
      renderWithI18n(<AddScriptModal {...defaultProps} />);
      expect(screen.getByLabelText(/script id/i)).toBeInTheDocument();
    });

    it('should have Notes field', () => {
      renderWithI18n(<AddScriptModal {...defaultProps} />);
      expect(screen.getByLabelText(/notes/i)).toBeInTheDocument();
    });

    it('should have Save and Cancel buttons', () => {
      renderWithI18n(<AddScriptModal {...defaultProps} />);
      expect(screen.getByText('Save')).toBeInTheDocument();
      expect(screen.getByText('Cancel')).toBeInTheDocument();
    });

    it('should have required indicators', () => {
      const { container } = renderWithI18n(<AddScriptModal {...defaultProps} />);
      const requiredIndicators = container.querySelectorAll('.text-red-500');
      expect(requiredIndicators.length).toBeGreaterThanOrEqual(1);
    });
  });

  describe('Script ID Validation', () => {
    it('should show placeholder', () => {
      renderWithI18n(<AddScriptModal {...defaultProps} />);
      const input = screen.getByPlaceholderText(/e\.g\., A15, B32/i);
      expect(input).toBeInTheDocument();
    });

    it('should convert to uppercase', async () => {
      const user = userEvent.setup();
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      const input = screen.getByLabelText(/script id/i) as HTMLInputElement;
      await user.type(input, 'a15');

      expect(input.value).toBe('A15');
    });

    it('should validate pattern on save', async () => {
      const user = userEvent.setup();
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      const input = screen.getByLabelText(/script id/i);
      const saveButton = screen.getByText('Save');

      await user.type(input, 'ABC');
      await user.click(saveButton);

      // Error should appear
      const errorMessage = await screen.findByText(/letter \+ number/i);
      expect(errorMessage).toBeInTheDocument();
      expect(mockOnSave).not.toHaveBeenCalled();
    });

    it('should accept valid pattern', async () => {
      const user = userEvent.setup();
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      const scriptIdInput = screen.getByLabelText(/script id/i);
      const notesInput = screen.getByLabelText(/notes/i);

      await user.type(scriptIdInput, 'A15');
      await user.type(notesInput, 'Go left');

      const saveButton = screen.getByText('Save');
      await user.click(saveButton);

      expect(mockOnSave).toHaveBeenCalledWith('A15', 'Go left');
    });
  });

  describe('Notes Field', () => {
    it('should show character counter', () => {
      renderWithI18n(<AddScriptModal {...defaultProps} />);
      expect(screen.getByText('0/100')).toBeInTheDocument();
    });

    it('should update character counter', async () => {
      const user = userEvent.setup();
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      const textarea = screen.getByLabelText(/notes/i);
      await user.type(textarea, 'Test');

      expect(screen.getByText('4/100')).toBeInTheDocument();
    });

    it('should enforce max length of 100 characters', async () => {
      const user = userEvent.setup();
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      const textarea = screen.getByLabelText(/notes/i) as HTMLTextAreaElement;
      const longText = 'a'.repeat(150);

      await user.type(textarea, longText);

      expect(textarea.value.length).toBe(100);
    });

    it('should show placeholder', () => {
      renderWithI18n(<AddScriptModal {...defaultProps} />);
      expect(screen.getByPlaceholderText(/add any notes/i)).toBeInTheDocument();
    });

    it('should be optional', async () => {
      const user = userEvent.setup();
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      const scriptIdInput = screen.getByLabelText(/script id/i);
      const saveButton = screen.getByText('Save');

      await user.type(scriptIdInput, 'A15');
      await user.click(saveButton);

      // Notes are optional, should save successfully
      expect(mockOnSave).toHaveBeenCalledWith('A15', '');
    });
  });

  describe('Save Button', () => {
    it('should have gray style initially', () => {
      renderWithI18n(<AddScriptModal {...defaultProps} />);
      const saveButton = screen.getByText('Save');
      expect(saveButton.className).toContain('bg-gray-300');
    });

    it('should have primary style when form is valid', async () => {
      const user = userEvent.setup();
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      const scriptIdInput = screen.getByLabelText(/script id/i);
      const notesInput = screen.getByLabelText(/notes/i);

      await user.type(scriptIdInput, 'B32');
      await user.type(notesInput, 'Take the shortcut');

      const saveButton = screen.getByText('Save');
      expect(saveButton.className).toContain('bg-primary');
    });

    it('should call onSave with correct values', async () => {
      const user = userEvent.setup();
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      const scriptIdInput = screen.getByLabelText(/script id/i);
      const notesInput = screen.getByLabelText(/notes/i);
      const saveButton = screen.getByText('Save');

      await user.type(scriptIdInput, 'C99');
      await user.type(notesInput, 'Fight the dragon');
      await user.click(saveButton);

      expect(mockOnSave).toHaveBeenCalledWith('C99', 'Fight the dragon');
    });

    it('should close modal after save', async () => {
      const user = userEvent.setup();
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      const scriptIdInput = screen.getByLabelText(/script id/i);
      const notesInput = screen.getByLabelText(/notes/i);
      const saveButton = screen.getByText('Save');

      await user.type(scriptIdInput, 'D1');
      await user.type(notesInput, 'Rest');
      await user.click(saveButton);

      expect(mockOnClose).toHaveBeenCalled();
    });

    it('should trim whitespace', async () => {
      const user = userEvent.setup();
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      const scriptIdInput = screen.getByLabelText(/script id/i);
      const notesInput = screen.getByLabelText(/notes/i);
      const saveButton = screen.getByText('Save');

      await user.type(scriptIdInput, ' A15 ');
      await user.type(notesInput, ' Notes with spaces ');
      await user.click(saveButton);

      expect(mockOnSave).toHaveBeenCalledWith('A15', 'Notes with spaces');
    });
  });

  describe('Cancel Button', () => {
    it('should call onClose when clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      const cancelButton = screen.getByText('Cancel');
      await user.click(cancelButton);

      expect(mockOnClose).toHaveBeenCalled();
    });

    it('should not call onSave', async () => {
      const user = userEvent.setup();
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      const scriptIdInput = screen.getByLabelText(/script id/i);
      const notesInput = screen.getByLabelText(/notes/i);
      const cancelButton = screen.getByText('Cancel');

      await user.type(scriptIdInput, 'A15');
      await user.type(notesInput, 'Test');
      await user.click(cancelButton);

      expect(mockOnSave).not.toHaveBeenCalled();
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  describe('Form Reset', () => {
    it('should reset form when modal reopens', async () => {
      const { rerender } = renderWithI18n(<AddScriptModal {...defaultProps} />);
      const user = userEvent.setup();

      const scriptIdInput = screen.getByLabelText(/script id/i) as HTMLInputElement;
      const notesInput = screen.getByLabelText(/notes/i) as HTMLTextAreaElement;

      await user.type(scriptIdInput, 'A15');
      await user.type(notesInput, 'Test');

      // Close modal
      rerender(
        <I18nextProvider i18n={i18n}>
          <AddScriptModal {...defaultProps} isOpen={false} />
        </I18nextProvider>
      );

      // Reopen modal
      rerender(
        <I18nextProvider i18n={i18n}>
          <AddScriptModal {...defaultProps} isOpen={true} />
        </I18nextProvider>
      );

      const newScriptIdInput = screen.getByLabelText(/script id/i) as HTMLInputElement;
      const newNotesInput = screen.getByLabelText(/notes/i) as HTMLTextAreaElement;

      expect(newScriptIdInput.value).toBe('');
      expect(newNotesInput.value).toBe('');
    });
  });

  describe('Keyboard Interactions', () => {
    it('should close on Escape key', () => {
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      fireEvent.keyDown(document, { key: 'Escape' });

      expect(mockOnClose).toHaveBeenCalled();
    });

    it('should not close on other keys', () => {
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      fireEvent.keyDown(document, { key: 'Enter' });

      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });

  describe('Accessibility', () => {
    it('should have role="dialog"', () => {
      renderWithI18n(<AddScriptModal {...defaultProps} />);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should have aria-labelledby', () => {
      renderWithI18n(<AddScriptModal {...defaultProps} />);
      const dialog = screen.getByRole('dialog');
      expect(dialog).toHaveAttribute('aria-labelledby', 'add-script-title');
    });

    it('should have proper labels', () => {
      renderWithI18n(<AddScriptModal {...defaultProps} />);
      expect(screen.getByLabelText(/script id/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/notes/i)).toBeInTheDocument();
    });

    it('should have aria-invalid when field has error', async () => {
      const user = userEvent.setup();
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      const input = screen.getByLabelText(/script id/i);
      const saveButton = screen.getByText('Save');

      await user.type(input, 'ABC');
      await user.click(saveButton);

      await waitFor(() => {
        expect(input).toHaveAttribute('aria-invalid', 'true');
      });
    });
  });

  describe('Overlay Click', () => {
    it('should close when clicking overlay', async () => {
      const user = userEvent.setup();
      const { container } = renderWithI18n(<AddScriptModal {...defaultProps} />);

      const overlay = container.querySelector('.fixed.inset-0') as HTMLElement;
      await user.click(overlay);

      expect(mockOnClose).toHaveBeenCalled();
    });

    it('should not close when clicking dialog content', async () => {
      const user = userEvent.setup();
      renderWithI18n(<AddScriptModal {...defaultProps} />);

      const dialog = screen.getByRole('dialog');
      await user.click(dialog);

      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });
});

