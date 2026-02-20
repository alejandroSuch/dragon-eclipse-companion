import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import StatusList from '../StatusList';
import type { Status } from '@/types';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

const makeStatus = (id: string, name: string, overrides: Partial<Status> = {}): Status => ({
  id,
  name,
  completedParts: [],
  maxParts: 3,
  createdAt: 0,
  ...overrides,
});

describe('StatusList', () => {
  const mockOnAdd = vi.fn();
  const mockOnUpdate = vi.fn();
  const mockOnEdit = vi.fn();
  const mockOnDelete = vi.fn();

  const defaultProps = {
    statuses: [],
    onAdd: mockOnAdd,
    onUpdate: mockOnUpdate,
    onEdit: mockOnEdit,
    onDelete: mockOnDelete,
  };

  beforeEach(() => {
    mockOnAdd.mockClear();
    mockOnUpdate.mockClear();
    mockOnEdit.mockClear();
    mockOnDelete.mockClear();
  });

  describe('Rendering', () => {
    it('renders section title', () => {
      renderWithI18n(<StatusList {...defaultProps} />);
      expect(screen.getByText(/statuses.*story progress/i)).toBeInTheDocument();
    });

    it('renders Add Status button', () => {
      renderWithI18n(<StatusList {...defaultProps} />);
      expect(screen.getByRole('button', { name: /add status/i })).toBeInTheDocument();
    });

    it('renders all statuses', () => {
      renderWithI18n(
        <StatusList
          {...defaultProps}
          statuses={[makeStatus('1', 'Empathy'), makeStatus('2', 'Trust')]}
        />
      );
      expect(screen.getByText('Empathy')).toBeInTheDocument();
      expect(screen.getByText('Trust')).toBeInTheDocument();
    });

    it('sorts statuses alphabetically', () => {
      renderWithI18n(
        <StatusList
          {...defaultProps}
          statuses={[
            makeStatus('1', 'Zebra'),
            makeStatus('2', 'Alpha'),
            makeStatus('3', 'Middle'),
          ]}
        />
      );
      const names = screen.getAllByText(/zebra|alpha|middle/i).map((el) => el.textContent);
      expect(names).toEqual(['Alpha', 'Middle', 'Zebra']);
    });
  });

  describe('Add status', () => {
    it('opens modal when Add Status is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<StatusList {...defaultProps} />);

      await user.click(screen.getByRole('button', { name: /add status/i }));

      expect(screen.getByRole('dialog')).toBeInTheDocument();
    });

    it('calls onAdd with correct data when saving', async () => {
      const user = userEvent.setup();
      renderWithI18n(<StatusList {...defaultProps} />);

      await user.click(screen.getByRole('button', { name: /add status/i }));
      await user.type(screen.getByLabelText(/status name/i), 'Hidden Path');
      await user.click(screen.getByRole('button', { name: /^save$/i }));

      expect(mockOnAdd).toHaveBeenCalledWith(
        expect.objectContaining({ name: 'Hidden Path', maxParts: 1, completedParts: [] })
      );
    });

    it('closes modal after save', async () => {
      const user = userEvent.setup();
      renderWithI18n(<StatusList {...defaultProps} />);

      await user.click(screen.getByRole('button', { name: /add status/i }));
      await user.type(screen.getByLabelText(/status name/i), 'Test');
      await user.click(screen.getByRole('button', { name: /^save$/i }));

      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    });

    it('does not call onAdd when name is empty', async () => {
      const user = userEvent.setup();
      renderWithI18n(<StatusList {...defaultProps} />);

      await user.click(screen.getByRole('button', { name: /add status/i }));
      await user.click(screen.getByRole('button', { name: /^save$/i }));

      expect(mockOnAdd).not.toHaveBeenCalled();
    });
  });

  describe('Edit status', () => {
    it('opens modal pre-filled when edit button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <StatusList
          {...defaultProps}
          statuses={[makeStatus('1', 'Empathy', { completedParts: [], maxParts: 5 })]}
        />
      );

      await user.click(screen.getByLabelText(/edit empathy/i));

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByLabelText(/status name/i)).toHaveValue('Empathy');
    });

    it('calls onEdit with id and updated data when saving', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <StatusList {...defaultProps} statuses={[makeStatus('s1', 'Old Name')]} />
      );

      await user.click(screen.getByLabelText(/edit old name/i));
      await user.clear(screen.getByLabelText(/status name/i));
      await user.type(screen.getByLabelText(/status name/i), 'New Name');
      await user.click(screen.getByRole('button', { name: /^save$/i }));

      expect(mockOnEdit).toHaveBeenCalledWith(
        's1',
        expect.objectContaining({ name: 'New Name' })
      );
    });
  });

  describe('Delete status', () => {
    it('shows confirmation dialog when delete button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <StatusList {...defaultProps} statuses={[makeStatus('1', 'Trust')]} />
      );

      await user.click(screen.getByLabelText(/delete trust/i));

      expect(screen.getByRole('dialog')).toBeInTheDocument();
      expect(screen.getByText(/delete status.*trust/i)).toBeInTheDocument();
    });

    it('calls onDelete with id when confirmed', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <StatusList {...defaultProps} statuses={[makeStatus('s1', 'Trust')]} />
      );

      await user.click(screen.getByLabelText(/delete trust/i));
      await user.click(screen.getByRole('button', { name: /^delete$/i }));

      expect(mockOnDelete).toHaveBeenCalledWith('s1');
    });

    it('does not call onDelete when cancelled', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <StatusList {...defaultProps} statuses={[makeStatus('s1', 'Trust')]} />
      );

      await user.click(screen.getByLabelText(/delete trust/i));
      await user.click(screen.getByRole('button', { name: /cancel/i }));

      expect(mockOnDelete).not.toHaveBeenCalled();
    });
  });

  describe('Progress update', () => {
    it('calls onUpdate with status id and part number when a checkbox is toggled', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <StatusList
          {...defaultProps}
          statuses={[makeStatus('s1', 'Empathy', { completedParts: [], maxParts: 3 })]}
        />
      );

      await user.click(screen.getByLabelText('Part 2 of 3: incomplete'));

      expect(mockOnUpdate).toHaveBeenCalledWith('s1', 2);
    });

    it('can toggle non-sequential parts independently', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <StatusList
          {...defaultProps}
          statuses={[makeStatus('s1', 'Empathy', { completedParts: [], maxParts: 3 })]}
        />
      );

      await user.click(screen.getByLabelText('Part 3 of 3: incomplete'));

      expect(mockOnUpdate).toHaveBeenCalledWith('s1', 3);
    });
  });
});
