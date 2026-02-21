import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import EnemyDeckConfig from '../EnemyDeckConfig';
import type { EnemyCardConfig } from '@/types';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

const makeCards = (): EnemyCardConfig[] => [
  { id: '1', symbol: 'square', quantity: 2 },
  { id: '2', symbol: 'circle', quantity: 2 },
  { id: '3', symbol: 'triangle', quantity: 1 },
];

describe('EnemyDeckConfig', () => {
  describe('Default render', () => {
    it('should render 3 fixed rows with correct symbol badges', () => {
      renderWithI18n(<EnemyDeckConfig cards={makeCards()} onChange={vi.fn()} />);

      expect(screen.getByText('Attack')).toBeInTheDocument();
      expect(screen.getByText('Movement')).toBeInTheDocument();
      expect(screen.getByText('Special')).toBeInTheDocument();
    });

    it('should show total of 5 cards for default config', () => {
      renderWithI18n(<EnemyDeckConfig cards={makeCards()} onChange={vi.fn()} />);
      expect(screen.getByText(/total: 5 cards/i)).toBeInTheDocument();
    });

    it('should not render add or delete buttons', () => {
      renderWithI18n(<EnemyDeckConfig cards={makeCards()} onChange={vi.fn()} />);
      expect(screen.queryByRole('button', { name: /add card type/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /delete/i })).not.toBeInTheDocument();
    });

    it('should render increase and decrease buttons for each card type', () => {
      renderWithI18n(<EnemyDeckConfig cards={makeCards()} onChange={vi.fn()} />);
      const increaseButtons = screen.getAllByRole('button', { name: /increase/i });
      const decreaseButtons = screen.getAllByRole('button', { name: /decrease/i });
      expect(increaseButtons).toHaveLength(3);
      expect(decreaseButtons).toHaveLength(3);
    });
  });

  describe('Quantity display', () => {
    it('should display quantity 0 when card has zero quantity', () => {
      const cards: EnemyCardConfig[] = [{ id: '1', symbol: 'square', quantity: 0 }];
      renderWithI18n(<EnemyDeckConfig cards={cards} onChange={vi.fn()} />);
      expect(screen.getByLabelText(/square.*quantity.*0/i)).toBeInTheDocument();
    });
  });

  describe('Quantity update', () => {
    it('should call onChange when increase button is clicked and reflect new total', () => {
      function Wrapper() {
        const [cards, setCards] = React.useState<EnemyCardConfig[]>([
          { id: '1', symbol: 'square', quantity: 2 },
        ]);
        return (
          <I18nextProvider i18n={i18n}>
            <EnemyDeckConfig cards={cards} onChange={setCards} />
          </I18nextProvider>
        );
      }
      render(<Wrapper />);

      expect(screen.getByText(/total: 2 cards/i)).toBeInTheDocument();

      const increaseButton = screen.getByRole('button', { name: /increase/i });
      fireEvent.click(increaseButton);

      expect(screen.getByText(/total: 3 cards/i)).toBeInTheDocument();
    });

    it('should allow decreasing quantity to zero', () => {
      function Wrapper() {
        const [cards, setCards] = React.useState<EnemyCardConfig[]>([
          { id: '1', symbol: 'circle', quantity: 1 },
        ]);
        return (
          <I18nextProvider i18n={i18n}>
            <EnemyDeckConfig cards={cards} onChange={setCards} />
          </I18nextProvider>
        );
      }
      render(<Wrapper />);

      const decreaseButton = screen.getByRole('button', { name: /decrease/i });
      fireEvent.click(decreaseButton);

      expect(screen.getByText(/total: 0 cards/i)).toBeInTheDocument();
    });
  });

  describe('onChange callback', () => {
    it('should fire onChange with updated cards array when increase button clicked', () => {
      const cards = makeCards();
      const onChange = vi.fn();
      renderWithI18n(<EnemyDeckConfig cards={cards} onChange={onChange} />);

      const increaseButtons = screen.getAllByRole('button', { name: /increase/i });
      fireEvent.click(increaseButtons[0]);

      expect(onChange).toHaveBeenCalledOnce();
      const newCards: EnemyCardConfig[] = onChange.mock.calls[0][0];
      expect(newCards[0].quantity).toBe(3);
      expect(newCards[0].symbol).toBe('square');
    });
  });
});
