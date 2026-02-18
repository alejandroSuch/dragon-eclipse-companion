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

    it('should render 3 quantity inputs', () => {
      renderWithI18n(<EnemyDeckConfig cards={makeCards()} onChange={vi.fn()} />);
      const inputs = screen.getAllByRole('spinbutton');
      expect(inputs).toHaveLength(3);
    });
  });

  describe('Quantity inputs allow zero', () => {
    it('should accept quantity 0', () => {
      const cards: EnemyCardConfig[] = [{ id: '1', symbol: 'square', quantity: 0 }];
      renderWithI18n(<EnemyDeckConfig cards={cards} onChange={vi.fn()} />);
      const input = screen.getByRole('spinbutton') as HTMLInputElement;
      expect(input.value).toBe('0');
      expect(input.min).toBe('0');
    });
  });

  describe('Quantity update', () => {
    it('should call onChange with updated quantity and reflect new total', () => {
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

      const input = screen.getByRole('spinbutton');
      fireEvent.change(input, { target: { value: '7' } });

      expect(screen.getByText(/total: 7 cards/i)).toBeInTheDocument();
    });

    it('should allow setting quantity to zero', () => {
      function Wrapper() {
        const [cards, setCards] = React.useState<EnemyCardConfig[]>([
          { id: '1', symbol: 'circle', quantity: 3 },
        ]);
        return (
          <I18nextProvider i18n={i18n}>
            <EnemyDeckConfig cards={cards} onChange={setCards} />
          </I18nextProvider>
        );
      }
      render(<Wrapper />);

      const input = screen.getByRole('spinbutton');
      fireEvent.change(input, { target: { value: '0' } });

      expect(screen.getByText(/total: 0 cards/i)).toBeInTheDocument();
    });
  });

  describe('onChange callback', () => {
    it('should fire onChange with updated cards array on quantity change', () => {
      const cards = makeCards();
      const onChange = vi.fn();
      renderWithI18n(<EnemyDeckConfig cards={cards} onChange={onChange} />);

      const inputs = screen.getAllByRole('spinbutton');
      fireEvent.change(inputs[0], { target: { value: '5' } });

      expect(onChange).toHaveBeenCalledOnce();
      const newCards: EnemyCardConfig[] = onChange.mock.calls[0][0];
      expect(newCards[0].quantity).toBe(5);
      expect(newCards[0].symbol).toBe('square');
    });
  });
});
