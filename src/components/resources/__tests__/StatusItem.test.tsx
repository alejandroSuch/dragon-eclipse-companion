import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import StatusItem from '../StatusItem';
import type { Status } from '@/types';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

const makeStatus = (overrides: Partial<Status> = {}): Status => ({
  id: 's1',
  name: 'Empathy',
  completedParts: [1, 2, 3],
  maxParts: 8,
  createdAt: 0,
  ...overrides,
});

describe('StatusItem', () => {
  const mockOnToggle = vi.fn();
  const mockOnEdit = vi.fn();
  const mockOnDelete = vi.fn();

  const defaultProps = {
    status: makeStatus(),
    onTogglePart: mockOnToggle,
    onEdit: mockOnEdit,
    onDelete: mockOnDelete,
  };

  beforeEach(() => {
    mockOnToggle.mockClear();
    mockOnEdit.mockClear();
    mockOnDelete.mockClear();
  });

  describe('Rendering', () => {
    it('renders the status name', () => {
      renderWithI18n(<StatusItem {...defaultProps} />);
      expect(screen.getByText('Empathy')).toBeInTheDocument();
    });

    it('renders the correct number of checkboxes', () => {
      renderWithI18n(<StatusItem {...defaultProps} status={makeStatus({ maxParts: 5 })} />);
      const checkboxes = screen.getAllByRole('button', { name: /part \d+ of 5/i });
      expect(checkboxes).toHaveLength(5);
    });

    it('shows checked state for completed parts', () => {
      // Parts 1, 3, 5 completed independently (non-sequential)
      renderWithI18n(<StatusItem {...defaultProps} status={makeStatus({ completedParts: [1, 3, 5], maxParts: 5 })} />);
      expect(screen.getByLabelText('Part 1 of 5: completed')).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByLabelText('Part 2 of 5: incomplete')).toHaveAttribute('aria-pressed', 'false');
      expect(screen.getByLabelText('Part 3 of 5: completed')).toHaveAttribute('aria-pressed', 'true');
      expect(screen.getByLabelText('Part 4 of 5: incomplete')).toHaveAttribute('aria-pressed', 'false');
      expect(screen.getByLabelText('Part 5 of 5: completed')).toHaveAttribute('aria-pressed', 'true');
    });

    it('renders progress text showing completed count', () => {
      renderWithI18n(<StatusItem {...defaultProps} status={makeStatus({ completedParts: [1, 2, 3], maxParts: 8 })} />);
      expect(screen.getByText(/part 3 of 8/i)).toBeInTheDocument();
    });

    it('renders edit and delete buttons', () => {
      renderWithI18n(<StatusItem {...defaultProps} />);
      expect(screen.getByLabelText(/edit empathy/i)).toBeInTheDocument();
      expect(screen.getByLabelText(/delete empathy/i)).toBeInTheDocument();
    });
  });

  describe('Checkbox interactions', () => {
    it('calls onTogglePart with the part number when clicking an unchecked box', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <StatusItem {...defaultProps} status={makeStatus({ completedParts: [1, 2], maxParts: 5 })} />
      );

      await user.click(screen.getByLabelText('Part 4 of 5: incomplete'));

      expect(mockOnToggle).toHaveBeenCalledWith(4);
    });

    it('calls onTogglePart with the part number when clicking a checked box', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <StatusItem {...defaultProps} status={makeStatus({ completedParts: [1, 3], maxParts: 5 })} />
      );

      await user.click(screen.getByLabelText('Part 3 of 5: completed'));

      expect(mockOnToggle).toHaveBeenCalledWith(3);
    });

    it('can toggle a non-sequential part independently', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <StatusItem {...defaultProps} status={makeStatus({ completedParts: [], maxParts: 3 })} />
      );

      // Click part 2 without clicking part 1 first
      await user.click(screen.getByLabelText('Part 2 of 3: incomplete'));

      expect(mockOnToggle).toHaveBeenCalledWith(2);
    });
  });

  describe('Edit and Delete', () => {
    it('calls onEdit when edit button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<StatusItem {...defaultProps} />);
      await user.click(screen.getByLabelText(/edit empathy/i));
      expect(mockOnEdit).toHaveBeenCalledTimes(1);
    });

    it('calls onDelete when delete button is clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(<StatusItem {...defaultProps} />);
      await user.click(screen.getByLabelText(/delete empathy/i));
      expect(mockOnDelete).toHaveBeenCalledTimes(1);
    });
  });
});
