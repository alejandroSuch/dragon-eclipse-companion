import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import CombatDetailsModal from '../CombatDetailsModal';
import type { CombatRecord } from '@/types';

const renderWithI18n = (component: React.ReactElement) =>
  render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);

const makeCombat = (overrides: Partial<CombatRecord> = {}): CombatRecord => ({
  id: 'c1',
  timestamp: new Date('2026-01-15T14:30:00').getTime(),
  enemyName: 'Shadow Wolf',
  result: 'victory',
  scenario: '3',
  playerMystling: 'Emberling',
  notes: 'Great fight!',
  ...overrides,
});

describe('CombatDetailsModal', () => {
  const mockOnClose = vi.fn();
  const mockOnUpdateNotes = vi.fn();
  const mockOnDelete = vi.fn();

  const defaultProps = {
    isOpen: true,
    combat: makeCombat(),
    onClose: mockOnClose,
    onUpdateNotes: mockOnUpdateNotes,
    onDelete: mockOnDelete,
  };

  beforeEach(() => {
    mockOnClose.mockClear();
    mockOnUpdateNotes.mockClear();
    mockOnDelete.mockClear();
  });

  describe('Rendering', () => {
    it('renders nothing when isOpen is false', () => {
      renderWithI18n(<CombatDetailsModal {...defaultProps} isOpen={false} />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders nothing when combat is null', () => {
      renderWithI18n(<CombatDetailsModal {...defaultProps} combat={null} />);
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('renders modal title', () => {
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      expect(screen.getByText(/combat details/i)).toBeInTheDocument();
    });

    it('renders enemy name', () => {
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      expect(screen.getByText('Shadow Wolf')).toBeInTheDocument();
    });

    it('renders mystling name', () => {
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      expect(screen.getByText('Emberling')).toBeInTheDocument();
    });

    it('renders scenario with # prefix', () => {
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      expect(screen.getByText('#3')).toBeInTheDocument();
    });

    it('renders notes', () => {
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      expect(screen.getByText('Great fight!')).toBeInTheDocument();
    });

    it('renders victory result banner', () => {
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      expect(screen.getByText(/victory/i)).toBeInTheDocument();
    });

    it('renders defeat result banner', () => {
      renderWithI18n(
        <CombatDetailsModal {...defaultProps} combat={makeCombat({ result: 'defeat' })} />
      );
      expect(screen.getByText(/defeat/i)).toBeInTheDocument();
    });

    it('renders tamed result banner', () => {
      renderWithI18n(
        <CombatDetailsModal {...defaultProps} combat={makeCombat({ result: 'tamed' })} />
      );
      expect(screen.getByText(/tamed/i)).toBeInTheDocument();
    });

    it('shows dash when enemy name is empty', () => {
      renderWithI18n(
        <CombatDetailsModal {...defaultProps} combat={makeCombat({ enemyName: '' })} />
      );
      expect(screen.getAllByText('—').length).toBeGreaterThan(0);
    });
  });

  describe('Close behaviour', () => {
    it('calls onClose when X button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      await user.click(screen.getByRole('button', { name: /^close$/i }));
      expect(mockOnClose).toHaveBeenCalled();
    });

    it('calls onClose when footer Close button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      // Footer close button has a compound aria-label; X button's is just "Close"
      const closeButtons = screen.getAllByRole('button', { name: /close/i });
      await user.click(closeButtons[closeButtons.length - 1]);
      expect(mockOnClose).toHaveBeenCalled();
    });

    it('calls onClose on Escape key', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      await user.keyboard('{Escape}');
      expect(mockOnClose).toHaveBeenCalled();
    });

    it('calls onClose when overlay is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      const overlay = screen.getByRole('dialog');
      await user.click(overlay);
      expect(mockOnClose).toHaveBeenCalled();
    });
  });

  describe('Edit notes', () => {
    it('shows textarea when Edit button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      await user.click(screen.getByRole('button', { name: /edit/i }));
      expect(screen.getByRole('textbox')).toBeInTheDocument();
    });

    it('calls onUpdateNotes with new value when saved', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      await user.click(screen.getByRole('button', { name: /edit/i }));
      const textarea = screen.getByRole('textbox');
      await user.clear(textarea);
      await user.type(textarea, 'Updated notes');
      await user.click(screen.getByRole('button', { name: /save/i }));
      expect(mockOnUpdateNotes).toHaveBeenCalledWith('c1', 'Updated notes');
    });

    it('restores original notes when cancelled', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      await user.click(screen.getByRole('button', { name: /edit/i }));
      const textarea = screen.getByRole('textbox');
      await user.clear(textarea);
      await user.type(textarea, 'Something else');
      await user.click(screen.getByRole('button', { name: /cancel/i }));
      expect(screen.getByText('Great fight!')).toBeInTheDocument();
      expect(mockOnUpdateNotes).not.toHaveBeenCalled();
    });

    it('shows character counter when editing', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      await user.click(screen.getByRole('button', { name: /edit/i }));
      expect(screen.getByText(/\/500/)).toBeInTheDocument();
    });
  });

  describe('Delete record', () => {
    it('shows confirmation when Delete Record is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      await user.click(screen.getByRole('button', { name: /delete record/i }));
      expect(screen.getByText(/delete this combat record/i)).toBeInTheDocument();
    });

    it('calls onDelete and onClose when confirmed', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      await user.click(screen.getByRole('button', { name: /delete record/i }));
      await user.click(screen.getByRole('button', { name: /^delete$/i }));
      expect(mockOnDelete).toHaveBeenCalledWith('c1');
      expect(mockOnClose).toHaveBeenCalled();
    });

    it('hides confirmation when Cancel is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatDetailsModal {...defaultProps} />);
      await user.click(screen.getByRole('button', { name: /delete record/i }));
      await user.click(screen.getByRole('button', { name: /cancel/i }));
      expect(screen.queryByText(/delete this combat record/i)).not.toBeInTheDocument();
      expect(mockOnDelete).not.toHaveBeenCalled();
    });
  });
});
