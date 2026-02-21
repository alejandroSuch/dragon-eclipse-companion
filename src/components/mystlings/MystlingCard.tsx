import { useTranslation } from 'react-i18next';
import type { Mystling } from '@/types';
import { ELEMENT_EMOJIS } from '@/utils/elements';
import HealthCounter from './HealthCounter';
import { TrashIcon } from '@/components/common/icons';
import { btnIconDelete } from '@/utils/classes';

interface MystlingCardProps {
  mystling: Mystling;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
  onHealthChange: (health: number) => void;
  onCrystalsChange: (crystals: number) => void;
  isInBattle?: boolean;
}

export default function MystlingCard({
  mystling,
  onEdit,
  onDelete,
  onToggleActive,
  onHealthChange,
  onCrystalsChange,
  isInBattle = false,
}: MystlingCardProps) {
  const { t } = useTranslation();

  return (
    <div
      className={`
        relative rounded-2xl p-4 cursor-pointer transition-all
        shadow-md dark:shadow-[0_4px_24px_rgba(0,0,0,0.25)]
        hover:shadow-lg dark:hover:shadow-[0_8px_32px_rgba(0,0,0,0.35)]
        ${isInBattle
          ? 'border-2 border-red-500 bg-red-50 dark:bg-red-900/20 dark:border-red-500 animate-pulse'
          : mystling.isActive
          ? 'border-2 border-primary dark:border-neon-cyan bg-blue-50 dark:bg-neon-cyan/10'
          : 'border border-gray-200 dark:border-white/10 bg-white dark:bg-dark-surface'
        }
      `}
      onClick={onEdit}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onEdit();
        }
      }}
      aria-label={`Edit ${mystling.name}`}
    >
      {/* In Battle Badge */}
      {isInBattle && (
        <div className="absolute -top-2 -left-2 bg-red-600 text-white text-xs px-2 py-1 rounded-full shadow-md font-semibold">
          {t('mystlings.in_battle')}
        </div>
      )}

      {/* Active Badge */}
      {mystling.isActive && !isInBattle && (
        <div className="absolute -top-2 -right-2 bg-primary text-white text-xs px-2 py-1 rounded-full shadow-md">
          {t('mystlings.active_for_scenario')}
        </div>
      )}

      {/* Header — pr-10 to avoid overlap with delete button */}
      <div className="flex items-center gap-2 mb-3 pr-10">
        <h3 className="font-bold text-lg text-gray-900 dark:text-gray-100">{mystling.name}</h3>
        <span className="text-2xl">{ELEMENT_EMOJIS[mystling.element]}</span>
      </div>

      {/* Health */}
      <div className="mb-4">
        <HealthCounter
          label={t('mystlings.health')}
          current={mystling.currentHealth}
          max={mystling.maxHealth}
          onChange={onHealthChange}
          showProgressBar={true}
          largeSteps={[-5, 5]}
        />
      </div>

      {/* Crystals */}
      <div className="mb-4">
        <HealthCounter
          label={t('mystlings.crystals')}
          current={mystling.elementalCrystals}
          max={10}
          onChange={onCrystalsChange}
          showProgressBar={true}
          largeSteps={[-5, 5]}
          progressBarColor="bg-blue-600"
        />
      </div>

      {/* Active Checkbox */}
      <label
        className={`flex items-center gap-2 ${isInBattle ? 'cursor-not-allowed' : 'cursor-pointer'}`}
        onClick={(e) => e.stopPropagation()}
        title={isInBattle ? t('mystlings.cannot_deactivate_in_battle') : t('mystlings.active_for_scenario_tooltip')}
      >
        <input
          type="checkbox"
          checked={mystling.isActive}
          onChange={(e) => {
            e.stopPropagation();
            onToggleActive();
          }}
          disabled={isInBattle}
          className="w-5 h-5 text-primary rounded focus:ring-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label={`Toggle active status for ${mystling.name}`}
        />
        <span className={`text-sm ${isInBattle ? 'text-gray-400 dark:text-gray-500' : 'text-gray-700 dark:text-gray-300'}`}>
          {t('mystlings.active_for_scenario')}
        </span>
      </label>

      {/* Delete button — top-right inside card */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className={`absolute top-3 right-3 ${btnIconDelete}`}
        aria-label={`Delete ${mystling.name}`}
        title={`Delete ${mystling.name}`}
      >
        <TrashIcon />
      </button>
    </div>
  );
}
