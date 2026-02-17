import { useGameStore } from '@/stores';
import ExplorationTree from '@/components/exploration/ExplorationTree';

export default function ExplorationTab() {
  const explorationTree = useGameStore((state) => state.exploration.tree);

  const handleNodeClick = (nodeId: string) => {
    console.log('Node clicked:', nodeId);
    // Future: Add functionality to view/edit node details
  };

  return (
    <div className="h-full flex flex-col">
      <ExplorationTree
        nodes={explorationTree}
        onNodeClick={handleNodeClick}
      />
    </div>
  );
}

