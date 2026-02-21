import { useEffect, useRef } from 'react';
import { ScriptNode } from '@/types';
import { useTranslation } from 'react-i18next';
import ScriptNodeComponent from './ScriptNodeComponent';
import EmptyState from '@/components/common/EmptyState';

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
      <EmptyState
        icon="🗺️"
        title={t('exploration.empty_state')}
        hint={t('exploration.empty_state_hint')}
      />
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
                  <div className="w-0.5 h-8 bg-gray-300 dark:bg-white/20" />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

