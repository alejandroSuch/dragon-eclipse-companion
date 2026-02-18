import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import MystlingCard from '../MystlingCard';
import type { Mystling } from '@/types';

// Helper to render with i18n context
const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('MystlingCard', () => {
  const mockOnEdit = vi.fn();
  const mockOnDelete = vi.fn();
  const mockOnToggleActive = vi.fn();
  const mockOnHealthChange = vi.fn();
  const mockOnCrystalsChange = vi.fn();

  const mockMystling: Mystling = {
    id: '123',
    name: 'Young Emberling',
    maxHealth: 20,
    currentHealth: 15,
    elementalCrystals: 5,
    element: 'fire',
    isActive: false,
  };

  const defaultProps = {
    mystling: mockMystling,
    onEdit: mockOnEdit,
    onDelete: mockOnDelete,
    onToggleActive: mockOnToggleActive,
    onHealthChange: mockOnHealthChange,
    onCrystalsChange: mockOnCrystalsChange,
  };

  beforeEach(() => {
    mockOnEdit.mockClear();
    mockOnDelete.mockClear();
    mockOnToggleActive.mockClear();
    mockOnHealthChange.mockClear();
    mockOnCrystalsChange.mockClear();
  });

  describe('Rendering', () => {
    it('should display mystling name', () => {
      renderWithI18n(<MystlingCard {...defaultProps} />);
      expect(screen.getByText('Young Emberling')).toBeInTheDocument();
    });

    it('should display element icon', () => {
      const { container } = renderWithI18n(<MystlingCard {...defaultProps} />);
      expect(container.textContent).toContain('🔥');
    });

    it('should display health values', () => {
      renderWithI18n(<MystlingCard {...defaultProps} />);
      expect(screen.getByText(/15 \/ 20/)).toBeInTheDocument();
    });

    it('should display crystals values', () => {
      renderWithI18n(<MystlingCard {...defaultProps} />);
      expect(screen.getByText(/5 \/ 10/)).toBeInTheDocument();
    });

    it('should be clickable for editing', () => {
      renderWithI18n(<MystlingCard {...defaultProps} />);
      const card = screen.getByRole('button', { name: /edit young emberling/i });
      expect(card).toBeInTheDocument();
    });

    it('should have delete button at bottom-right', () => {
      renderWithI18n(<MystlingCard {...defaultProps} />);
      const deleteButton = screen.getByLabelText(/delete young emberling/i);
      expect(deleteButton).toBeInTheDocument();
      expect(deleteButton.className).toContain('absolute');
      expect(deleteButton.className).toContain('-bottom-2');
      expect(deleteButton.className).toContain('-right-2');
    });

    it('should have active checkbox', () => {
      renderWithI18n(<MystlingCard {...defaultProps} />);
      const checkbox = screen.getByLabelText(/toggle active status/i);
      expect(checkbox).toBeInTheDocument();
    });
  });

  describe('Health Bar', () => {
    it('should display health percentage', () => {
      renderWithI18n(<MystlingCard {...defaultProps} />);
      expect(screen.getByText('75%')).toBeInTheDocument();
    });

    it('should show green color when health > 66%', () => {
      const highHealthMystling = {
        ...mockMystling,
        currentHealth: 18,
        maxHealth: 20,
      };
      const { container } = renderWithI18n(
        <MystlingCard {...defaultProps} mystling={highHealthMystling} />
      );
      const healthBar = container.querySelector('.bg-green-600');
      expect(healthBar).toBeInTheDocument();
    });

    it('should show yellow color when health 34-66%', () => {
      const mediumHealthMystling = {
        ...mockMystling,
        currentHealth: 10,
        maxHealth: 20,
      };
      const { container } = renderWithI18n(
        <MystlingCard {...defaultProps} mystling={mediumHealthMystling} />
      );
      const healthBar = container.querySelector('.bg-yellow-500');
      expect(healthBar).toBeInTheDocument();
    });

    it('should show red color when health < 34%', () => {
      const lowHealthMystling = {
        ...mockMystling,
        currentHealth: 5,
        maxHealth: 20,
      };
      const { container } = renderWithI18n(
        <MystlingCard {...defaultProps} mystling={lowHealthMystling} />
      );
      const healthBar = container.querySelector('.bg-red-600');
      expect(healthBar).toBeInTheDocument();
    });

    it('should have accessible progress bar attributes', () => {
      const { container } = renderWithI18n(<MystlingCard {...defaultProps} />);
      const healthBar = container.querySelector('[role="progressbar"]');

      expect(healthBar?.getAttribute('aria-valuenow')).toBe('15');
      expect(healthBar?.getAttribute('aria-valuemin')).toBe('0');
      expect(healthBar?.getAttribute('aria-valuemax')).toBe('20');
    });
  });

  describe('Crystals Bar', () => {
    it('should display crystals percentage', () => {
      renderWithI18n(<MystlingCard {...defaultProps} />);
      expect(screen.getByText('50%')).toBeInTheDocument();
    });

    it('should show blue color for crystals', () => {
      const { container } = renderWithI18n(<MystlingCard {...defaultProps} />);
      // Crystals should always be blue regardless of percentage
      const blueBars = container.querySelectorAll('.bg-blue-600');
      expect(blueBars.length).toBeGreaterThan(0);
    });

    it('should render crystals bar', () => {
      const { container } = renderWithI18n(<MystlingCard {...defaultProps} />);
      const crystalsBars = container.querySelectorAll('[role="progressbar"]');
      expect(crystalsBars.length).toBe(2); // Health and crystals
    });
  });

  describe('Edit Interaction', () => {
    it('should call onEdit when card is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingCard {...defaultProps} />);

      const card = screen.getByRole('button', { name: /edit young emberling/i });
      await user.click(card);

      expect(mockOnEdit).toHaveBeenCalledTimes(1);
    });

    it('should call onEdit when Enter is pressed', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingCard {...defaultProps} />);

      const card = screen.getByRole('button', { name: /edit young emberling/i });
      card.focus();
      await user.keyboard('{Enter}');

      expect(mockOnEdit).toHaveBeenCalledTimes(1);
    });

    it('should call onEdit when Space is pressed', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingCard {...defaultProps} />);

      const card = screen.getByRole('button', { name: /edit young emberling/i });
      card.focus();
      await user.keyboard(' ');

      expect(mockOnEdit).toHaveBeenCalledTimes(1);
    });
  });

  describe('Delete Button', () => {
    it('should call onDelete when clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingCard {...defaultProps} />);

      const deleteButton = screen.getByLabelText(/delete young emberling/i);
      await user.click(deleteButton);

      expect(mockOnDelete).toHaveBeenCalledTimes(1);
    });

    it('should not trigger onEdit when delete button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingCard {...defaultProps} />);

      const deleteButton = screen.getByLabelText(/delete young emberling/i);
      await user.click(deleteButton);

      expect(mockOnDelete).toHaveBeenCalledTimes(1);
      expect(mockOnEdit).not.toHaveBeenCalled();
    });

    it('should be a circular button with trash icon', () => {
      const { container } = renderWithI18n(<MystlingCard {...defaultProps} />);
      const deleteButton = screen.getByLabelText(/delete young emberling/i);
      expect(deleteButton.className).toContain('rounded-full');
      expect(deleteButton.className).toContain('w-8');
      expect(deleteButton.className).toContain('h-8');

      // Check for SVG trash icon
      const svg = deleteButton.querySelector('svg');
      expect(svg).toBeInTheDocument();
    });
  });

  describe('Active Checkbox', () => {
    it('should be unchecked when mystling is not active', () => {
      renderWithI18n(<MystlingCard {...defaultProps} />);
      const checkbox = screen.getByLabelText(/toggle active status/i) as HTMLInputElement;
      expect(checkbox.checked).toBe(false);
    });

    it('should be checked when mystling is active', () => {
      const activeMystling = { ...mockMystling, isActive: true };
      renderWithI18n(<MystlingCard {...defaultProps} mystling={activeMystling} />);
      const checkbox = screen.getByLabelText(/toggle active status/i) as HTMLInputElement;
      expect(checkbox.checked).toBe(true);
    });

    it('should have primary border when active', () => {
      const activeMystling = { ...mockMystling, isActive: true };
      renderWithI18n(<MystlingCard {...defaultProps} mystling={activeMystling} />);
      const card = screen.getByRole('button', { name: /edit young emberling/i });
      expect(card.className).toContain('border-primary');
      expect(card.className).toContain('border-2');
    });

    it('should have blue background when active', () => {
      const activeMystling = { ...mockMystling, isActive: true };
      renderWithI18n(<MystlingCard {...defaultProps} mystling={activeMystling} />);
      const card = screen.getByRole('button', { name: /edit young emberling/i });
      expect(card.className).toContain('bg-blue-50');
    });

    it('should have gray border when not active', () => {
      renderWithI18n(<MystlingCard {...defaultProps} />);
      const card = screen.getByRole('button', { name: /edit young emberling/i });
      expect(card.className).toContain('border-gray-300');
      expect(card.className).toContain('bg-white');
    });

    it('should show active badge when mystling is active', () => {
      const activeMystling = { ...mockMystling, isActive: true };
      renderWithI18n(<MystlingCard {...defaultProps} mystling={activeMystling} />);
      // Badge text appears in the active badge
      const badges = screen.getAllByText(/selected for scenario/i);
      expect(badges.length).toBeGreaterThan(0);
    });

    it('should not show active badge when mystling is not active', () => {
      const { container } = renderWithI18n(<MystlingCard {...defaultProps} />);
      const badge = container.querySelector('.absolute.-top-2.-right-2');
      expect(badge).not.toBeInTheDocument();
    });

    it('should call onToggleActive when clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingCard {...defaultProps} />);

      const checkbox = screen.getByLabelText(/toggle active status/i);
      await user.click(checkbox);

      expect(mockOnToggleActive).toHaveBeenCalledTimes(1);
    });

    it('should display active label', () => {
      renderWithI18n(<MystlingCard {...defaultProps} />);
      expect(screen.getByText(/selected for scenario/i)).toBeInTheDocument();
    });

    it('should not trigger onEdit when checkbox is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<MystlingCard {...defaultProps} />);

      const checkbox = screen.getByLabelText(/toggle active status/i);
      await user.click(checkbox);

      expect(mockOnToggleActive).toHaveBeenCalledTimes(1);
      expect(mockOnEdit).not.toHaveBeenCalled();
    });
  });

  describe('In Battle Badge', () => {
    it('should show "In Battle" badge when isInBattle is true', () => {
      renderWithI18n(<MystlingCard {...defaultProps} isInBattle={true} />);
      expect(screen.getByText(/in battle/i)).toBeInTheDocument();
    });

    it('should not show "In Battle" badge when isInBattle is false', () => {
      renderWithI18n(<MystlingCard {...defaultProps} isInBattle={false} />);
      expect(screen.queryByText(/in battle/i)).not.toBeInTheDocument();
    });

    it('should have red border when in battle', () => {
      renderWithI18n(<MystlingCard {...defaultProps} isInBattle={true} />);
      const card = screen.getByRole('button', { name: /edit young emberling/i });
      expect(card.className).toContain('border-red-500');
      expect(card.className).toContain('bg-red-50');
    });

    it('should have pulsing animation when in battle', () => {
      renderWithI18n(<MystlingCard {...defaultProps} isInBattle={true} />);
      const card = screen.getByRole('button', { name: /edit young emberling/i });
      expect(card.className).toContain('animate-pulse');
    });

    it('should hide selected badge when in battle', () => {
      const activeMystling = { ...mockMystling, isActive: true };
      renderWithI18n(<MystlingCard {...defaultProps} mystling={activeMystling} isInBattle={true} />);

      // Should show "In Battle" badge
      expect(screen.getByText(/in battle/i)).toBeInTheDocument();

      // Should not show "Selected for scenario" badge (only checkbox label should show)
      const selectedTexts = screen.queryAllByText(/selected for scenario/i);
      // There should be exactly 1 - from the checkbox label, not from a badge
      expect(selectedTexts.length).toBe(1);
    });

    it('should prioritize in-battle styling over active styling', () => {
      const activeMystling = { ...mockMystling, isActive: true };
      renderWithI18n(<MystlingCard {...defaultProps} mystling={activeMystling} isInBattle={true} />);

      const card = screen.getByRole('button', { name: /edit young emberling/i });
      expect(card.className).toContain('border-red-500');
      expect(card.className).not.toContain('border-primary');
    });

    it('should disable active checkbox when in battle', () => {
      const activeMystling = { ...mockMystling, isActive: true };
      renderWithI18n(<MystlingCard {...defaultProps} mystling={activeMystling} isInBattle={true} />);

      const checkbox = screen.getByLabelText(/toggle active status/i) as HTMLInputElement;
      expect(checkbox).toBeDisabled();
    });

    it('should not call onToggleActive when checkbox is clicked while in battle', async () => {
      const user = userEvent.setup();
      const activeMystling = { ...mockMystling, isActive: true };
      renderWithI18n(<MystlingCard {...defaultProps} mystling={activeMystling} isInBattle={true} />);

      const checkbox = screen.getByLabelText(/toggle active status/i);
      await user.click(checkbox);

      expect(mockOnToggleActive).not.toHaveBeenCalled();
    });

    it('should show gray text for checkbox label when in battle', () => {
      const activeMystling = { ...mockMystling, isActive: true };
      const { container } = renderWithI18n(<MystlingCard {...defaultProps} mystling={activeMystling} isInBattle={true} />);

      const label = container.querySelector('label span');
      expect(label?.className).toContain('text-gray-400');
    });
  });

  describe('Different Elements', () => {
    it('should display water element icon', () => {
      const waterMystling = { ...mockMystling, element: 'water' as const };
      const { container } = renderWithI18n(
        <MystlingCard {...defaultProps} mystling={waterMystling} />
      );
      expect(container.textContent).toContain('💧');
    });

    it('should display earth element icon', () => {
      const earthMystling = { ...mockMystling, element: 'earth' as const };
      const { container } = renderWithI18n(
        <MystlingCard {...defaultProps} mystling={earthMystling} />
      );
      expect(container.textContent).toContain('🌍');
    });

    it('should display air element icon', () => {
      const airMystling = { ...mockMystling, element: 'air' as const };
      const { container } = renderWithI18n(
        <MystlingCard {...defaultProps} mystling={airMystling} />
      );
      expect(container.textContent).toContain('🌬️');
    });

    it('should display dark element icon', () => {
      const darkMystling = { ...mockMystling, element: 'dark' as const };
      const { container } = renderWithI18n(
        <MystlingCard {...defaultProps} mystling={darkMystling} />
      );
      expect(container.textContent).toContain('🌑');
    });

    it('should display light element icon', () => {
      const lightMystling = { ...mockMystling, element: 'light' as const };
      const { container } = renderWithI18n(
        <MystlingCard {...defaultProps} mystling={lightMystling} />
      );
      expect(container.textContent).toContain('☀️');
    });
  });

  describe('Edge Cases', () => {
    it('should handle 0 health correctly', () => {
      const zeroHealthMystling = { ...mockMystling, currentHealth: 0 };
      renderWithI18n(<MystlingCard {...defaultProps} mystling={zeroHealthMystling} />);
      expect(screen.getByText(/0 \/ 20/)).toBeInTheDocument();
      expect(screen.getByText('0%')).toBeInTheDocument();
    });

    it('should handle full health correctly', () => {
      const fullHealthMystling = { ...mockMystling, currentHealth: 20 };
      renderWithI18n(<MystlingCard {...defaultProps} mystling={fullHealthMystling} />);
      expect(screen.getByText(/20 \/ 20/)).toBeInTheDocument();
      expect(screen.getByText('100%')).toBeInTheDocument();
    });

    it('should handle 0 crystals correctly', () => {
      const zeroCrystalsMystling = { ...mockMystling, elementalCrystals: 0 };
      renderWithI18n(<MystlingCard {...defaultProps} mystling={zeroCrystalsMystling} />);
      expect(screen.getByText(/0 \/ 10/)).toBeInTheDocument();
    });

    it('should handle max crystals correctly', () => {
      const maxCrystalsMystling = { ...mockMystling, elementalCrystals: 10 };
      renderWithI18n(<MystlingCard {...defaultProps} mystling={maxCrystalsMystling} />);
      expect(screen.getByText(/10 \/ 10/)).toBeInTheDocument();
    });
  });
});
