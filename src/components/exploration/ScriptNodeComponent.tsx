import { ScriptNode } from '@/types';
import { formatRelativeTime } from '@/utils/formatters';
import { useTranslation } from 'react-i18next';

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
          ? 'border-2 border-primary bg-primary-light/10 ring-2 ring-primary/20' 
          : 'border border-gray-300 bg-white hover:shadow-lg'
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
      <div className="font-bold text-lg mb-2 text-primary">
        {node.scriptId}
      </div>

      {/* Notes Text (if present) */}
      {node.notes && (
        <div className="text-sm text-gray-700 mb-2 italic">
          {truncatedNotes}
        </div>
      )}

      {/* Timestamp */}
      <div className="text-xs text-gray-500">
        {timeAgo}
      </div>

      {/* Latest Badge */}
      {isLatest && (
        <>
          <div className="absolute -top-2 -right-2 bg-primary text-white text-xs px-2 py-1 rounded-full">
            Latest
          </div>
          {/* Delete button (bottom-right corner) */}
          {onDelete && (
            <button
              onClick={(e) => {
                e.stopPropagation(); // Prevent triggering onClick of parent
                onDelete();
              }}
              className="absolute -bottom-2 -right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 transition-all shadow-md"
              aria-label={`Delete script ${node.scriptId}`}
              title={`Delete script ${node.scriptId}`}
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
          )}
        </>
      )}
    </div>
  );
}

