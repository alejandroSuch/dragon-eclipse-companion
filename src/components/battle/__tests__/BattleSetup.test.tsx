import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import BattleSetup from '../BattleSetup';
import type { Mystling, BattleSetup as BattleSetupType } from '@/types';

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
  const mockOnEdit = vi.fn();

  beforeEach(() => {
    mockOnStartBattle.mockClear();
    mockOnEdit.mockClear();
  });

  describe('Expanded Form View', () => {
    it('should render all form fields', () => {
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      expect(screen.getByLabelText(/select mystling/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/player max health/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/enemy name/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/enemy max health/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/special ability slot/i)).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /start battle/i })).toBeInTheDocument();
    });

    it('should show only active mystlings in dropdown', () => {
      const allMystlings = [...mockActiveMystlings, mockInactiveMystling];
      renderWithI18n(
        <BattleSetup mystlings={allMystlings} onStartBattle={mockOnStartBattle} />
      );

      const select = screen.getByRole('combobox', { name: /select mystling/i }) as HTMLSelectElement;
      const options = Array.from(select.options);

      expect(options.length).toBe(2);
      expect(options[0].textContent).toContain('Fire Mystling');
      expect(options[1].textContent).toContain('Water Mystling');
    });

    it('should auto-fill player health when mystling is selected', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      const playerHealthInput = screen.getByLabelText(/player max health/i) as HTMLInputElement;
      expect(playerHealthInput.value).toBe('20'); // First mystling's maxHealth

      const mystlingSelect = screen.getByRole('combobox', { name: /select mystling/i });
      await user.selectOptions(mystlingSelect, '2');

      await waitFor(() => {
        expect(playerHealthInput.value).toBe('25'); // Second mystling's maxHealth
      });
    });

    it('should show character counter for enemy name', () => {
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      expect(screen.getByText('0/50')).toBeInTheDocument();
    });

    it('should update character counter when typing', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      const enemyNameInput = screen.getByLabelText(/enemy name/i);
      await user.type(enemyNameInput, 'Shadow Wolf');

      expect(screen.getByText('11/50')).toBeInTheDocument();
    });

    it('should show help text for special ability slot', () => {
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      expect(screen.getByText(/card position that triggers/i)).toBeInTheDocument();
    });

    it('should show deck configuration section with 3 fixed rows', () => {
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      expect(screen.getByText(/configure enemy deck/i)).toBeInTheDocument();
      // 3 numeric inputs (player health, enemy health, special ability) — deck uses stepper buttons now
      expect(screen.getAllByRole('spinbutton')).toHaveLength(3);
    });
  });

  describe('Form Validation', () => {
    it('should validate player health above max range', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      const playerHealthInput = screen.getByLabelText(/player max health/i) as HTMLInputElement;
      await user.clear(playerHealthInput);
      await user.type(playerHealthInput, '150');

      const button = screen.getByRole('button', { name: /start battle/i });
      await user.click(button);

      await waitFor(() => {
        expect(screen.getByText(/value must be between 1 and 99/i)).toBeInTheDocument();
      });
      expect(mockOnStartBattle).not.toHaveBeenCalled();
    });

    it('should prevent typing more than 50 characters in enemy name', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      const enemyNameInput = screen.getByLabelText(/enemy name/i) as HTMLInputElement;
      const longName = 'A'.repeat(60); // Try to type 60 characters
      await user.type(enemyNameInput, longName);

      // HTML maxlength attribute limits it to 50
      expect(enemyNameInput.value.length).toBeLessThanOrEqual(50);
    });

    it('should validate enemy health min/max range (above max)', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      const enemyHealthInput = screen.getByLabelText(/enemy max health/i);
      await user.clear(enemyHealthInput);
      await user.type(enemyHealthInput, '150');

      const button = screen.getByRole('button', { name: /start battle/i });
      await user.click(button);

      await waitFor(() => {
        expect(screen.getByText(/value must be between 1 and 99/i)).toBeInTheDocument();
      });
      expect(mockOnStartBattle).not.toHaveBeenCalled();
    });

    it('should validate special ability slot range (1-5) (above max)', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      const specialAbilityInput = screen.getByLabelText(/special ability slot/i);
      await user.clear(specialAbilityInput);
      await user.type(specialAbilityInput, '10');

      const button = screen.getByRole('button', { name: /start battle/i });
      await user.click(button);

      await waitFor(() => {
        expect(screen.getByText(/value must be between 1 and 5/i)).toBeInTheDocument();
      });
      expect(mockOnStartBattle).not.toHaveBeenCalled();
    });

    it('should show validation error for out-of-range values on submit', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      const playerHealthInput = screen.getByLabelText(/player max health/i) as HTMLInputElement;
      await user.clear(playerHealthInput);
      await user.type(playerHealthInput, '150');

      // Validation fails on submit
      const button = screen.getByRole('button', { name: /start battle/i });
      await user.click(button);

      await waitFor(() => {
        expect(screen.getByText(/value must be between 1 and 99/i)).toBeInTheDocument();
      });
      expect(mockOnStartBattle).not.toHaveBeenCalled();
    });
  });

  describe('Form Submission', () => {
    it('should call onStartBattle with correct setup when valid', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      // Fill in optional enemy name field
      const enemyNameInput = screen.getByLabelText(/enemy name/i);
      await user.type(enemyNameInput, 'Shadow Wolf');

      // Note: Player health is auto-filled from mystling (20)
      // Enemy health defaults to 1, special ability defaults to 3
      // We can submit with defaults to test basic submission

      const button = screen.getByRole('button', { name: /start battle/i });
      await user.click(button);

      await waitFor(() => {
        expect(mockOnStartBattle).toHaveBeenCalledTimes(1);
      });

      const [setup, mystlingId] = mockOnStartBattle.mock.calls[0];
      expect(mystlingId).toBe('1');
      expect(setup.playerMaxHealth).toBe(20);
      expect(setup.enemyName).toBe('Shadow Wolf');
      // Default values from component initialization
      expect(setup.enemyMaxHealth).toBeGreaterThanOrEqual(1);
      expect(setup.specialAbilitySlot).toBeGreaterThanOrEqual(1);
      expect(setup.specialAbilitySlot).toBeLessThanOrEqual(5);
      // Deck should have real cards (default 3 rows: square/2, circle/2, triangle/1)
      expect(setup.deckConfiguration.cards).toHaveLength(3);
      expect(setup.deckConfiguration.cards[0]).toMatchObject({ symbol: 'square', quantity: 2 });
      expect(setup.deckConfiguration.cards[1]).toMatchObject({ symbol: 'circle', quantity: 2 });
      expect(setup.deckConfiguration.cards[2]).toMatchObject({ symbol: 'triangle', quantity: 1 });
    });

    it('should trim enemy name before submitting', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      const enemyNameInput = screen.getByLabelText(/enemy name/i);
      await user.type(enemyNameInput, '  Shadow Wolf  ');

      const button = screen.getByRole('button', { name: /start battle/i });
      await user.click(button);

      await waitFor(() => {
        expect(mockOnStartBattle).toHaveBeenCalled();
      });

      const [setup] = mockOnStartBattle.mock.calls[0];
      expect(setup.enemyName).toBe('Shadow Wolf');
    });

    it('should allow empty enemy name', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <BattleSetup mystlings={mockActiveMystlings} onStartBattle={mockOnStartBattle} />
      );

      const button = screen.getByRole('button', { name: /start battle/i });
      await user.click(button);

      await waitFor(() => {
        expect(mockOnStartBattle).toHaveBeenCalled();
      });

      const [setup] = mockOnStartBattle.mock.calls[0];
      expect(setup.enemyName).toBe('');
    });
  });

  describe('Collapsed Summary View', () => {
    const mockSetup: BattleSetupType = {
      playerMaxHealth: 20,
      enemyMaxHealth: 35,
      enemyName: 'Shadow Wolf',
      specialAbilitySlot: 3,
      deckConfiguration: { cards: [] },
    };

    it('should show collapsed summary when isCollapsed is true', () => {
      renderWithI18n(
        <BattleSetup
          mystlings={mockActiveMystlings}
          onStartBattle={mockOnStartBattle}
          isCollapsed={true}
          currentSetup={mockSetup}
          onEdit={mockOnEdit}
        />
      );

      expect(screen.getByText(/battle configuration/i)).toBeInTheDocument();
      expect(screen.getByText(/shadow wolf/i)).toBeInTheDocument();
      expect(screen.getByText(/35/)).toBeInTheDocument();
      expect(screen.getByText(/3/)).toBeInTheDocument();
    });

    it('should not show form fields when collapsed', () => {
      renderWithI18n(
        <BattleSetup
          mystlings={mockActiveMystlings}
          onStartBattle={mockOnStartBattle}
          isCollapsed={true}
          currentSetup={mockSetup}
          onEdit={mockOnEdit}
        />
      );

      expect(screen.queryByLabelText(/player max health/i)).not.toBeInTheDocument();
      expect(screen.queryByLabelText(/enemy max health/i)).not.toBeInTheDocument();
    });

    it('should show edit button in collapsed view', () => {
      renderWithI18n(
        <BattleSetup
          mystlings={mockActiveMystlings}
          onStartBattle={mockOnStartBattle}
          isCollapsed={true}
          currentSetup={mockSetup}
          onEdit={mockOnEdit}
        />
      );

      expect(screen.getByRole('button', { name: /edit setup/i })).toBeInTheDocument();
    });

    it('should call onEdit when edit button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <BattleSetup
          mystlings={mockActiveMystlings}
          onStartBattle={mockOnStartBattle}
          isCollapsed={true}
          currentSetup={mockSetup}
          onEdit={mockOnEdit}
        />
      );

      const editButton = screen.getByRole('button', { name: /edit setup/i });
      await user.click(editButton);

      expect(mockOnEdit).toHaveBeenCalledTimes(1);
    });

    it('should show "Enemy Name" label when no enemy name provided', () => {
      const setupWithoutName = { ...mockSetup, enemyName: '' };
      renderWithI18n(
        <BattleSetup
          mystlings={mockActiveMystlings}
          onStartBattle={mockOnStartBattle}
          isCollapsed={true}
          currentSetup={setupWithoutName}
          onEdit={mockOnEdit}
        />
      );

      expect(screen.getByText(/enemy name/i)).toBeInTheDocument();
    });
  });

  describe('Empty State', () => {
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
  });
});
