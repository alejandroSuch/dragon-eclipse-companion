import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import BattleCombat from '../BattleCombat';
import type { Mystling, EnemyCard, CombatResult } from '@/types';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

const makeCard = (symbol: EnemyCard['symbol'] = 'square'): EnemyCard => ({
  id: 'c1',
  symbol,
  position: 0,
});

describe('BattleCombat', () => {
  const mockMystling: Mystling = {
    id: '1',
    name: 'Fire Mystling',
    element: 'fire',
    maxHealth: 20,
    currentHealth: 15,
    elementalCrystals: 5,
    isActive: true,
  };

  const mockOnPlayerHealthChange = vi.fn();
  const mockOnPlayerCrystalsChange = vi.fn();
  const mockOnEnemyHealthChange = vi.fn();
  const mockOnDrawNext = vi.fn();
  const mockOnClearDeckExhausted = vi.fn();
  const mockOnEndBattle = vi.fn<[CombatResult, string], void>();

  const defaultProps = {
    selectedMystling: mockMystling,
    playerHealth: 15,
    enemyHealth: 10,
    enemyMaxHealth: 15,
    enemyName: 'Dragon',
    topOfDeck: null,
    activeCard: null,
    enemySlots: [null, null, null, null] as (EnemyCard | null)[],
    deckRemainingCount: 3,
    deckExhausted: false,
    specialAbilitySlot: 3,
    hasDeck: true,
    onPlayerHealthChange: mockOnPlayerHealthChange,
    onPlayerCrystalsChange: mockOnPlayerCrystalsChange,
    onEnemyHealthChange: mockOnEnemyHealthChange,
    onDrawNext: mockOnDrawNext,
    onClearDeckExhausted: mockOnClearDeckExhausted,
    onEndBattle: mockOnEndBattle,
  };

  beforeEach(() => {
    mockOnPlayerHealthChange.mockClear();
    mockOnPlayerCrystalsChange.mockClear();
    mockOnEnemyHealthChange.mockClear();
    mockOnDrawNext.mockClear();
    mockOnClearDeckExhausted.mockClear();
    mockOnEndBattle.mockClear();
  });

  describe('Rendering', () => {
    it('should render battle interface', () => {
      renderWithI18n(<BattleCombat {...defaultProps} />);

      expect(screen.getByText('Fire Mystling')).toBeInTheDocument();
      const fireElements = screen.getAllByText(/fire/i);
      expect(fireElements.length).toBeGreaterThan(0);
    });

    it('should display player health counter', () => {
      renderWithI18n(<BattleCombat {...defaultProps} />);

      expect(screen.getByText(/player health/i)).toBeInTheDocument();
      expect(screen.getByText('15 / 20')).toBeInTheDocument();
    });

    it('should display enemy health counter', () => {
      renderWithI18n(<BattleCombat {...defaultProps} />);

      expect(screen.getByText('Dragon:')).toBeInTheDocument();
      expect(screen.getByText('10 / 15')).toBeInTheDocument();
    });

    it('should have end battle button', () => {
      renderWithI18n(<BattleCombat {...defaultProps} />);

      expect(screen.getByRole('button', { name: /end battle/i })).toBeInTheDocument();
    });
  });

  describe('Health Changes', () => {
    it('should call onPlayerHealthChange when player health is incremented', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleCombat {...defaultProps} />);

      const incrementButton = screen.getByLabelText(/increase player health by 1/i);
      await user.click(incrementButton);

      expect(mockOnPlayerHealthChange).toHaveBeenCalledWith(16);
    });

    it('should call onPlayerHealthChange when player health is decremented', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleCombat {...defaultProps} />);

      const decrementButton = screen.getByLabelText(/decrease player health by 1/i);
      await user.click(decrementButton);

      expect(mockOnPlayerHealthChange).toHaveBeenCalledWith(14);
    });

    it('should call onEnemyHealthChange when enemy +1 is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleCombat {...defaultProps} />);

      const incrementButton = screen.getByLabelText(/increase dragon by 1/i);
      await user.click(incrementButton);

      expect(mockOnEnemyHealthChange).toHaveBeenCalledWith(11);
    });

    it('should show three progress bars (player health, crystals, enemy health)', () => {
      const { container } = renderWithI18n(<BattleCombat {...defaultProps} />);

      const progressBars = container.querySelectorAll('[role="progressbar"]');
      expect(progressBars).toHaveLength(3);
    });
  });

  describe('End Battle', () => {
    it('should open battle end modal when End Battle button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleCombat {...defaultProps} />);

      await user.click(screen.getByRole('button', { name: /end battle/i }));

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('should auto-detect and open modal with defeat pre-selected when playerHealth is 0', () => {
      renderWithI18n(<BattleCombat {...defaultProps} playerHealth={0} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: /defeat/i })).toBeChecked();
    });

    it('should auto-detect and open modal with victory pre-selected when enemyHealth is 0', () => {
      renderWithI18n(<BattleCombat {...defaultProps} enemyHealth={0} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: /victory/i })).toBeChecked();
    });

    it('should call onEndBattle with result and notes when Save Result is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleCombat {...defaultProps} />);

      await user.click(screen.getByRole('button', { name: /end battle/i }));
      await user.click(screen.getByRole('button', { name: /save result/i }));

      expect(mockOnEndBattle).toHaveBeenCalledWith('defeat', '');
    });

    it('should close modal and not call onEndBattle when Continue Fighting is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleCombat {...defaultProps} />);

      await user.click(screen.getByRole('button', { name: /end battle/i }));
      await user.click(screen.getByRole('button', { name: /continue fighting/i }));

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(mockOnEndBattle).not.toHaveBeenCalled();
    });
  });

  describe('Enemy Deck', () => {
    it('renders the enemy deck section when hasDeck is true', () => {
      renderWithI18n(<BattleCombat {...defaultProps} hasDeck={true} />);

      expect(screen.getByRole('button', { name: /draw next card/i })).toBeInTheDocument();
    });

    it('does not render enemy deck section when hasDeck is false', () => {
      renderWithI18n(<BattleCombat {...defaultProps} hasDeck={false} />);

      expect(screen.queryByRole('button', { name: /draw next card/i })).not.toBeInTheDocument();
    });

    it('calls onDrawNext when Draw Next Card is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <BattleCombat
          {...defaultProps}
          hasDeck={true}
          activeCard={makeCard()}
          deckRemainingCount={3}
        />
      );

      await user.click(screen.getByRole('button', { name: /draw next card/i }));

      expect(mockOnDrawNext).toHaveBeenCalledTimes(1);
    });
  });
});
