import { useTranslation } from 'react-i18next';
import type { Mystling, MystlingElement } from '@/types';
import HealthCounter from './HealthCounter';

interface MystlingCardProps {
  mystling: Mystling;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
  onHealthChange: (health: number) => void;
  onCrystalsChange: (crystals: number) => void;
  isInBattle?: boolean;
}

const ELEMENT_ICONS: Record<MystlingElement, string> = {
  fire: '🔥',
  water: '💧',
  earth: '🌍',
  air: '🌬️',
  dark: '🌑',
  light: '☀️',
};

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
        relative rounded-lg p-4 shadow-sm cursor-pointer transition-all hover:shadow-lg
        ${isInBattle
          ? 'border-2 border-red-500 bg-red-50 animate-pulse'
          : mystling.isActive
          ? 'border-2 border-primary bg-blue-50'
          : 'border border-gray-300 bg-white'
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

      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <h3 className="font-bold text-lg">{mystling.name}</h3>
        <span className="text-2xl">{ELEMENT_ICONS[mystling.element]}</span>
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
        <span className={`text-sm ${isInBattle ? 'text-gray-400' : 'text-gray-700'}`}>
          {t('mystlings.active_for_scenario')}
        </span>
      </label>

      {/* Delete button (bottom-right corner) */}
      <button
        onClick={(e) => {
          e.stopPropagation();
          onDelete();
        }}
        className="absolute -bottom-2 -right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 transition-all shadow-md"
        aria-label={`Delete ${mystling.name}`}
        title={`Delete ${mystling.name}`}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-4 w-4"
          viewBox="0 0 20 20"
          fill="currentColor"
        >
          <path
            fillRule="evenodd"
            d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
            clipRule="evenodd"
          />
        </svg>
      </button>
    </div>
  );
}
