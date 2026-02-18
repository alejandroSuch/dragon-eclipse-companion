import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import BattleHealthTracker from '../BattleHealthTracker';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('BattleHealthTracker', () => {
  const defaultProps = {
    playerHealth: 15,
    playerMaxHealth: 20,
    playerCrystals: 5,
    enemyHealth: 10,
    enemyMaxHealth: 15,
    enemyName: 'Dragon',
    onPlayerHealthChange: vi.fn(),
    onPlayerCrystalsChange: vi.fn(),
    onEnemyHealthChange: vi.fn(),
  };

  beforeEach(() => {
    defaultProps.onPlayerHealthChange.mockClear();
    defaultProps.onPlayerCrystalsChange.mockClear();
    defaultProps.onEnemyHealthChange.mockClear();
  });

  describe('Rendering', () => {
    it('renders player health, player crystals, and enemy health sections', () => {
      renderWithI18n(<BattleHealthTracker {...defaultProps} />);

      expect(screen.getByText(/player health/i)).toBeInTheDocument();
      expect(screen.getByText(/crystals/i)).toBeInTheDocument();
      expect(screen.getByText('Dragon:')).toBeInTheDocument();
    });

    it('shows player_health label for player counter', () => {
      renderWithI18n(<BattleHealthTracker {...defaultProps} />);

      expect(screen.getByText(/player health/i)).toBeInTheDocument();
    });

    it('shows enemyName as enemy label when provided', () => {
      renderWithI18n(<BattleHealthTracker {...defaultProps} />);

      expect(screen.getByText('Dragon:')).toBeInTheDocument();
    });

    it('falls back to battle.enemy_health when enemyName is empty', () => {
      renderWithI18n(<BattleHealthTracker {...defaultProps} enemyName="" />);

      expect(screen.getByText(/enemy health/i)).toBeInTheDocument();
    });

    it('renders three progress bars (player health, crystals, enemy health)', () => {
      const { container } = renderWithI18n(<BattleHealthTracker {...defaultProps} />);

      const progressBars = container.querySelectorAll('[role="progressbar"]');
      expect(progressBars).toHaveLength(3);
    });

    it('has single column grid layout', () => {
      const { container } = renderWithI18n(<BattleHealthTracker {...defaultProps} />);

      const grid = container.firstChild as HTMLElement;
      expect(grid?.classList.contains('grid-cols-1')).toBe(true);
    });
  });

  describe('Interactions', () => {
    it('calls onPlayerHealthChange when player +1 is clicked', async () => {
      const user = userEvent.setup();
      const onPlayerHealthChange = vi.fn();
      renderWithI18n(
        <BattleHealthTracker {...defaultProps} onPlayerHealthChange={onPlayerHealthChange} />
      );

      const incrementButton = screen.getByLabelText(/increase player health by 1/i);
      await user.click(incrementButton);

      expect(onPlayerHealthChange).toHaveBeenCalledWith(16);
    });

    it('calls onEnemyHealthChange when enemy +1 is clicked', async () => {
      const user = userEvent.setup();
      const onEnemyHealthChange = vi.fn();
      renderWithI18n(
        <BattleHealthTracker {...defaultProps} onEnemyHealthChange={onEnemyHealthChange} />
      );

      const incrementButton = screen.getByLabelText(/increase dragon by 1/i);
      await user.click(incrementButton);

      expect(onEnemyHealthChange).toHaveBeenCalledWith(11);
    });
  });
});
