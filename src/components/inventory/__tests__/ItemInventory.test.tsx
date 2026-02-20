import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import ItemInventory from '../ItemInventory';
import type { InventoryItem } from '@/types';

const renderWithI18n = (component: React.ReactElement) =>
  render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);

const makeItem = (id: string, name: string, overrides: Partial<InventoryItem> = {}): InventoryItem => ({
  id,
  name,
  description: '',
  quantity: 1,
  createdAt: 0,
  ...overrides,
});

describe('ItemInventory', () => {
  const mockOnAdd = vi.fn();
  const mockOnUpdateQuantity = vi.fn();
  const mockOnDelete = vi.fn();
  const mockOnOpenAdd = vi.fn();
  const mockOnCloseModal = vi.fn();

  const defaultProps = {
    items: [],
    onAdd: mockOnAdd,
    onUpdateQuantity: mockOnUpdateQuantity,
    onDelete: mockOnDelete,
    onOpenAdd: mockOnOpenAdd,
    isModalOpen: false,
    onCloseModal: mockOnCloseModal,
  };

  beforeEach(() => {
    mockOnAdd.mockClear();
    mockOnUpdateQuantity.mockClear();
    mockOnDelete.mockClear();
    mockOnOpenAdd.mockClear();
    mockOnCloseModal.mockClear();
  });

  describe('Rendering', () => {
    it('renders section title', () => {
      renderWithI18n(<ItemInventory {...defaultProps} />);
      expect(screen.getByText(/items.*max 3/i)).toBeInTheDocument();
    });

    it('renders empty state when no items', () => {
      renderWithI18n(<ItemInventory {...defaultProps} />);
      expect(screen.getByText(/no items yet/i)).toBeInTheDocument();
    });

    it('renders all items', () => {
      renderWithI18n(
        <ItemInventory
          {...defaultProps}
          items={[makeItem('1', 'Potion'), makeItem('2', 'Scroll')]}
        />
      );
      expect(screen.getByText('Potion')).toBeInTheDocument();
      expect(screen.getByText('Scroll')).toBeInTheDocument();
    });
  });

  describe('Add item modal', () => {
    it('shows modal when isModalOpen is true', () => {
      renderWithI18n(<ItemInventory {...defaultProps} isModalOpen={true} />);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('does not show modal when isModalOpen is false', () => {
      renderWithI18n(<ItemInventory {...defaultProps} />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('calls onAdd and onCloseModal when saving', async () => {
      const user = userEvent.setup();
      renderWithI18n(<ItemInventory {...defaultProps} isModalOpen={true} />);
      await user.type(screen.getByLabelText(/^name/i), 'Magic Sword');
      await user.click(screen.getByRole('button', { name: /^save$/i }));
      expect(mockOnAdd).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Magic Sword', quantity: 1 })
      );
      expect(mockOnCloseModal).toHaveBeenCalled();
    });
  });

  describe('Max items', () => {
    const threeItems = [
      makeItem('1', 'Sword'),
      makeItem('2', 'Shield'),
      makeItem('3', 'Potion'),
    ];

    it('shows max warning at 3 items', () => {
      renderWithI18n(<ItemInventory {...defaultProps} items={threeItems} />);
      expect(screen.getByText(/you can only carry 3 items/i)).toBeInTheDocument();
    });

    it('does not show max warning below 3 items', () => {
      renderWithI18n(<ItemInventory {...defaultProps} items={[makeItem('1', 'Sword')]} />);
      expect(screen.queryByText(/you can only carry 3 items/i)).not.toBeInTheDocument();
    });
  });

  describe('Delete item', () => {
    it('shows confirmation dialog when delete is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ItemInventory {...defaultProps} items={[makeItem('i1', 'Potion')]} />
      );
      await user.click(screen.getByLabelText(/delete potion/i));
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText(/delete.*potion/i)).toBeInTheDocument();
    });

    it('calls onDelete with id when confirmed', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ItemInventory {...defaultProps} items={[makeItem('i1', 'Potion')]} />
      );
      await user.click(screen.getByLabelText(/delete potion/i));
      await user.click(screen.getByRole('button', { name: /^delete$/i }));
      expect(mockOnDelete).toHaveBeenCalledWith('i1');
    });

    it('does not call onDelete when cancelled', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ItemInventory {...defaultProps} items={[makeItem('i1', 'Potion')]} />
      );
      await user.click(screen.getByLabelText(/delete potion/i));
      await user.click(screen.getByRole('button', { name: /cancel/i }));
      expect(mockOnDelete).not.toHaveBeenCalled();
    });

    it('calls onDelete when decreasing from quantity 1', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ItemInventory {...defaultProps} items={[makeItem('i1', 'Potion', { quantity: 1 })]} />
      );
      await user.click(screen.getByLabelText(/decrease potion quantity/i));
      // Should open confirm dialog
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /^delete$/i }));
      expect(mockOnDelete).toHaveBeenCalledWith('i1');
    });
  });

  describe('Quantity update', () => {
    it('calls onUpdateQuantity with id and new quantity', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <ItemInventory {...defaultProps} items={[makeItem('i1', 'Potion', { quantity: 2 })]} />
      );
      await user.click(screen.getByLabelText(/increase potion quantity/i));
      expect(mockOnUpdateQuantity).toHaveBeenCalledWith('i1', 3);
    });
  });
});
