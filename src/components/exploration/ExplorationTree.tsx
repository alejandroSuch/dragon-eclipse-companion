import { useEffect, useRef } from 'react';
import { ScriptNode } from '@/types';
import { useTranslation } from 'react-i18next';
import ScriptNodeComponent from './ScriptNodeComponent';

interface ExplorationTreeProps {
  nodes: ScriptNode[];
  onNodeClick?: (nodeId: string) => void;
}

export default function ExplorationTree({ nodes, onNodeClick }: ExplorationTreeProps) {
  const { t } = useTranslation();
  const latestNodeRef = useRef<HTMLDivElement>(null);

  // Find leaf nodes (nodes with no children)
  const leafNodes = nodes.filter(node => node.children.length === 0);

  // Find latest node (most recent timestamp among leaf nodes)
  const latestNode = leafNodes.length > 0
    ? leafNodes.reduce((latest, current) =>
        current.timestamp > latest.timestamp ? current : latest
      )
    : null;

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

  // Build tree structure - organize nodes by hierarchy
  const rootNodes = nodes.filter(node => node.parentId === null);

  // Recursive function to render a node and its children
  const renderNode = (node: ScriptNode, level: number = 0): JSX.Element => {
    const isLatest = latestNode?.id === node.id;
    const children = nodes.filter(n => n.parentId === node.id);

    return (
      <div key={node.id} className="flex flex-col items-start">
        {/* Node container with reference for latest */}
        <div
          ref={isLatest ? latestNodeRef : null}
          className="mb-4"
        >
          <ScriptNodeComponent
            node={node}
            isLatest={isLatest}
            onClick={() => onNodeClick?.(node.id)}
          />
        </div>

        {/* Children */}
        {children.length > 0 && (
          <div className="relative ml-8 pl-4 border-l-2 border-gray-300">
            {/* Connecting line indicator */}
            <div className="absolute -left-[2px] top-0 w-4 h-6 border-b-2 border-gray-300" />

            <div className="space-y-4">
              {children.map(child => renderNode(child, level + 1))}
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full h-full overflow-auto p-6 scroll-smooth">
      <div className="min-w-max">
        {/* Desktop: Horizontal layout */}
        <div className="hidden md:flex md:flex-row md:gap-8 md:items-start">
          {rootNodes.map(node => (
            <div key={node.id} className="flex flex-row gap-8 items-start">
              {renderNode(node)}
            </div>
          ))}
        </div>

        {/* Mobile/Tablet: Vertical layout */}
        <div className="md:hidden flex flex-col gap-4">
          {rootNodes.map(node => renderNode(node))}
        </div>
      </div>
    </div>
  );
}

