import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import MystlingSelectionModal from '../MystlingSelectionModal';
import type { Mystling } from '@/types';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('MystlingSelectionModal', () => {
  const mockOnConfirm = vi.fn();
  const mockOnCancel = vi.fn();

  const mockMystlings: Mystling[] = [
    {
      id: '1',
      name: 'Fire Mystling',
      element: 'fire',
      maxHealth: 20,
      currentHealth: 15,
      elementalCrystals: 5,
      isActive: false,
    },
    {
      id: '2',
      name: 'Water Mystling',
      element: 'water',
      maxHealth: 25,
      currentHealth: 20,
      elementalCrystals: 3,
      isActive: false,
    },
    {
      id: '3',
      name: 'Fire Mystling 2',
      element: 'fire',
      maxHealth: 18,
      currentHealth: 18,
      elementalCrystals: 0,
      isActive: false,
    },
  ];

  beforeEach(() => {
    mockOnConfirm.mockClear();
    mockOnCancel.mockClear();
  });

  describe('Rendering', () => {
    it('should not render when isOpen is false', () => {
      const { container } = renderWithI18n(
        <MystlingSelectionModal
          isOpen={false}
          mystlings={mockMystlings}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );
      expect(container.firstChild).toBeNull();
    });

    it('should render when isOpen is true', () => {
      renderWithI18n(
        <MystlingSelectionModal
          isOpen={true}
          mystlings={mockMystlings}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );
      expect(screen.getByText(/choose your mystlings/i)).toBeInTheDocument();
    });

    it('should display all mystlings', () => {
      renderWithI18n(
        <MystlingSelectionModal
          isOpen={true}
          mystlings={mockMystlings}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );
      expect(screen.getByText('Fire Mystling')).toBeInTheDocument();
      expect(screen.getByText('Water Mystling')).toBeInTheDocument();
      expect(screen.getByText('Fire Mystling 2')).toBeInTheDocument();
    });

    it('should show counter 0/2 initially', () => {
      renderWithI18n(
        <MystlingSelectionModal
          isOpen={true}
          mystlings={mockMystlings}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );
      expect(screen.getByText(/0 \/ 2 selected/i)).toBeInTheDocument();
    });

    it('should show empty state when no mystlings', () => {
      renderWithI18n(
        <MystlingSelectionModal
          isOpen={true}
          mystlings={[]}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );
      expect(screen.getByText(/no mystlings available/i)).toBeInTheDocument();
    });
  });

  describe('Selection', () => {
    it('should allow selecting a mystling', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <MystlingSelectionModal
          isOpen={true}
          mystlings={mockMystlings}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const fireMystling = screen.getByText('Fire Mystling').closest('button');
      await user.click(fireMystling!);

      expect(screen.getByText(/1 \/ 2 selected/i)).toBeInTheDocument();
    });

    it('should allow selecting up to 2 mystlings', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <MystlingSelectionModal
          isOpen={true}
          mystlings={mockMystlings}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const fireMystling = screen.getByText('Fire Mystling').closest('button');
      const waterMystling = screen.getByText('Water Mystling').closest('button');

      await user.click(fireMystling!);
      await user.click(waterMystling!);

      expect(screen.getByText(/2 \/ 2 selected/i)).toBeInTheDocument();
    });

    it('should prevent selecting mystlings with same element', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <MystlingSelectionModal
          isOpen={true}
          mystlings={mockMystlings}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const fireMystling1 = screen.getByText('Fire Mystling').closest('button');
      const fireMystling2 = screen.getByText('Fire Mystling 2').closest('button');

      await user.click(fireMystling1!);
      await user.click(fireMystling2!);

      // Should still be 1/2 selected
      expect(screen.getByText(/1 \/ 2 selected/i)).toBeInTheDocument();
    });

    it('should allow deselecting a mystling', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <MystlingSelectionModal
          isOpen={true}
          mystlings={mockMystlings}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const fireMystling = screen.getByText('Fire Mystling').closest('button');

      await user.click(fireMystling!);
      expect(screen.getByText(/1 \/ 2 selected/i)).toBeInTheDocument();

      await user.click(fireMystling!);
      expect(screen.getByText(/0 \/ 2 selected/i)).toBeInTheDocument();
    });
  });

  describe('Actions', () => {
    it('should call onCancel when cancel button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <MystlingSelectionModal
          isOpen={true}
          mystlings={mockMystlings}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const cancelButton = screen.getByRole('button', { name: /cancel/i });
      await user.click(cancelButton);

      expect(mockOnCancel).toHaveBeenCalledTimes(1);
    });

    it('should call onConfirm with selected IDs when confirm button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <MystlingSelectionModal
          isOpen={true}
          mystlings={mockMystlings}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const fireMystling = screen.getByText('Fire Mystling').closest('button');
      await user.click(fireMystling!);

      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      await user.click(confirmButton);

      expect(mockOnConfirm).toHaveBeenCalledWith(['1']);
    });

    it('should disable confirm button when no mystlings selected', () => {
      renderWithI18n(
        <MystlingSelectionModal
          isOpen={true}
          mystlings={mockMystlings}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      expect(confirmButton).toBeDisabled();
    });

    it('should enable confirm button when at least one mystling selected', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <MystlingSelectionModal
          isOpen={true}
          mystlings={mockMystlings}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const fireMystling = screen.getByText('Fire Mystling').closest('button');
      await user.click(fireMystling!);

      const confirmButton = screen.getByRole('button', { name: /confirm/i });
      expect(confirmButton).not.toBeDisabled();
    });
  });

  describe('Visual Feedback', () => {
    it('should show checkmark on selected mystling', async () => {
      const user = userEvent.setup();
      const { container } = renderWithI18n(
        <MystlingSelectionModal
          isOpen={true}
          mystlings={mockMystlings}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const fireMystling = screen.getByText('Fire Mystling').closest('button');
      await user.click(fireMystling!);

      // Check for checkmark SVG
      const checkmark = container.querySelector('svg');
      expect(checkmark).toBeInTheDocument();
    });

    it('should show progress bar filling up', async () => {
      const user = userEvent.setup();
      const { container } = renderWithI18n(
        <MystlingSelectionModal
          isOpen={true}
          mystlings={mockMystlings}
          onConfirm={mockOnConfirm}
          onCancel={mockOnCancel}
        />
      );

      const progressBar = container.querySelector('.bg-primary.h-2');
      expect(progressBar).toHaveAttribute('style', 'width: 0%;');

      const fireMystling = screen.getByText('Fire Mystling').closest('button');
      await user.click(fireMystling!);

      expect(progressBar).toHaveAttribute('style', 'width: 50%;');
    });
  });
});
