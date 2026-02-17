import { useTranslation } from 'react-i18next';
import type { Mystling } from '@/types';
import MystlingCard from './MystlingCard';

interface MystlingRosterProps {
  mystlings: Mystling[];
  onAdd: () => void;
  onEdit: (id: string) => void;
  onDelete: (id: string) => void;
  onToggleActive: (id: string) => void;
}

export default function MystlingRoster({
  mystlings,
  onAdd,
  onEdit,
  onDelete,
  onToggleActive,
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

  return (
    <div className="p-4 md:p-6">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold">{t('navigation.mystlings')}</h2>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {mystlings.map((mystling) => (
          <MystlingCard
            key={mystling.id}
            mystling={mystling}
            onEdit={() => onEdit(mystling.id)}
            onDelete={() => onDelete(mystling.id)}
            onToggleActive={() => onToggleActive(mystling.id)}
          />
        ))}
      </div>
    </div>
  );
}
