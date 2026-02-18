import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import BattleCombat from '../BattleCombat';
import type { Mystling } from '@/types';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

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

  const mockOnHealthChange = vi.fn();
  const mockOnEndBattle = vi.fn();

  const defaultProps = {
    selectedMystling: mockMystling,
    playerHealth: 15,
    onHealthChange: mockOnHealthChange,
    onEndBattle: mockOnEndBattle,
  };

  beforeEach(() => {
    mockOnHealthChange.mockClear();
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

    it('should have end battle button', () => {
      renderWithI18n(<BattleCombat {...defaultProps} />);

      expect(screen.getByRole('button', { name: /end battle/i })).toBeInTheDocument();
    });
  });

  describe('Health Changes', () => {
    it('should call onHealthChange when health is incremented', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleCombat {...defaultProps} />);

      const incrementButton = screen.getByLabelText(/increase player health by 1/i);
      await user.click(incrementButton);

      expect(mockOnHealthChange).toHaveBeenCalledWith(16);
    });

    it('should call onHealthChange when health is decremented', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleCombat {...defaultProps} />);

      const decrementButton = screen.getByLabelText(/decrease player health by 1/i);
      await user.click(decrementButton);

      expect(mockOnHealthChange).toHaveBeenCalledWith(14);
    });

    it('should show health progress bar', () => {
      const { container } = renderWithI18n(<BattleCombat {...defaultProps} />);

      const progressBar = container.querySelector('[role="progressbar"]');
      expect(progressBar).toBeInTheDocument();
      expect(progressBar?.getAttribute('aria-valuenow')).toBe('15');
    });
  });

  describe('End Battle', () => {
    it('should call onEndBattle when button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleCombat {...defaultProps} />);

      const endButton = screen.getByRole('button', { name: /end battle/i });
      await user.click(endButton);

      expect(mockOnEndBattle).toHaveBeenCalledTimes(1);
    });
  });
});
