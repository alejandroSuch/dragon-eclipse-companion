import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import BattleEndModal from '../BattleEndModal';
import type { CombatResult } from '@/types';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('BattleEndModal', () => {
  const mockOnSave = vi.fn();
  const mockOnContinue = vi.fn();

  const defaultProps = {
    isOpen: true,
    detectedResult: 'victory' as CombatResult,
    enemyName: 'Shadow Wolf',
    onSave: mockOnSave,
    onContinue: mockOnContinue,
  };

  beforeEach(() => {
    mockOnSave.mockClear();
    mockOnContinue.mockClear();
  });

  describe('Visibility', () => {
    it('does not render when isOpen is false', () => {
      renderWithI18n(<BattleEndModal {...defaultProps} isOpen={false} />);

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders dialog when isOpen is true', () => {
      renderWithI18n(<BattleEndModal {...defaultProps} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('shows Battle Complete title', () => {
      renderWithI18n(<BattleEndModal {...defaultProps} />);

      expect(screen.getByText(/battle complete/i)).toBeInTheDocument();
    });

    it('shows enemy name when provided', () => {
      renderWithI18n(<BattleEndModal {...defaultProps} enemyName="Dragon" />);

      expect(screen.getByText('Dragon')).toBeInTheDocument();
    });
  });

  describe('Result badge', () => {
    it('shows victory badge with emoji when detectedResult is victory', () => {
      renderWithI18n(<BattleEndModal {...defaultProps} detectedResult="victory" />);

      const badge = screen.getByRole('dialog').querySelector('[aria-live="polite"]');
      expect(badge?.textContent).toMatch(/🎉/);
    });

    it('shows defeat badge with emoji when detectedResult is defeat', () => {
      renderWithI18n(<BattleEndModal {...defaultProps} detectedResult="defeat" />);

      const badge = screen.getByRole('dialog').querySelector('[aria-live="polite"]');
      expect(badge?.textContent).toMatch(/💀/);
    });

    it('shows tamed badge with emoji when detectedResult is tamed', () => {
      renderWithI18n(<BattleEndModal {...defaultProps} detectedResult="tamed" />);

      const badge = screen.getByRole('dialog').querySelector('[aria-live="polite"]');
      expect(badge?.textContent).toMatch(/❤️/);
    });

    it('badge text updates when user changes result', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleEndModal {...defaultProps} detectedResult="victory" />);

      await user.click(screen.getByRole('radio', { name: /defeat/i }));

      const badge = screen.getByRole('dialog').querySelector('[aria-live="polite"]');
      expect(badge?.textContent).toMatch(/💀/);
    });
  });

  describe('Radio buttons', () => {
    it('renders all three result options', () => {
      renderWithI18n(<BattleEndModal {...defaultProps} />);

      expect(screen.getByRole('radio', { name: /victory/i })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: /defeat/i })).toBeInTheDocument();
      expect(screen.getByRole('radio', { name: /tamed/i })).toBeInTheDocument();
    });

    it('pre-selects detectedResult', () => {
      renderWithI18n(<BattleEndModal {...defaultProps} detectedResult="defeat" />);

      expect(screen.getByRole('radio', { name: /defeat/i })).toBeChecked();
      expect(screen.getByRole('radio', { name: /victory/i })).not.toBeChecked();
    });

    it('allows user to change result', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleEndModal {...defaultProps} detectedResult="victory" />);

      await user.click(screen.getByRole('radio', { name: /defeat/i }));

      expect(screen.getByRole('radio', { name: /defeat/i })).toBeChecked();
      expect(screen.getByRole('radio', { name: /victory/i })).not.toBeChecked();
    });
  });

  describe('Notes field', () => {
    it('renders notes textarea', () => {
      renderWithI18n(<BattleEndModal {...defaultProps} />);

      expect(screen.getByPlaceholderText(/add notes about this battle/i)).toBeInTheDocument();
    });

    it('shows character counter starting at 0/500', () => {
      renderWithI18n(<BattleEndModal {...defaultProps} />);

      expect(screen.getByText('0/500')).toBeInTheDocument();
    });

    it('updates character counter as user types', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleEndModal {...defaultProps} />);

      await user.type(screen.getByPlaceholderText(/add notes about this battle/i), 'Hi');

      expect(screen.getByText('2/500')).toBeInTheDocument();
    });
  });

  describe('Buttons', () => {
    it('renders Continue Fighting button', () => {
      renderWithI18n(<BattleEndModal {...defaultProps} />);

      expect(screen.getByRole('button', { name: /continue fighting/i })).toBeInTheDocument();
    });

    it('renders Save Result button', () => {
      renderWithI18n(<BattleEndModal {...defaultProps} />);

      expect(screen.getByRole('button', { name: /save result/i })).toBeInTheDocument();
    });

    it('calls onContinue when Continue Fighting is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleEndModal {...defaultProps} />);

      await user.click(screen.getByRole('button', { name: /continue fighting/i }));

      expect(mockOnContinue).toHaveBeenCalledTimes(1);
    });

    it('calls onSave with selected result and empty notes when Save Result is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleEndModal {...defaultProps} detectedResult="victory" />);

      await user.click(screen.getByRole('button', { name: /save result/i }));

      expect(mockOnSave).toHaveBeenCalledWith('victory', '');
    });

    it('calls onSave with overridden result and notes', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleEndModal {...defaultProps} detectedResult="victory" />);

      // Change result to tamed
      await user.click(screen.getByRole('radio', { name: /tamed/i }));
      // Add notes
      await user.type(
        screen.getByPlaceholderText(/add notes about this battle/i),
        'Great fight!'
      );
      await user.click(screen.getByRole('button', { name: /save result/i }));

      expect(mockOnSave).toHaveBeenCalledWith('tamed', 'Great fight!');
    });
  });

  describe('Overlay click prevention', () => {
    it('does not call onContinue or onSave when overlay is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<BattleEndModal {...defaultProps} />);

      // Click the dialog container directly (the overlay)
      await user.click(screen.getByRole('dialog'));

      expect(mockOnContinue).not.toHaveBeenCalled();
      expect(mockOnSave).not.toHaveBeenCalled();
    });
  });
});
