import type { Status } from '@/types';
import { TrashIcon, PencilIcon } from '@/components/common/icons';
import { btnIconDelete, btnIconEdit } from '@/utils/classes';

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
  const { name, completedParts = [], maxParts } = status;

  return (
    <div className="bg-gray-50 dark:bg-dark-bg/50 rounded-lg p-4 space-y-3">
      {/* Header row: name + action buttons */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-bold text-base text-gray-900 dark:text-gray-100 flex-1 min-w-0 truncate">
          {name}
        </span>
        <div className="flex gap-1 shrink-0">
          <button
            onClick={onEdit}
            className={btnIconEdit}
            aria-label={`Edit ${name}`}
            title={`Edit ${name}`}
          >
            <PencilIcon />
          </button>
          <button
            onClick={onDelete}
            className={btnIconDelete}
            aria-label={`Delete ${name}`}
            title={`Delete ${name}`}
          >
            <TrashIcon />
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
                  ? 'bg-primary dark:bg-neon-cyan border-primary dark:border-neon-cyan text-white dark:text-dark-bg'
                  : 'bg-white dark:bg-dark-surface border-gray-300 dark:border-white/30 hover:border-primary dark:hover:border-neon-cyan'
              }`}
              aria-label={`Part ${part} of ${maxParts}: ${checked ? 'completed' : 'incomplete'}`}
              aria-pressed={checked}
            >
              {checked ? (
                <svg className="w-3.5 h-3.5" viewBox="0 0 12 12" fill="currentColor">
                  <path d="M10 3L5 8.5 2 5.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" fill="none" />
                </svg>
              ) : (
                <span className="text-[10px] leading-none text-gray-400 dark:text-gray-600 select-none">{part}</span>
              )}
            </button>
          );
        })}
      </div>

    </div>
  );
}
