import { useTranslation } from 'react-i18next';
import type { Mystling, MystlingElement } from '@/types';

interface MystlingCardProps {
  mystling: Mystling;
  onEdit: () => void;
  onDelete: () => void;
  onToggleActive: () => void;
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
}: MystlingCardProps) {
  const { t } = useTranslation();

  const healthPercent = (mystling.currentHealth / mystling.maxHealth) * 100;
  const crystalsPercent = (mystling.elementalCrystals / 10) * 100;

  // Health bar color based on percentage
  const getHealthColor = () => {
    if (healthPercent > 66) return 'bg-green-600';
    if (healthPercent > 33) return 'bg-yellow-500';
    return 'bg-red-600';
  };

  return (
    <div
      className="relative bg-white border border-gray-300 rounded-lg p-4 shadow-sm cursor-pointer transition-all hover:shadow-lg"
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
      {/* Header */}
      <div className="flex items-center gap-2 mb-3">
        <h3 className="font-bold text-lg">{mystling.name}</h3>
        <span className="text-2xl">{ELEMENT_ICONS[mystling.element]}</span>
      </div>

      {/* Health */}
      <div className="mb-3">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-gray-700">{t('mystlings.health')}:</span>
          <span className="font-medium">
            {mystling.currentHealth} / {mystling.maxHealth}
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4">
          <div
            className={`${getHealthColor()} h-4 rounded-full transition-all`}
            style={{ width: `${healthPercent}%` }}
            role="progressbar"
            aria-valuenow={mystling.currentHealth}
            aria-valuemin={0}
            aria-valuemax={mystling.maxHealth}
          />
        </div>
        <div className="text-xs text-gray-500 mt-1">
          ({Math.round(healthPercent)}%)
        </div>
      </div>

      {/* Crystals */}
      <div className="mb-4">
        <div className="flex justify-between text-sm mb-1">
          <span className="text-gray-700">{t('mystlings.crystals')}:</span>
          <span className="font-medium">
            {mystling.elementalCrystals} / 10
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-4">
          <div
            className="bg-blue-600 h-4 rounded-full transition-all"
            style={{ width: `${crystalsPercent}%` }}
            role="progressbar"
            aria-valuenow={mystling.elementalCrystals}
            aria-valuemin={0}
            aria-valuemax={10}
          />
        </div>
        <div className="text-xs text-gray-500 mt-1">
          ({Math.round(crystalsPercent)}%)
        </div>
      </div>

      {/* Active Checkbox */}
      <label
        className="flex items-center gap-2 cursor-pointer"
        onClick={(e) => e.stopPropagation()}
      >
        <input
          type="checkbox"
          checked={mystling.isActive}
          onChange={onToggleActive}
          className="w-5 h-5 text-primary rounded focus:ring-2 focus:ring-primary"
          aria-label={`Toggle active status for ${mystling.name}`}
        />
        <span className="text-sm text-gray-700">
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
