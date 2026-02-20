import { describe, it, expect, vi, beforeEach } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';
import CombatHistory from '../CombatHistory';
import type { CombatRecord } from '@/types';

const renderWithI18n = (component: React.ReactElement) =>
  render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);

const makeCombat = (
  id: string,
  overrides: Partial<CombatRecord> = {}
): CombatRecord => ({
  id,
  timestamp: Date.now(),
  enemyName: 'Shadow Wolf',
  result: 'victory',
  scenario: '1',
  playerMystling: 'Emberling',
  notes: '',
  ...overrides,
});

describe('CombatHistory', () => {
  const mockOnCombatClick = vi.fn();

  const defaultProps = {
    combats: [],
    onCombatClick: mockOnCombatClick,
  };

  beforeEach(() => {
    mockOnCombatClick.mockClear();
  });

  describe('Empty state', () => {
    it('shows empty state when no combats', () => {
      renderWithI18n(<CombatHistory {...defaultProps} />);
      expect(screen.getByText(/no combats yet/i)).toBeInTheDocument();
    });

    it('shows combat count', () => {
      renderWithI18n(
        <CombatHistory
          {...defaultProps}
          combats={[makeCombat('1'), makeCombat('2')]}
        />
      );
      expect(screen.getByText(/2 combats/i)).toBeInTheDocument();
    });
  });

  describe('Rendering combat records', () => {
    it('renders enemy names in table', () => {
      renderWithI18n(
        <CombatHistory
          {...defaultProps}
          combats={[
            makeCombat('1', { enemyName: 'Ice Drake' }),
            makeCombat('2', { enemyName: 'Fire Golem' }),
          ]}
        />
      );
      expect(screen.getAllByText('Ice Drake').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Fire Golem').length).toBeGreaterThan(0);
    });

    it('renders result badges', () => {
      renderWithI18n(
        <CombatHistory
          {...defaultProps}
          combats={[
            makeCombat('1', { result: 'victory' }),
            makeCombat('2', { result: 'defeat' }),
            makeCombat('3', { result: 'tamed' }),
          ]}
        />
      );
      expect(screen.getAllByText(/victory/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/defeat/i).length).toBeGreaterThan(0);
      expect(screen.getAllByText(/tamed/i).length).toBeGreaterThan(0);
    });
  });

  describe('Search', () => {
    const combats = [
      makeCombat('1', { enemyName: 'Shadow Wolf' }),
      makeCombat('2', { enemyName: 'Ice Drake' }),
      makeCombat('3', { enemyName: 'Fire Golem' }),
    ];

    it('filters by enemy name (case-insensitive)', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatHistory {...defaultProps} combats={combats} />);
      await user.type(screen.getByRole('searchbox'), 'shadow');
      expect(screen.getAllByText('Shadow Wolf').length).toBeGreaterThan(0);
      expect(screen.queryByText('Ice Drake')).not.toBeInTheDocument();
      expect(screen.queryByText('Fire Golem')).not.toBeInTheDocument();
    });

    it('shows no-results message when search finds nothing', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatHistory {...defaultProps} combats={combats} />);
      await user.type(screen.getByRole('searchbox'), 'zzz');
      expect(screen.getByText(/no combats match/i)).toBeInTheDocument();
    });

    it('shows all results when search is cleared', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatHistory {...defaultProps} combats={combats} />);
      const input = screen.getByRole('searchbox');
      await user.type(input, 'shadow');
      await user.clear(input);
      expect(screen.getAllByText('Shadow Wolf').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Ice Drake').length).toBeGreaterThan(0);
    });
  });

  describe('Filter dropdown', () => {
    const combats = [
      makeCombat('1', { result: 'victory', enemyName: 'Wolf' }),
      makeCombat('2', { result: 'defeat', enemyName: 'Drake' }),
      makeCombat('3', { result: 'tamed', enemyName: 'Golem' }),
    ];

    it('shows all by default', () => {
      renderWithI18n(<CombatHistory {...defaultProps} combats={combats} />);
      expect(screen.getAllByText('Wolf').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Drake').length).toBeGreaterThan(0);
      expect(screen.getAllByText('Golem').length).toBeGreaterThan(0);
    });

    it('filters victories', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatHistory {...defaultProps} combats={combats} />);
      await user.selectOptions(screen.getByRole('combobox'), 'victory');
      expect(screen.getAllByText('Wolf').length).toBeGreaterThan(0);
      expect(screen.queryByText('Drake')).not.toBeInTheDocument();
      expect(screen.queryByText('Golem')).not.toBeInTheDocument();
    });

    it('filters defeats', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatHistory {...defaultProps} combats={combats} />);
      await user.selectOptions(screen.getByRole('combobox'), 'defeat');
      expect(screen.queryByText('Wolf')).not.toBeInTheDocument();
      expect(screen.getAllByText('Drake').length).toBeGreaterThan(0);
    });

    it('filters tamed', async () => {
      const user = userEvent.setup();
      renderWithI18n(<CombatHistory {...defaultProps} combats={combats} />);
      await user.selectOptions(screen.getByRole('combobox'), 'tamed');
      expect(screen.queryByText('Wolf')).not.toBeInTheDocument();
      expect(screen.getAllByText('Golem').length).toBeGreaterThan(0);
    });
  });

  describe('Sorting', () => {
    it('sorts newest first by default', () => {
      const older = makeCombat('1', { timestamp: 1000, enemyName: 'Older Enemy' });
      const newer = makeCombat('2', { timestamp: 9000, enemyName: 'Newer Enemy' });
      renderWithI18n(<CombatHistory {...defaultProps} combats={[older, newer]} />);
      const rows = screen.getAllByRole('row');
      // First data row (index 1 = after header) should be the newer one
      expect(within(rows[1]).getByText('Newer Enemy')).toBeInTheDocument();
      expect(within(rows[2]).getByText('Older Enemy')).toBeInTheDocument();
    });

    it('toggles date sort when clicking Date column', async () => {
      const user = userEvent.setup();
      const older = makeCombat('1', { timestamp: 1000, enemyName: 'Older Enemy' });
      const newer = makeCombat('2', { timestamp: 9000, enemyName: 'Newer Enemy' });
      renderWithI18n(<CombatHistory {...defaultProps} combats={[older, newer]} />);
      // Click Date column to toggle to ascending
      await user.click(screen.getByRole('columnheader', { name: /date/i }));
      const rows = screen.getAllByRole('row');
      expect(within(rows[1]).getByText('Older Enemy')).toBeInTheDocument();
    });

    it('sorts by enemy name when clicking Enemy column', async () => {
      const user = userEvent.setup();
      const combats = [
        makeCombat('1', { enemyName: 'Zebra' }),
        makeCombat('2', { enemyName: 'Alpha' }),
      ];
      renderWithI18n(<CombatHistory {...defaultProps} combats={combats} />);
      await user.click(screen.getByRole('columnheader', { name: /enemy/i }));
      const rows = screen.getAllByRole('row');
      // After first click → desc → Z before A
      expect(within(rows[1]).getByText('Zebra')).toBeInTheDocument();
      // Toggle to asc
      await user.click(screen.getByRole('columnheader', { name: /enemy/i }));
      const rowsAsc = screen.getAllByRole('row');
      expect(within(rowsAsc[1]).getByText('Alpha')).toBeInTheDocument();
    });
  });

  describe('Click interaction', () => {
    it('calls onCombatClick with the correct combat when a row is clicked', async () => {
      const user = userEvent.setup();
      const combat = makeCombat('c1', { enemyName: 'Shadow Wolf' });
      renderWithI18n(<CombatHistory {...defaultProps} combats={[combat]} />);
      const rows = screen.getAllByRole('row');
      await user.click(rows[1]);
      expect(mockOnCombatClick).toHaveBeenCalledWith(combat);
    });
  });

  describe('Result badge colours', () => {
    const findBadge = (text: RegExp) =>
      // Badges are <span> inside table rows; filter by tag to avoid <option> collisions
      [...document.querySelectorAll('span')].find(
        (el) => text.test(el.textContent ?? '')
      );

    it('victory badge has green classes', () => {
      renderWithI18n(
        <CombatHistory {...defaultProps} combats={[makeCombat('1', { result: 'victory' })]} />
      );
      expect(findBadge(/^victory$/i)?.className).toMatch(/green/);
    });

    it('defeat badge has red classes', () => {
      renderWithI18n(
        <CombatHistory {...defaultProps} combats={[makeCombat('1', { result: 'defeat' })]} />
      );
      expect(findBadge(/^defeat$/i)?.className).toMatch(/red/);
    });

    it('tamed badge has blue classes', () => {
      renderWithI18n(
        <CombatHistory {...defaultProps} combats={[makeCombat('1', { result: 'tamed' })]} />
      );
      expect(findBadge(/^tamed$/i)?.className).toMatch(/blue/);
    });
  });

  describe('Pagination', () => {
    it('does not show pagination controls when <= 50 records', () => {
      const combats = Array.from({ length: 10 }, (_, i) => makeCombat(String(i)));
      renderWithI18n(<CombatHistory {...defaultProps} combats={combats} />);
      expect(screen.queryByRole('button', { name: /previous/i })).not.toBeInTheDocument();
    });

    it('shows pagination controls when > 50 records', () => {
      const combats = Array.from({ length: 51 }, (_, i) =>
        makeCombat(String(i), { enemyName: `Enemy ${i}` })
      );
      renderWithI18n(<CombatHistory {...defaultProps} combats={combats} />);
      expect(screen.getByRole('button', { name: /previous/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /next/i })).toBeInTheDocument();
    });

    it('navigates to next page', async () => {
      const user = userEvent.setup();
      const combats = Array.from({ length: 51 }, (_, i) =>
        makeCombat(String(i), {
          enemyName: `Enemy ${i}`,
          timestamp: i * 1000,
        })
      );
      renderWithI18n(<CombatHistory {...defaultProps} combats={combats} />);
      expect(screen.getByText(/page 1 of/i)).toBeInTheDocument();
      await user.click(screen.getByRole('button', { name: /next/i }));
      expect(screen.getByText(/page 2 of/i)).toBeInTheDocument();
    });
  });
});
