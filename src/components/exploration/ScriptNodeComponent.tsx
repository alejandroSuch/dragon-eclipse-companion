import { ScriptNode } from '@/types';
import { formatRelativeTime } from '@/utils/formatters';
import { useTranslation } from 'react-i18next';
import { TrashIcon } from '@/components/common/icons';
import { btnIconDelete } from '@/utils/classes';

interface ScriptNodeProps {
  node: ScriptNode;
  isLatest: boolean;
  onClick?: () => void;
  onDelete?: () => void;
}

export default function ScriptNodeComponent({ node, isLatest, onClick, onDelete }: ScriptNodeProps) {
  const { i18n } = useTranslation();

  // Truncate notes text to 50 chars (handle empty/undefined notes)
  const notes = node.notes || '';
  const truncatedNotes = notes.length > 50
    ? notes.substring(0, 50) + '...'
    : notes;

  // Format timestamp
  const timeAgo = formatRelativeTime(node.timestamp, i18n.language);

  return (
    <div
      className={`
        relative p-4 rounded-lg shadow-md cursor-pointer transition-all
        ${isLatest
          ? 'border-2 border-primary dark:border-neon-cyan bg-primary-light/10 dark:bg-neon-cyan/10 ring-2 ring-primary/20 dark:ring-neon-cyan/20'
          : 'border border-gray-300 dark:border-white/15 bg-white dark:bg-dark-surface hover:shadow-lg'
        }
        w-full
      `}
      onClick={onClick}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onClick?.();
        }
      }}
      aria-label={`Script ${node.scriptId}${node.notes ? ': ' + node.notes : ''}`}
    >
      {/* Script ID */}
      <div className="font-bold text-lg mb-2 text-primary dark:text-neon-cyan">
        {node.scriptId}
      </div>

      {/* Notes Text (if present) */}
      {node.notes && (
        <div className="text-sm text-gray-700 dark:text-gray-300 mb-2 italic">
          {truncatedNotes}
        </div>
      )}

      {/* Timestamp */}
      <div className="text-xs text-gray-500 dark:text-gray-400">
        {timeAgo}
      </div>

      {/* Latest Badge */}
      {isLatest && (
        <>
          <div className="absolute -top-2 -right-2 bg-primary dark:bg-neon-cyan dark:text-dark-bg text-white text-xs px-2 py-1 rounded-full">
            Latest
          </div>
          {/* Delete button — inside card, bottom-right */}
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation();
                onDelete();
              }}
              className={`absolute bottom-3 right-3 ${btnIconDelete}`}
              aria-label={`Delete script ${node.scriptId}`}
              title={`Delete script ${node.scriptId}`}
            >
              <TrashIcon />
            </button>
          )}
        </>
      )}
    </div>
  );
}
