import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import BattleSetup from '../BattleSetup';
import type { Mystling } from '@/types';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('BattleSetup', () => {
  const mockActiveMystlings: Mystling[] = [
    {
      id: '1',
      name: 'Fire Mystling',
      element: 'fire',
      maxHealth: 20,
      currentHealth: 15,
      elementalCrystals: 5,
      isActive: true,
    },
    {
      id: '2',
      name: 'Water Mystling',
      element: 'water',
      maxHealth: 25,
      currentHealth: 20,
      elementalCrystals: 3,
      isActive: true,
    },
  ];

  const mockInactiveMystling: Mystling = {
    id: '3',
    name: 'Inactive Mystling',
    element: 'earth',
    maxHealth: 18,
    currentHealth: 18,
    elementalCrystals: 0,
    isActive: false,
  };

  const mockOnStartBattle = vi.fn();

  beforeEach(() => {
    mockOnStartBattle.mockClear();
  });

  describe('With Active Mystlings', () => {
    it('should render battle setup form', () => {
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      expect(screen.getByRole('button', { name: /start battle/i })).toBeInTheDocument();
      expect(screen.getByLabelText(/select mystling/i)).toBeInTheDocument();
    });

    it('should show only active mystlings in dropdown', () => {
      const allMystlings = [...mockActiveMystlings, mockInactiveMystling];
      renderWithI18n(
        <BattleSetup mystlings={allMystlings} onStartBattle={mockOnStartBattle} />
      );

      const select = screen.getByRole('combobox') as HTMLSelectElement;
      const options = Array.from(select.options);

      expect(options.length).toBe(2);
      expect(options[0].textContent).toContain('Fire Mystling');
      expect(options[1].textContent).toContain('Water Mystling');
    });

    it('should display mystling info in correct format', () => {
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      const select = screen.getByRole('combobox') as HTMLSelectElement;
      const options = Array.from(select.options);

      // Format: "Name (Element) - HP/MaxHP"
      expect(options[0].textContent).toContain('Fire Mystling');
      expect(options[0].textContent).toContain('Fire');
      expect(options[0].textContent).toContain('15/20');
    });

    it('should have start battle button enabled', () => {
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      const button = screen.getByRole('button', { name: /start battle/i });
      expect(button).not.toBeDisabled();
    });

    it('should call onStartBattle with selected mystling id', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      const button = screen.getByRole('button', { name: /start battle/i });
      await user.click(button);

      expect(mockOnStartBattle).toHaveBeenCalledWith('1');
    });

    it('should allow selecting different mystling', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      const select = screen.getByRole('combobox');
      await user.selectOptions(select, '2');

      const button = screen.getByRole('button', { name: /start battle/i });
      await user.click(button);

      expect(mockOnStartBattle).toHaveBeenCalledWith('2');
    });
  });

  describe('Without Active Mystlings', () => {
    it('should show empty state when no active mystlings', () => {
      renderWithI18n(
        <BattleSetup mystlings={[mockInactiveMystling]} onStartBattle={mockOnStartBattle} />
      );

      expect(screen.getByText(/no active mystlings for battle/i)).toBeInTheDocument();
    });

    it('should show hint message in empty state', () => {
      renderWithI18n(
        <BattleSetup mystlings={[]} onStartBattle={mockOnStartBattle} />
      );

      expect(screen.getByText(/go to the mystlings tab/i)).toBeInTheDocument();
    });

    it('should show sword emoji in empty state', () => {
      const { container } = renderWithI18n(
        <BattleSetup mystlings={[]} onStartBattle={mockOnStartBattle} />
      );

      expect(container.textContent).toContain('⚔️');
    });

    it('should not show battle setup form when no active mystlings', () => {
      renderWithI18n(
        <BattleSetup mystlings={[]} onStartBattle={mockOnStartBattle} />
      );

      expect(screen.queryByLabelText(/select mystling/i)).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /start battle/i })).not.toBeInTheDocument();
    });

    it('should have centered empty state layout', () => {
      const { container } = renderWithI18n(
        <BattleSetup mystlings={[]} onStartBattle={mockOnStartBattle} />
      );

      const emptyState = container.querySelector('.flex.items-center.justify-center');
      expect(emptyState).toBeInTheDocument();
    });
  });
});
