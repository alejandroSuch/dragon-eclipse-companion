import { useEffect, useRef } from 'react';
import { ScriptNode } from '@/types';
import { useTranslation } from 'react-i18next';
import ScriptNodeComponent from './ScriptNodeComponent';

interface ExplorationTreeProps {
  nodes: ScriptNode[];
  onNodeClick?: (nodeId: string) => void;
  onDeleteLatest?: () => void;
}

export default function ExplorationTree({ nodes, onNodeClick, onDeleteLatest }: ExplorationTreeProps) {
  const { t } = useTranslation();
  const latestNodeRef = useRef<HTMLDivElement>(null);

  // Sort nodes by timestamp descending (newest first)
  const sortedNodes = [...nodes].sort((a, b) => b.timestamp - a.timestamp);

  // Find latest node (first in sorted list)
  const latestNode = sortedNodes.length > 0 ? sortedNodes[0] : null;

  // Auto-scroll to latest node on load
  useEffect(() => {
    if (latestNodeRef.current && typeof latestNodeRef.current.scrollIntoView === 'function') {
      latestNodeRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'center',
        inline: 'center',
      });
    }
  }, [latestNode?.id]);

  // Empty state
  if (nodes.length === 0) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px] text-center p-8">
        <div className="max-w-md">
          <div className="text-6xl mb-4">🗺️</div>
          <p className="text-lg text-gray-600 mb-2">
            {t('exploration.empty_state')}
          </p>
          <p className="text-sm text-gray-500">
            {t('exploration.empty_state_hint')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full h-full overflow-auto p-6 scroll-smooth">
      {/* Vertical linear list - sorted by date descending */}
      <div className="flex flex-col items-center max-w-md mx-auto">
        {sortedNodes.map((node, index) => {
          const isLatest = latestNode?.id === node.id;
          const isLast = index === sortedNodes.length - 1;

          return (
            <div key={node.id} className="flex flex-col items-center w-full">
              {/* Node container */}
              <div
                ref={isLatest ? latestNodeRef : null}
                className="w-full"
              >
                <ScriptNodeComponent
                  node={node}
                  isLatest={isLatest}
                  onClick={() => onNodeClick?.(node.id)}
                  onDelete={isLatest ? onDeleteLatest : undefined}
                />
              </div>

              {/* Connector line (except for last node) */}
              {!isLast && (
                <div className="flex justify-center w-full my-2">
                  <div className="w-0.5 h-8 bg-gray-300" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

