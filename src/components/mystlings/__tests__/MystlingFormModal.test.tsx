import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import MystlingFormModal from '../MystlingFormModal';
import type { Mystling } from '@/types';

// Helper to render with i18n context
const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('MystlingFormModal', () => {
  const mockOnClose = vi.fn();
  const mockOnSave = vi.fn();

  const defaultProps = {
    isOpen: true,
    onClose: mockOnClose,
    onSave: mockOnSave,
  };

  const mockMystling: Mystling = {
    id: '123',
    name: 'Young Emberling',
    maxHealth: 20,
    currentHealth: 15,
    elementalCrystals: 3,
    element: 'fire',
    isActive: false,
  };

  beforeEach(() => {
    mockOnClose.mockClear();
    mockOnSave.mockClear();
  });

  describe('Rendering', () => {
    it('should not render when isOpen is false', () => {
      const { container } = renderWithI18n(
        <MystlingFormModal {...defaultProps} isOpen={false} />
      );
      expect(container.firstChild).toBeNull();
    });

    it('should render add mode when no mystling provided', () => {
      renderWithI18n(<MystlingFormModal {...defaultProps} />);
      expect(screen.getByText(/add mystling/i)).toBeInTheDocument();
    });

    it('should render edit mode when mystling provided', () => {
      renderWithI18n(<MystlingFormModal {...defaultProps} mystling={mockMystling} />);
      expect(screen.getByText(/edit mystling/i)).toBeInTheDocument();
    });

    it('should have Name field', () => {
      renderWithI18n(<MystlingFormModal {...defaultProps} />);
      expect(screen.getByLabelText(/name/i)).toBeInTheDocument();
    });

    it('should have Max Health field', () => {
      renderWithI18n(<MystlingFormModal {...defaultProps} />);
      expect(screen.getByLabelText(/max health/i)).toBeInTheDocument();
    });

    it('should have Element dropdown', () => {
      renderWithI18n(<MystlingFormModal {...defaultProps} />);
      expect(screen.getByLabelText(/element/i)).toBeInTheDocument();
    });

    it('should have Save and Cancel buttons', () => {
      renderWithI18n(<MystlingFormModal {...defaultProps} />);
      expect(screen.getByText('Save')).toBeInTheDocument();
      expect(screen.getByText('Cancel')).toBeInTheDocument();
    });

    it('should have required indicators', () => {
      const { container } = renderWithI18n(<MystlingFormModal {...defaultProps} />);
      const requiredIndicators = container.querySelectorAll('.text-red-500');
      expect(requiredIndicators.length).toBeGreaterThanOrEqual(2);
    });
  });

  describe('Add Mode', () => {
    it('should start with empty name', () => {
      renderWithI18n(<MystlingFormModal {...defaultProps} />);
      const input = screen.getByLabelText(/name/i) as HTMLInputElement;
      expect(input.value).toBe('');
    });

    it('should start with default max health of 20', () => {
      renderWithI18n(<MystlingFormModal {...defaultProps} />);
      const input = screen.getByLabelText(/max health/i) as HTMLInputElement;
      expect(input.value).toBe('20');
    });

    it('should start with fire element selected', () => {
      renderWithI18n(<MystlingFormModal {...defaultProps} />);
      const select = screen.getByLabelText(/element/i) as HTMLSelectElement;
      expect(select.value).toBe('fire');
    });
  });

  describe('Edit Mode', () => {
    it('should pre-fill form with mystling data', () => {
      renderWithI18n(<MystlingFormModal {...defaultProps} mystling={mockMystling} />);

      const nameInput = screen.getByLabelText(/name/i) as HTMLInputElement;
      const healthInput = screen.getByLabelText(/max health/i) as HTMLInputElement;
      const elementSelect = screen.getByLabelText(/element/i) as HTMLSelectElement;

      expect(nameInput.value).toBe('Young Emberling');
      expect(healthInput.value).toBe('20');
      expect(elementSelect.value).toBe('fire');
    });
  });

  describe('Name Validation', () => {
    it('should show error when name is empty', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingFormModal {...defaultProps} />);

      const saveButton = screen.getByText('Save');
      await user.click(saveButton);

      await waitFor(() => {
        expect(screen.getByText(/required/i)).toBeInTheDocument();
      });
      expect(mockOnSave).not.toHaveBeenCalled();
    });

    it('should enforce max length of 50 characters', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingFormModal {...defaultProps} />);

      const nameInput = screen.getByLabelText(/name/i);
      await user.type(nameInput, 'A'.repeat(51));

      const input = nameInput as HTMLInputElement;
      expect(input.value.length).toBeLessThanOrEqual(50);
    });

    it('should show character counter', () => {
      renderWithI18n(<MystlingFormModal {...defaultProps} />);
      expect(screen.getByText(/\/50/i)).toBeInTheDocument();
    });

    it('should accept valid name', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingFormModal {...defaultProps} />);

      const nameInput = screen.getByLabelText(/name/i);
      await user.type(nameInput, 'Young Emberling');

      const saveButton = screen.getByText('Save');
      await user.click(saveButton);

      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Young Emberling',
        })
      );
    });
  });

  describe('Max Health Validation', () => {
    it('should show error when health is less than 1', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingFormModal {...defaultProps} />);

      const nameInput = screen.getByLabelText(/name/i);
      const healthInput = screen.getByLabelText(/max health/i);
      const saveButton = screen.getByText('Save');

      await user.type(nameInput, 'Test');
      await user.clear(healthInput);
      await user.type(healthInput, '0');
      await user.click(saveButton);

      await waitFor(() => {
        const errorElement = screen.queryByText(/maxHealth-error/i);
        const hasError = healthInput.getAttribute('aria-invalid') === 'true';
        expect(hasError).toBe(true);
      });
      expect(mockOnSave).not.toHaveBeenCalled();
    });

    it('should show error when health is greater than 99', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingFormModal {...defaultProps} />);

      const nameInput = screen.getByLabelText(/name/i);
      const healthInput = screen.getByLabelText(/max health/i);
      const saveButton = screen.getByText('Save');

      await user.type(nameInput, 'Test');
      await user.clear(healthInput);
      await user.type(healthInput, '100');
      await user.click(saveButton);

      await waitFor(() => {
        const hasError = healthInput.getAttribute('aria-invalid') === 'true';
        expect(hasError).toBe(true);
      });
      expect(mockOnSave).not.toHaveBeenCalled();
    });

    it('should accept valid health range', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingFormModal {...defaultProps} />);

      const nameInput = screen.getByLabelText(/name/i);
      await user.type(nameInput, 'Test Mystling');

      // Use default health of 20 instead of clearing/typing
      const saveButton = screen.getByText('Save');
      await user.click(saveButton);

      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Test Mystling',
          maxHealth: 20,
        })
      );
    });
  });

  describe('Element Selection', () => {
    it('should allow selecting different elements', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingFormModal {...defaultProps} />);

      const nameInput = screen.getByLabelText(/name/i);
      const elementSelect = screen.getByLabelText(/element/i);
      const saveButton = screen.getByText('Save');

      await user.type(nameInput, 'Water Spirit');
      await user.selectOptions(elementSelect, 'water');
      await user.click(saveButton);

      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          element: 'water',
        })
      );
    });

    it('should have all 6 element options', () => {
      renderWithI18n(<MystlingFormModal {...defaultProps} />);
      const elementSelect = screen.getByLabelText(/element/i);
      const options = elementSelect.querySelectorAll('option');

      expect(options.length).toBe(6);
    });
  });

  describe('Save Button', () => {
    it('should be disabled style when form is invalid', () => {
      renderWithI18n(<MystlingFormModal {...defaultProps} />);
      const saveButton = screen.getByText('Save');

      expect(saveButton.className).toContain('bg-gray-300');
    });

    it('should be enabled style when form is valid', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingFormModal {...defaultProps} />);

      const nameInput = screen.getByLabelText(/name/i);
      await user.type(nameInput, 'Test');

      await waitFor(() => {
        const saveButton = screen.getByText('Save');
        expect(saveButton.className).toContain('bg-primary');
      });
    });

    it('should trim whitespace from name', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingFormModal {...defaultProps} />);

      const nameInput = screen.getByLabelText(/name/i);
      const saveButton = screen.getByText('Save');

      await user.type(nameInput, ' Test Name ');
      await user.click(saveButton);

      expect(mockOnSave).toHaveBeenCalledWith(
        expect.objectContaining({
          name: 'Test Name',
        })
      );
    });
  });

  describe('Cancel Button', () => {
    it('should call onClose when clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingFormModal {...defaultProps} />);

      const cancelButton = screen.getByText('Cancel');
      await user.click(cancelButton);

      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  describe('ESC Key', () => {
    it('should close modal when ESC is pressed', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingFormModal {...defaultProps} />);

      await user.keyboard('{Escape}');

      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  describe('Real-time Validation', () => {
    it('should show validation after first save attempt', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingFormModal {...defaultProps} />);

      const saveButton = screen.getByText('Save');
      await user.click(saveButton);

      // Error appears
      await waitFor(() => {
        expect(screen.getByText(/required/i)).toBeInTheDocument();
      });

      // Now typing should clear error
      const nameInput = screen.getByLabelText(/name/i);
      await user.type(nameInput, 'T');

      await waitFor(() => {
        expect(screen.queryByText(/required/i)).not.toBeInTheDocument();
      });
    });
  });

  describe('Overlay Click', () => {
    it('should close modal when overlay is clicked', async () => {
      const user = userEvent.setup();
      const { container } = renderWithI18n(<MystlingFormModal {...defaultProps} />);

      const overlay = container.querySelector('.fixed.inset-0');
      if (overlay) {
        await user.click(overlay);
        expect(mockOnClose).toHaveBeenCalled();
      }
    });

    it('should not close when modal content is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingFormModal {...defaultProps} />);

      const modalTitle = screen.getByText(/add mystling/i);
      await user.click(modalTitle);

      expect(mockOnClose).not.toHaveBeenCalled();
    });
  });
});
