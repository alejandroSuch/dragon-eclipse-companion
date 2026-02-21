import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { CombatRecord, CombatResult } from '@/types';
import CombatHistoryRow from './CombatHistoryRow';
import { ChevronDownIcon } from '@/components/common/icons';
import CombatResultBadge from './CombatResultBadge';
import EmptyState from '@/components/common/EmptyState';

const PAGE_SIZE = 25;
const PAGINATION_THRESHOLD = 50;

type FilterValue = 'all' | CombatResult;
type SortField = 'date' | 'enemy' | 'result' | 'mystling' | 'scenario';
type SortDir = 'asc' | 'desc';

interface CombatHistoryProps {
  combats: CombatRecord[];
  onCombatClick: (combat: CombatRecord) => void;
}

function SortIcon({ active, dir }: { field: string; active: boolean; dir: SortDir }) {
  if (!active) {
    return (
      <span className="ml-1 text-gray-300 select-none">↕</span>
    );
  }
  return (
    <span className="ml-1 text-gray-600 select-none" aria-label={`sorted ${dir === 'asc' ? 'ascending' : 'descending'}`}>
      {dir === 'asc' ? '↑' : '↓'}
    </span>
  );
}

interface PaginationControlsProps {
  page: number;
  totalPages: number;
  onPrev: () => void;
  onNext: () => void;
}

function PaginationControls({ page, totalPages, onPrev, onNext }: PaginationControlsProps) {
  const { t } = useTranslation();
  return (
    <div className="flex items-center justify-between pt-2">
      <button
        onClick={onPrev}
        disabled={page === 1}
        className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {t('history.prev_page')}
      </button>
      <span className="text-sm text-gray-600">
        {t('history.page_of', { current: page, total: totalPages })}
      </span>
      <button
        onClick={onNext}
        disabled={page === totalPages}
        className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {t('history.next_page')}
      </button>
    </div>
  );
}

function formatCardDate(timestamp: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export default function CombatHistory({ combats, onCombatClick }: CombatHistoryProps) {
  const { t, i18n } = useTranslation();

  const [searchTerm, setSearchTerm] = useState('');
  const [filter, setFilter] = useState<FilterValue>('all');
  const [sortField, setSortField] = useState<SortField>('date');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [page, setPage] = useState(1);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDir((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDir('desc');
    }
    setPage(1);
  };

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setPage(1);
  };

  const handleFilter = (value: FilterValue) => {
    setFilter(value);
    setPage(1);
  };

  const filteredAndSorted = useMemo(() => {
    const lower = searchTerm.toLowerCase();
    const filtered = combats.filter((c) => {
      const matchesSearch = c.enemyName.toLowerCase().includes(lower);
      const matchesFilter = filter === 'all' || c.result === filter;
      return matchesSearch && matchesFilter;
    });

    filtered.sort((a, b) => {
      let cmp = 0;
      switch (sortField) {
        case 'date':     cmp = a.timestamp - b.timestamp; break;
        case 'enemy':    cmp = a.enemyName.localeCompare(b.enemyName); break;
        case 'result':   cmp = a.result.localeCompare(b.result); break;
        case 'mystling': cmp = a.playerMystling.localeCompare(b.playerMystling); break;
        case 'scenario': cmp = a.scenario.localeCompare(b.scenario); break;
      }
      return sortDir === 'asc' ? cmp : -cmp;
    });

    return filtered;
  }, [combats, searchTerm, filter, sortField, sortDir]);

  const showPagination = filteredAndSorted.length > PAGINATION_THRESHOLD;
  const totalPages = showPagination ? Math.ceil(filteredAndSorted.length / PAGE_SIZE) : 1;
  const paged = showPagination
    ? filteredAndSorted.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE)
    : filteredAndSorted;

  const colHeader = (label: string, field: SortField) => (
    <th
      scope="col"
      onClick={() => handleSort(field)}
      className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider cursor-pointer hover:text-gray-800 select-none whitespace-nowrap"
    >
      {label}
      <SortIcon field={field} active={sortField === field} dir={sortDir} />
    </th>
  );

  const filters: { value: FilterValue; label: string }[] = [
    { value: 'all',     label: t('history.filter_all') },
    { value: 'victory', label: t('history.filter_victories') },
    { value: 'defeat',  label: t('history.filter_defeats') },
    { value: 'tamed',   label: t('history.filter_tamed') },
  ];

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h2 className="text-2xl font-bold">
            {t('history.title')}
          </h2>
          <span className="text-sm text-gray-500">
            {t('history.combats_count', { count: combats.length })}
          </span>
        </div>

        {/* Search + Filter */}
        <div className="flex flex-col sm:flex-row gap-2">
          <input
            type="search"
            value={searchTerm}
            onChange={(e) => handleSearch(e.target.value)}
            placeholder={t('history.search_placeholder')}
            className="flex-1 border border-gray-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-neon-cyan bg-white dark:bg-dark-surface text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600 transition-colors"
            aria-label={t('history.search_placeholder')}
          />
          <div className="relative">
            <select
              value={filter}
              onChange={(e) => handleFilter(e.target.value as FilterValue)}
              className="appearance-none border border-gray-300 dark:border-white/20 rounded-lg pl-3 pr-9 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-neon-cyan bg-white dark:bg-dark-surface text-gray-900 dark:text-gray-100 transition-colors"
              aria-label={t('history.filter_all')}
            >
              {filters.map(({ value, label }) => (
                <option key={value} value={value}>{label}</option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400" />
          </div>
        </div>
      </div>

      {/* Empty state — no combats at all */}
      {combats.length === 0 && (
        <EmptyState icon="⚔️" title={t('history.empty_state')} hint={t('history.empty_state_hint')} />
      )}

      {/* No results from search/filter */}
      {combats.length > 0 && filteredAndSorted.length === 0 && (
        <div className="flex items-center justify-center min-h-[150px] text-center p-8">
          <p className="text-gray-500">{t('history.no_results')}</p>
        </div>
      )}

      {/* Desktop table */}
      {paged.length > 0 && (
        <div className="hidden md:block overflow-x-auto rounded-lg border border-gray-200 dark:border-white/10">
          <table className="min-w-full divide-y divide-gray-200 dark:divide-white/10">
            <thead className="bg-gray-50 dark:bg-dark-surface">
              <tr>
                {colHeader(t('history.col_date'),     'date')}
                {colHeader(t('history.col_enemy'),    'enemy')}
                {colHeader(t('history.col_result'),   'result')}
                {colHeader(t('history.col_mystling'), 'mystling')}
                {colHeader(t('history.col_scenario'), 'scenario')}
                <th scope="col" className="px-4 py-3 text-left text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
                  {t('history.col_notes')}
                </th>
              </tr>
            </thead>
            <tbody className="bg-white dark:bg-dark-secondary divide-y divide-gray-100 dark:divide-white/5">
              {paged.map((combat) => (
                <CombatHistoryRow
                  key={combat.id}
                  combat={combat}
                  onClick={() => onCombatClick(combat)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Mobile cards */}
      {paged.length > 0 && (
        <div className="md:hidden space-y-3">
          {paged.map((combat) => (
            <button
              key={combat.id}
              onClick={() => onCombatClick(combat)}
              className="w-full text-left bg-white dark:bg-dark-surface rounded-xl border border-gray-200 dark:border-white/10 p-4 space-y-2 hover:bg-gray-50 dark:hover:bg-white/5 transition-colors shadow-sm"
            >
              <div className="flex items-start justify-between gap-2">
                <span className="font-medium text-gray-900 dark:text-gray-100">
                  {combat.enemyName || '—'}
                </span>
                <CombatResultBadge result={combat.result} />
              </div>
              <div className="text-xs text-gray-500 dark:text-gray-400 space-y-1">
                <p>{formatCardDate(combat.timestamp, i18n.language)}</p>
                <p>
                  <span className="font-medium">{t('history.col_mystling')}:</span>{' '}
                  {combat.playerMystling}
                  {' · '}
                  <span className="font-medium">{t('history.col_scenario')}:</span>{' '}
                  {combat.scenario}
                </p>
                {combat.notes && (
                  <p className="text-gray-400 truncate">
                    {combat.notes.length > 50
                      ? `${combat.notes.slice(0, 50)}…`
                      : combat.notes}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}

      {/* Pagination */}
      {showPagination && (
        <PaginationControls
          page={page}
          totalPages={totalPages}
          onPrev={() => setPage((p) => Math.max(1, p - 1))}
          onNext={() => setPage((p) => Math.min(totalPages, p + 1))}
        />
      )}
    </div>
  );
}
