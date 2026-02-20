import { useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Mystling, MystlingElement } from '@/types';
import MystlingCard from './MystlingCard';
import ElementFilter from './ElementFilter';

interface MystlingRosterProps {
  mystlings: Mystling[];
  onAdd: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
  onHealthChange: (id: string, health: number) => void;
  onCrystalsChange: (id: string, crystals: number) => void;
  mystlingInBattleId?: string | null;
}

export default function MystlingRoster({
  mystlings,
  onAdd: _onAdd,
  onEdit,
  onDelete,
  onToggleActive,
  onHealthChange,
  onCrystalsChange,
  mystlingInBattleId = null,
}: MystlingRosterProps) {
  const { t } = useTranslation();
  const [selectedElements, setSelectedElements] = useState<MystlingElement[]>([]);

  // Filter and sort: filter by element, then sort active mystlings first
  // Declared before any early return so hooks are called unconditionally
  const sortedMystlings = useMemo(() => {
    let filtered = mystlings;

    // Apply element filter
    if (selectedElements.length > 0 && selectedElements.length < 6) {
      filtered = mystlings.filter((m) => selectedElements.includes(m.element));
    }

    // Sort by active status
    return [...filtered].sort((a, b) => {
      if (a.isActive && !b.isActive) return -1;
      if (!a.isActive && b.isActive) return 1;
      return 0;
    });
  }, [mystlings, selectedElements]);

  const activeCount = mystlings.filter((m) => m.isActive).length;

  // Empty state
  if (mystlings.length === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px] text-center p-8">
        <div className="max-w-md">
          <div className="text-6xl mb-4">🐉</div>
          <p className="text-lg text-gray-600 mb-2">
            {t('mystlings.empty_state')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      {/* Header with active count */}
      <div className="mb-6 space-y-4">
        <div>
          <h2 className="text-2xl font-bold mb-2">
            {t('navigation.mystlings')}
            {activeCount > 0 && (
              <span className="text-lg font-normal text-gray-600 ml-2">
                ({activeCount} {t('mystlings.active_for_scenario_count', { count: activeCount })})
              </span>
            )}
          </h2>
          <p className="text-sm text-gray-500">
            {t('mystlings.active_mystlings_info')}
          </p>
        </div>

        {/* Element Filter */}
        <ElementFilter
          selectedElements={selectedElements}
          onFilterChange={setSelectedElements}
        />
      </div>

      {/* Grid or Empty State */}
      {sortedMystlings.length === 0 ? (
        <div className="flex items-center justify-center min-h-[300px] text-center p-8">
          <div className="max-w-md">
            <div className="text-6xl mb-4">🔍</div>
            <p className="text-lg text-gray-600 mb-2">
              {t('mystlings.no_mystlings_match_filter')}
            </p>
            <p className="text-sm text-gray-500">
              {t('mystlings.try_different_filter')}
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {sortedMystlings.map((mystling) => (
            <MystlingCard
              key={mystling.id}
              mystling={mystling}
              onEdit={() => onEdit(mystling.id)}
              onDelete={() => onDelete(mystling.id)}
              onToggleActive={() => onToggleActive(mystling.id)}
              onHealthChange={(health) => onHealthChange(mystling.id, health)}
              onCrystalsChange={(crystals) => onCrystalsChange(mystling.id, crystals)}
              isInBattle={mystlingInBattleId === mystling.id}
            />
          ))}
        </div>
      )}
    </div>
  );
}
