import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import ItemCard from '../ItemCard';
import type { InventoryItem } from '@/types';

const renderWithI18n = (component: React.ReactElement) =>
  render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);

const makeItem = (overrides: Partial<InventoryItem> = {}): InventoryItem => ({
  id: 'i1',
  name: 'Health Potion',
  description: 'Restores 10 HP',
  quantity: 3,
  createdAt: 0,
  ...overrides,
});

describe('ItemCard', () => {
  const mockOnUpdateQuantity = vi.fn();
  const mockOnDelete = vi.fn();

  const defaultProps = {
    item: makeItem(),
    onUpdateQuantity: mockOnUpdateQuantity,
    onDelete: mockOnDelete,
  };

  beforeEach(() => {
    mockOnUpdateQuantity.mockClear();
    mockOnDelete.mockClear();
  });

  describe('Rendering', () => {
    it('renders item name', () => {
      renderWithI18n(<ItemCard {...defaultProps} />);
      expect(screen.getByText('Health Potion')).toBeInTheDocument();
    });

    it('renders description', () => {
      renderWithI18n(<ItemCard {...defaultProps} />);
      expect(screen.getByText('Restores 10 HP')).toBeInTheDocument();
    });

    it('renders quantity', () => {
      renderWithI18n(<ItemCard {...defaultProps} />);
      expect(screen.getByText('3')).toBeInTheDocument();
    });

    it('renders +/- and delete buttons', () => {
      renderWithI18n(<ItemCard {...defaultProps} />);
      expect(screen.getByLabelText(/increase health potion quantity/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/decrease health potion quantity/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/delete health potion/i)).toBeInTheDocument();
    });

    it('does not render description when empty', () => {
      renderWithI18n(<ItemCard {...defaultProps} item={makeItem({ description: '' })} />);
      expect(screen.queryByText('Restores 10 HP')).not.toBeInTheDocument();
    });

    it('does not show zero-quantity prompt (modal is handled by parent)', () => {
      renderWithI18n(<ItemCard {...defaultProps} />);
      expect(screen.queryByText(/delete this item/i)).not.toBeInTheDocument();
    });
  });

  describe('Quantity interactions', () => {
    it('calls onUpdateQuantity with quantity+1 on + click', async () => {
      const user = userEvent.setup();
      renderWithI18n(<ItemCard {...defaultProps} />);
      await user.click(screen.getByLabelText(/increase health potion quantity/i));
      expect(mockOnUpdateQuantity).toHaveBeenCalledWith(4);
    });

    it('calls onUpdateQuantity with quantity-1 on - click', async () => {
      const user = userEvent.setup();
      renderWithI18n(<ItemCard {...defaultProps} />);
      await user.click(screen.getByLabelText(/decrease health potion quantity/i));
      expect(mockOnUpdateQuantity).toHaveBeenCalledWith(2);
    });

    it('calls onDelete instead of onUpdateQuantity when decrementing from 1', async () => {
      const user = userEvent.setup();
      renderWithI18n(<ItemCard {...defaultProps} item={makeItem({ quantity: 1 })} />);
      await user.click(screen.getByLabelText(/decrease health potion quantity/i));
      expect(mockOnDelete).toHaveBeenCalledTimes(1);
      expect(mockOnUpdateQuantity).not.toHaveBeenCalled();
    });
  });

  describe('Delete', () => {
    it('calls onDelete when delete button clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<ItemCard {...defaultProps} />);
      await user.click(screen.getByLabelText(/delete health potion/i));
      expect(mockOnDelete).toHaveBeenCalledTimes(1);
    });
  });
});
