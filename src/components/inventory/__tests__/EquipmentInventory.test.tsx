import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import EquipmentInventory from '../EquipmentInventory';
import type { InventoryEquipment } from '@/types';

const renderWithI18n = (component: React.ReactElement) =>
  render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);

const makeEquipment = (id: string, name: string, overrides: Partial<InventoryEquipment> = {}): InventoryEquipment => ({
  id,
  name,
  description: '',
  symbols: [],
  createdAt: 0,
  ...overrides,
});

describe('EquipmentInventory', () => {
  const mockOnAdd = vi.fn();
  const mockOnDelete = vi.fn();
  const mockOnCloseModal = vi.fn();

  const defaultProps = {
    equipment: [],
    onAdd: mockOnAdd,
    onDelete: mockOnDelete,
    isModalOpen: false,
    onCloseModal: mockOnCloseModal,
  };

  beforeEach(() => {
    mockOnAdd.mockClear();
    mockOnDelete.mockClear();
    mockOnCloseModal.mockClear();
  });

  describe('Rendering', () => {
    it('renders section title', () => {
      renderWithI18n(<EquipmentInventory {...defaultProps} />);
      expect(screen.getByText(/equipment.*max 2/i)).toBeInTheDocument();
    });

    it('renders empty state when no equipment', () => {
      renderWithI18n(<EquipmentInventory {...defaultProps} />);
      expect(screen.getByText(/no equipment yet/i)).toBeInTheDocument();
    });

    it('renders all equipment cards', () => {
      renderWithI18n(
        <EquipmentInventory
          {...defaultProps}
          equipment={[makeEquipment('1', 'Rope'), makeEquipment('2', 'Torch')]}
        />
      );
      expect(screen.getByText('Rope')).toBeInTheDocument();
      expect(screen.getByText('Torch')).toBeInTheDocument();
    });

    it('shows symbol legend', () => {
      renderWithI18n(<EquipmentInventory {...defaultProps} />);
      expect(screen.getByText(/symbol legend/i)).toBeInTheDocument();
    });
  });

  describe('Add equipment modal', () => {
    it('shows modal when isModalOpen is true', () => {
      renderWithI18n(<EquipmentInventory {...defaultProps} isModalOpen={true} />);
      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('does not show modal when isModalOpen is false', () => {
      renderWithI18n(<EquipmentInventory {...defaultProps} />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('calls onAdd and onCloseModal when saving', async () => {
      const user = userEvent.setup();
      renderWithI18n(<EquipmentInventory {...defaultProps} isModalOpen={true} />);
      await user.type(screen.getByLabelText(/^name/i), 'Grappling Hook');
      await user.click(screen.getByRole('button', { name: /^save$/i }));
      expect(mockOnAdd).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Grappling Hook', symbols: [] })
      );
      expect(mockOnCloseModal).toHaveBeenCalled();
    });

    it('shows max warning at 2 equipment', () => {
      renderWithI18n(
        <EquipmentInventory
          {...defaultProps}
          equipment={[makeEquipment('1', 'Rope'), makeEquipment('2', 'Torch')]}
        />
      );
      expect(screen.getByText(/you can only carry 2 equipment/i)).toBeInTheDocument();
    });

    it('does not show max warning below max', () => {
      renderWithI18n(
        <EquipmentInventory
          {...defaultProps}
          equipment={[makeEquipment('1', 'Rope')]}
        />
      );
      expect(screen.queryByText(/you can only carry 2 equipment/i)).not.toBeInTheDocument();
    });
  });

  describe('Delete equipment', () => {
    it('shows confirmation dialog when delete is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <EquipmentInventory {...defaultProps} equipment={[makeEquipment('e1', 'Rope')]} />
      );
      await user.click(screen.getByLabelText(/delete rope/i));
      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText(/delete.*rope/i)).toBeInTheDocument();
    });

    it('calls onDelete with id when confirmed', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <EquipmentInventory {...defaultProps} equipment={[makeEquipment('e1', 'Rope')]} />
      );
      await user.click(screen.getByLabelText(/delete rope/i));
      await user.click(screen.getByRole('button', { name: /^delete$/i }));
      expect(mockOnDelete).toHaveBeenCalledWith('e1');
    });

    it('does not call onDelete when cancelled', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <EquipmentInventory {...defaultProps} equipment={[makeEquipment('e1', 'Rope')]} />
      );
      await user.click(screen.getByLabelText(/delete rope/i));
      await user.click(screen.getByRole('button', { name: /cancel/i }));
      expect(mockOnDelete).not.toHaveBeenCalled();
    });
  });
});
