import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import MystlingRoster from '../MystlingRoster';
import type { Mystling } from '@/types';

// Helper to render with i18n context
const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};

describe('MystlingRoster', () => {
  const mockOnAdd = vi.fn();
  const mockOnEdit = vi.fn();
  const mockOnDelete = vi.fn();
  const mockOnToggleActive = vi.fn();

  const mockMystlings: Mystling[] = [
    {
      id: '1',
      name: 'Young Emberling',
      maxHealth: 20,
      currentHealth: 15,
      elementalCrystals: 5,
      element: 'fire',
      isActive: false,
    },
    {
      id: '2',
      name: 'Water Spirit',
      maxHealth: 18,
      currentHealth: 18,
      elementalCrystals: 3,
      element: 'water',
      isActive: true,
    },
    {
      id: '3',
      name: 'Earth Guardian',
      maxHealth: 25,
      currentHealth: 20,
      elementalCrystals: 7,
      element: 'earth',
      isActive: false,
    },
  ];

  const defaultProps = {
    mystlings: [],
    onAdd: mockOnAdd,
    onEdit: mockOnEdit,
    onDelete: mockOnDelete,
    onToggleActive: mockOnToggleActive,
  };

  beforeEach(() => {
    mockOnAdd.mockClear();
    mockOnEdit.mockClear();
    mockOnDelete.mockClear();
    mockOnToggleActive.mockClear();
  });

  describe('Rendering', () => {
    it('should display title when has mystlings', () => {
      renderWithI18n(<MystlingRoster {...defaultProps} mystlings={mockMystlings} />);
      expect(screen.getByText('Mystlings')).toBeInTheDocument();
    });

    it('should display dragon emoji in empty state', () => {
      const { container } = renderWithI18n(<MystlingRoster {...defaultProps} />);
      expect(container.textContent).toContain('🐉');
    });
  });

  describe('Empty State', () => {
    it('should show empty message when no mystlings', () => {
      renderWithI18n(<MystlingRoster {...defaultProps} />);
      expect(screen.getByText(/no mystlings yet/i)).toBeInTheDocument();
    });

    it('should not show grid when empty', () => {
      const { container } = renderWithI18n(<MystlingRoster {...defaultProps} />);
      const grid = container.querySelector('.grid');
      expect(grid).not.toBeInTheDocument();
    });
  });

  describe('With Mystlings', () => {
    it('should display all mystlings', () => {
      renderWithI18n(
        <MystlingRoster {...defaultProps} mystlings={mockMystlings} />
      );

      expect(screen.getByText('Young Emberling')).toBeInTheDocument();
      expect(screen.getByText('Water Spirit')).toBeInTheDocument();
      expect(screen.getByText('Earth Guardian')).toBeInTheDocument();
    });

    it('should not show empty state when has mystlings', () => {
      renderWithI18n(
        <MystlingRoster {...defaultProps} mystlings={mockMystlings} />
      );
      expect(screen.queryByText(/no mystlings yet/i)).not.toBeInTheDocument();
    });

    it('should render mystlings in a grid', () => {
      const { container } = renderWithI18n(
        <MystlingRoster {...defaultProps} mystlings={mockMystlings} />
      );
      const grid = container.querySelector('.grid');
      expect(grid).toBeInTheDocument();
    });

    it('should have responsive grid classes', () => {
      const { container } = renderWithI18n(
        <MystlingRoster {...defaultProps} mystlings={mockMystlings} />
      );
      const grid = container.querySelector('.grid');
      expect(grid?.className).toContain('grid-cols-1');
      expect(grid?.className).toContain('md:grid-cols-2');
      expect(grid?.className).toContain('lg:grid-cols-3');
    });
  });

  describe('Card Interactions', () => {
    it('should call onEdit with correct id when card edit clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <MystlingRoster {...defaultProps} mystlings={mockMystlings} />
      );

      const editButtons = screen.getAllByLabelText(/edit/i);
      await user.click(editButtons[0]);

      expect(mockOnEdit).toHaveBeenCalledWith('1');
    });

    it('should call onDelete with correct id when card delete clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <MystlingRoster {...defaultProps} mystlings={mockMystlings} />
      );

      const deleteButtons = screen.getAllByLabelText(/delete/i);
      await user.click(deleteButtons[1]);

      expect(mockOnDelete).toHaveBeenCalledWith('2');
    });

    it('should call onToggleActive with correct id when checkbox clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <MystlingRoster {...defaultProps} mystlings={mockMystlings} />
      );

      const checkboxes = screen.getAllByLabelText(/toggle active/i);
      await user.click(checkboxes[2]);

      expect(mockOnToggleActive).toHaveBeenCalledWith('3');
    });
  });

  describe('Single Mystling', () => {
    it('should render correctly with one mystling', () => {
      renderWithI18n(
        <MystlingRoster {...defaultProps} mystlings={[mockMystlings[0]]} />
      );

      expect(screen.getByText('Young Emberling')).toBeInTheDocument();
      expect(screen.queryByText('Water Spirit')).not.toBeInTheDocument();
    });
  });

  describe('Accessibility', () => {
    it('should have accessible heading when has mystlings', () => {
      renderWithI18n(<MystlingRoster {...defaultProps} mystlings={mockMystlings} />);
      const heading = screen.getByText('Mystlings');
      expect(heading.tagName).toBe('H2');
    });

    it('should have centered empty state layout', () => {
      const { container } = renderWithI18n(<MystlingRoster {...defaultProps} />);
      const emptyState = container.querySelector('.flex.items-center.justify-center');
      expect(emptyState).toBeInTheDocument();
    });
  });
});
