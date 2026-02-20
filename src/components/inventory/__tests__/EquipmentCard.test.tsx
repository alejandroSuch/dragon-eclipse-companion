import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import EquipmentCard from '../EquipmentCard';
import type { InventoryEquipment } from '@/types';

const renderWithI18n = (component: React.ReactElement) =>
  render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);

const makeEquipment = (overrides: Partial<InventoryEquipment> = {}): InventoryEquipment => ({
  id: 'e1',
  name: 'Rope',
  description: 'Climbing rope',
  symbols: ['gear', 'tools'],
  createdAt: 0,
  ...overrides,
});

describe('EquipmentCard', () => {
  const mockOnDelete = vi.fn();

  beforeEach(() => {
    mockOnDelete.mockClear();
  });

  describe('Rendering', () => {
    it('renders equipment name', () => {
      renderWithI18n(<EquipmentCard equipment={makeEquipment()} onDelete={mockOnDelete} />);
      expect(screen.getByText('Rope')).toBeInTheDocument();
    });

    it('renders description', () => {
      renderWithI18n(<EquipmentCard equipment={makeEquipment()} onDelete={mockOnDelete} />);
      expect(screen.getByText('Climbing rope')).toBeInTheDocument();
    });

    it('does not render description when empty', () => {
      renderWithI18n(
        <EquipmentCard equipment={makeEquipment({ description: '' })} onDelete={mockOnDelete} />
      );
      expect(screen.queryByText('Climbing rope')).not.toBeInTheDocument();
    });

    it('renders correct symbol icons', () => {
      renderWithI18n(<EquipmentCard equipment={makeEquipment()} onDelete={mockOnDelete} />);
      expect(screen.getByRole('img', { name: /gear/i })).toBeInTheDocument();
      expect(screen.getByRole('img', { name: /tools/i })).toBeInTheDocument();
    });

    it('does not render symbols section when symbols is empty', () => {
      renderWithI18n(
        <EquipmentCard equipment={makeEquipment({ symbols: [] })} onDelete={mockOnDelete} />
      );
      expect(screen.queryByRole('img', { name: /gear/i })).not.toBeInTheDocument();
    });

    it('renders delete button', () => {
      renderWithI18n(<EquipmentCard equipment={makeEquipment()} onDelete={mockOnDelete} />);
      expect(screen.getByLabelText(/delete rope/i)).toBeInTheDocument();
    });
  });

  describe('Delete', () => {
    it('calls onDelete when delete button clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<EquipmentCard equipment={makeEquipment()} onDelete={mockOnDelete} />);
      await user.click(screen.getByLabelText(/delete rope/i));
      expect(mockOnDelete).toHaveBeenCalledTimes(1);
    });
  });
});
