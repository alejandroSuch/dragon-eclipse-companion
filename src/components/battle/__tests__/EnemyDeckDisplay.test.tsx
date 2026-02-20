import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import EnemyDeckDisplay from '../EnemyDeckDisplay';
import type { EnemyCard } from '@/types';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

const makeCard = (symbol: EnemyCard['symbol'] = 'square', id = 'c1'): EnemyCard => ({
  id,
  symbol,
  position: 0,
});

describe('EnemyDeckDisplay', () => {
  const mockOnDrawNext = vi.fn();
  const mockOnClearDeckExhausted = vi.fn();

  const defaultProps = {
    topOfDeck: null,
    activeCard: null,
    slots: [null, null, null, null] as (EnemyCard | null)[],
    deckRemainingCount: 5,
    specialAbilitySlot: 3,
    deckExhausted: false,
    onDrawNext: mockOnDrawNext,
    onClearDeckExhausted: mockOnClearDeckExhausted,
  };

  beforeEach(() => {
    mockOnDrawNext.mockClear();
    mockOnClearDeckExhausted.mockClear();
  });

  describe('Rendering', () => {
    it('renders deck top, space 1, and 4 slot spaces (6 role="img" total)', () => {
      renderWithI18n(<EnemyDeckDisplay {...defaultProps} />);

      // 1 deck-top area + 1 active card area + 4 slot spaces = 6
      const imgs = screen.getAllByRole('img');
      expect(imgs).toHaveLength(6);
    });

    it('shows deck remaining count', () => {
      renderWithI18n(<EnemyDeckDisplay {...defaultProps} deckRemainingCount={5} />);

      expect(screen.getByText(/5 remaining/i)).toBeInTheDocument();
    });

    it('updates remaining count when deckRemainingCount changes', () => {
      renderWithI18n(<EnemyDeckDisplay {...defaultProps} deckRemainingCount={2} />);

      expect(screen.getByText(/2 remaining/i)).toBeInTheDocument();
    });

    it('shows Draw Next Card button', () => {
      renderWithI18n(<EnemyDeckDisplay {...defaultProps} />);

      expect(screen.getByRole('button', { name: /draw next card/i })).toBeInTheDocument();
    });

  });

  describe('Top-of-deck card', () => {
    it('deck top area shows as empty when topOfDeck is null', () => {
      renderWithI18n(<EnemyDeckDisplay {...defaultProps} topOfDeck={null} />);

      const imgs = screen.getAllByRole('img');
      expect(imgs[0]).toHaveAttribute('aria-label', expect.stringContaining('empty'));
    });

    it('deck top area shows symbol when topOfDeck is set', () => {
      renderWithI18n(<EnemyDeckDisplay {...defaultProps} topOfDeck={makeCard('circle')} />);

      const imgs = screen.getAllByRole('img');
      expect(imgs[0]).toHaveAttribute('aria-label', expect.stringContaining('●'));
    });
  });

  describe('Active card display', () => {
    it('space 1 shows as empty when no activeCard', () => {
      renderWithI18n(<EnemyDeckDisplay {...defaultProps} activeCard={null} />);

      const imgs = screen.getAllByRole('img');
      // imgs[0] = deck top, imgs[1] = space 1
      expect(imgs[1]).toHaveAttribute('aria-label', expect.stringContaining('empty'));
    });

    it('space 1 shows as active when activeCard is set', () => {
      renderWithI18n(<EnemyDeckDisplay {...defaultProps} activeCard={makeCard('square')} />);

      const imgs = screen.getAllByRole('img');
      expect(imgs[1]).toHaveAttribute('aria-label', expect.stringContaining('active'));
    });
  });

  describe('Slot states', () => {
    it('all spaces 2-5 start empty when slots are null', () => {
      renderWithI18n(<EnemyDeckDisplay {...defaultProps} />);

      const imgs = screen.getAllByRole('img');
      // imgs[0] = deck top, imgs[1] = space1, imgs[2..5] = spaces 2-5
      expect(imgs[2]).toHaveAttribute('aria-label', expect.stringContaining('empty'));
      expect(imgs[3]).toHaveAttribute('aria-label', expect.stringContaining('empty'));
      expect(imgs[4]).toHaveAttribute('aria-label', expect.stringContaining('empty'));
      expect(imgs[5]).toHaveAttribute('aria-label', expect.stringContaining('empty'));
    });

    it('space 2 shows as resolved when slots[0] has a card', () => {
      renderWithI18n(
        <EnemyDeckDisplay
          {...defaultProps}
          slots={[makeCard(), null, null, null]}
        />
      );

      const imgs = screen.getAllByRole('img');
      expect(imgs[2]).toHaveAttribute('aria-label', expect.stringContaining('resolved'));
    });
  });

  describe('Button states', () => {
    it('Draw Next Card is enabled when deck has remaining cards', () => {
      renderWithI18n(<EnemyDeckDisplay {...defaultProps} deckRemainingCount={3} />);

      expect(screen.getByRole('button', { name: /draw next card/i })).not.toBeDisabled();
    });

    it('Draw Next Card is disabled when deckRemainingCount=0', () => {
      renderWithI18n(
        <EnemyDeckDisplay
          {...defaultProps}
          topOfDeck={null}
          deckRemainingCount={0}
        />
      );

      expect(screen.getByRole('button', { name: /draw next card/i })).toBeDisabled();
    });

    it('Draw Next Card is disabled when deckExhausted is true even if deck has cards', () => {
      renderWithI18n(
        <EnemyDeckDisplay
          {...defaultProps}
          deckRemainingCount={3}
          deckExhausted={true}
        />
      );

      expect(screen.getByRole('button', { name: /draw next card/i })).toBeDisabled();
    });

  });

  describe('Special ability', () => {
    it('does not show alert when special ability slot is not yet occupied', () => {
      renderWithI18n(<EnemyDeckDisplay {...defaultProps} />);

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });

    it('shows special ability alert when slots[specialAbilitySlot-2] is occupied', () => {
      // specialAbilitySlot=3 → slots[1] must be non-null
      renderWithI18n(
        <EnemyDeckDisplay
          {...defaultProps}
          slots={[makeCard('circle', 'c2'), makeCard('square', 'c1'), null, null]}
        />
      );

      expect(screen.getByRole('alert')).toBeInTheDocument();
    });

    it('does not show alert after discard (all slots null again)', () => {
      renderWithI18n(
        <EnemyDeckDisplay
          {...defaultProps}
          slots={[null, null, null, null]}
        />
      );

      expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    });
  });

  describe('Deck exhaustion modal', () => {
    it('does not show modal when deckExhausted is false', () => {
      renderWithI18n(<EnemyDeckDisplay {...defaultProps} deckExhausted={false} />);

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('shows modal when deckExhausted is true', () => {
      renderWithI18n(<EnemyDeckDisplay {...defaultProps} deckExhausted={true} />);

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('calls onClearDeckExhausted when dismiss button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<EnemyDeckDisplay {...defaultProps} deckExhausted={true} />);

      await user.click(screen.getByRole('button', { name: /got it/i }));

      expect(mockOnClearDeckExhausted).toHaveBeenCalledTimes(1);
    });
  });

  describe('Interactions', () => {
    it('calls onDrawNext when Draw Next Card is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <EnemyDeckDisplay {...defaultProps} activeCard={makeCard()} deckRemainingCount={3} />
      );

      await user.click(screen.getByRole('button', { name: /draw next card/i }));

      expect(mockOnDrawNext).toHaveBeenCalledTimes(1);
    });

  });
});
