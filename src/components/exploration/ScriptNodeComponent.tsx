import { ScriptNode } from '@/types';
import { formatRelativeTime } from '@/utils/formatters';
import { useTranslation } from 'react-i18next';

interface ScriptNodeProps {
  node: ScriptNode;
  isLatest: boolean;
  onClick?: () => void;
}

export default function ScriptNodeComponent({ node, isLatest, onClick }: ScriptNodeProps) {
  const { i18n } = useTranslation();

  // Truncate decision text to 50 chars
  const truncatedDecision = node.decision.length > 50
    ? node.decision.substring(0, 50) + '...'
    : node.decision;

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
        min-w-[200px] max-w-[250px]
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
      aria-label={`Script ${node.scriptId}: ${node.decision}`}
    >
      {/* Script ID */}
      <div className="font-bold text-sm mb-2 text-primary">
        {node.scriptId}
      </div>

      {/* Decision Text */}
      <div className="text-xs text-gray-700 mb-2">
        {truncatedDecision}
      </div>

      {/* Timestamp */}
      <div className="text-xs text-gray-500">
        {timeAgo}
      </div>

      {/* Latest Badge */}
      {isLatest && (
        <div className="absolute -top-2 -right-2 bg-primary text-white text-xs px-2 py-1 rounded-full">
          Latest
        </div>
      )}
    </div>
  );
}

