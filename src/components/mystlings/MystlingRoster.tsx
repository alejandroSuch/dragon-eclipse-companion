import { useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { Mystling } from '@/types';
import MystlingCard from './MystlingCard';

interface MystlingRosterProps {
  mystlings: Mystling[];
  onAdd: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
  onHealthChange: (id: string, health: number) => void;
  onCrystalsChange: (id: string, crystals: number) => void;
}

export default function MystlingRoster({
  mystlings,
  onAdd,
  onEdit,
  onDelete,
  onToggleActive,
  onHealthChange,
  onCrystalsChange,
}: MystlingRosterProps) {
  const { t } = useTranslation();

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

  // Sort: active mystlings first, then inactive
  // Use useMemo to stabilize the sorted array and prevent unnecessary re-sorts
  const sortedMystlings = useMemo(() => {
    return [...mystlings].sort((a, b) => {
      if (a.isActive && !b.isActive) return -1;
      if (!a.isActive && b.isActive) return 1;
      return 0;
    });
  }, [mystlings]);

  const activeCount = mystlings.filter((m) => m.isActive).length;

  return (
    <div className="p-4 md:p-6">
      {/* Header with active count */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold">
          {t('navigation.mystlings')}
          {activeCount > 0 && (
            <span className="text-lg font-normal text-gray-600 ml-2">
              ({activeCount} {t('mystlings.active_for_scenario_count', { count: activeCount })})
            </span>
          )}
        </h2>
      </div>

      {/* Grid */}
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
          />
        ))}
      </div>
    </div>
  );
}
