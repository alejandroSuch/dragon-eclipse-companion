import { useTranslation } from 'react-i18next';
import type { Status } from '@/types';

interface StatusItemProps {
  status: Status;
  onTogglePart: (newCurrentPart: number) => void;
  onEdit: () => void;
  onDelete: () => void;
}

export default function StatusItem({
  status,
  onTogglePart,
  onEdit,
  onDelete,
}: StatusItemProps) {
  const { t } = useTranslation();
  const { name, completedParts = [], maxParts } = status;

  return (
    <div className="bg-gray-50 rounded-lg p-4 space-y-3">
      {/* Header row: name + action buttons */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold text-base text-gray-900 flex-1 min-w-0 truncate">
          {name}
        </span>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={onEdit}
            className="min-w-[32px] min-h-[32px] flex items-center justify-center text-gray-400 hover:text-primary transition-colors rounded"
            aria-label={`Edit ${name}`}
          >
            ✏️
          </button>
          <button
            onClick={onDelete}
            className="min-w-[32px] min-h-[32px] flex items-center justify-center text-gray-400 hover:text-red-500 transition-colors rounded"
            aria-label={`Delete ${name}`}
          >
            🗑️
          </button>
        </div>
      </div>

      {/* Checkboxes */}
      <div className="flex items-center gap-2 flex-wrap">
        {Array.from({ length: maxParts }, (_, i) => {
          const part = i + 1;
          const checked = completedParts.includes(part);
          return (
            <button
              key={part}
              onClick={() => onTogglePart(part)}
              className={`w-6 h-6 rounded border-2 flex items-center justify-center transition-colors flex-shrink-0 ${
                checked
                  ? 'bg-primary border-primary text-white'
                  : 'bg-white border-gray-300 hover:border-primary'
              }`}
              aria-label={`Part ${part} of ${maxParts}: ${checked ? 'completed' : 'incomplete'}`}
              aria-pressed={checked}
            >
              {checked ? (
                <svg className="w-3.5 h-3.5" viewBox="0 0 12 12" fill="currentColor">
                  <path d="M10 3L5 8.5 2 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
              ) : (
                <span className="text-[10px] leading-none text-gray-400 select-none">{part}</span>
              )}
            </button>
          );
        })}
      </div>

      {/* Progress text */}
      <p className="text-xs text-gray-500">
        {t('resources.part_progress', { current: completedParts.length, max: maxParts })}
      </p>
    </div>
  );
}
