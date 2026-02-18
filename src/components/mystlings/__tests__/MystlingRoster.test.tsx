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
  const mockOnHealthChange = vi.fn();
  const mockOnCrystalsChange = vi.fn();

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
    onHealthChange: mockOnHealthChange,
    onCrystalsChange: mockOnCrystalsChange,
  };

  beforeEach(() => {
    mockOnAdd.mockClear();
    mockOnEdit.mockClear();
    mockOnDelete.mockClear();
    mockOnToggleActive.mockClear();
    mockOnHealthChange.mockClear();
    mockOnCrystalsChange.mockClear();
  });

  describe('Rendering', () => {
    it('should display Mystlings title', () => {
      renderWithI18n(<MystlingRoster {...defaultProps} mystlings={mockMystlings} />);
      expect(screen.getByText('Mystlings')).toBeInTheDocument();
    });

    it('should display dragon emoji in empty state', () => {
      const { container } = renderWithI18n(<MystlingRoster {...defaultProps} />);
      expect(container.textContent).toContain('🐉');
    });

    it('should show active count in title when has active mystlings', () => {
      renderWithI18n(<MystlingRoster {...defaultProps} mystlings={mockMystlings} />);
      expect(screen.getByText(/\(1 selected for scenario\)/i)).toBeInTheDocument();
    });

    it('should not show active count in header when no active mystlings', () => {
      const inactiveMystlings = mockMystlings.map((m) => ({ ...m, isActive: false }));
      const { container } = renderWithI18n(<MystlingRoster {...defaultProps} mystlings={inactiveMystlings} />);
      const header = container.querySelector('.mb-6 h2');
      expect(header?.textContent).toBe('Mystlings');
      expect(header?.textContent).not.toContain('active');
    });

    it('should show correct count with 2 active mystlings', () => {
      const twoActive = mockMystlings.map((m, i) => ({ ...m, isActive: i < 2 }));
      renderWithI18n(<MystlingRoster {...defaultProps} mystlings={twoActive} />);
      expect(screen.getByText(/\(2 selected for scenario\)/i)).toBeInTheDocument();
    });

    it('should sort active mystlings first', () => {
      const { container } = renderWithI18n(
        <MystlingRoster {...defaultProps} mystlings={mockMystlings} />
      );
      const cards = container.querySelectorAll('[role="button"]');
      // Water Spirit (id='2') is active, so it should be first
      expect(cards[0].getAttribute('aria-label')).toContain('Water Spirit');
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

      expect(screen.getByText('Water Spirit')).toBeInTheDocument();
      expect(screen.getByText('Young Emberling')).toBeInTheDocument();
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

      // Click on Young Emberling card
      const youngEmberlingCard = screen.getAllByLabelText(/edit young emberling/i)[0];
      await user.click(youngEmberlingCard);

      expect(mockOnEdit).toHaveBeenCalledWith('1');
    });

    it('should call onDelete with correct id when card delete clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <MystlingRoster {...defaultProps} mystlings={mockMystlings} />
      );

      // Click delete on Water Spirit
      const waterSpiritDelete = screen.getAllByLabelText(/delete water spirit/i)[0];
      await user.click(waterSpiritDelete);

      expect(mockOnDelete).toHaveBeenCalledWith('2');
    });

    it('should call onToggleActive with correct id when checkbox clicked', async () => {
      const user = userEvent.setup();
      renderWithI18n(
        <MystlingRoster {...defaultProps} mystlings={mockMystlings} />
      );

      // Click checkbox on Earth Guardian
      const earthGuardianCheckbox = screen.getAllByLabelText(/toggle active status for earth guardian/i)[0];
      await user.click(earthGuardianCheckbox);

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

  describe('In Battle Badge', () => {
    it('should pass isInBattle prop to mystling card', () => {
      renderWithI18n(
        <MystlingRoster
          {...defaultProps}
          mystlings={mockMystlings}
          mystlingInBattleId="2"
        />
      );

      // Mystling with id "2" should show "In Battle" badge
      expect(screen.getByText(/in battle/i)).toBeInTheDocument();
    });

    it('should not show in battle badge when no mystling in battle', () => {
      renderWithI18n(
        <MystlingRoster
          {...defaultProps}
          mystlings={mockMystlings}
          mystlingInBattleId={null}
        />
      );

      expect(screen.queryByText(/in battle/i)).not.toBeInTheDocument();
    });

    it('should show in battle badge only for selected mystling', () => {
      renderWithI18n(
        <MystlingRoster
          {...defaultProps}
          mystlings={mockMystlings}
          mystlingInBattleId="1"
        />
      );

      // Should have exactly one "In Battle" badge
      const inBattleBadges = screen.queryAllByText(/in battle/i);
      expect(inBattleBadges.length).toBe(1);
    });
  });

  describe('Accessibility', () => {
    it('should have accessible heading', () => {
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
