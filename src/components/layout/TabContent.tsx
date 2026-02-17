import { TabId } from '@/types/navigation';
import ExplorationTab from '@/components/exploration/ExplorationTab';
import MystlingsTab from '@/components/mystlings/MystlingsTab';
import BattleTab from '@/components/battle/BattleTab';
import ResourcesTab from '@/components/resources/ResourcesTab';
import HistoryTab from '@/components/history/HistoryTab';
import InventoryTab from '@/components/inventory/InventoryTab';

interface TabContentProps {
  activeTab: TabId;
}

export default function TabContent({ activeTab }: TabContentProps) {
  const renderContent = () => {
    switch (activeTab) {
      case 'exploration':
        return <ExplorationTab />;
      case 'mystlings':
        return <MystlingsTab />;
      case 'battle':
        return <BattleTab />;
      case 'resources':
        return <ResourcesTab />;
      case 'history':
        return <HistoryTab />;
      case 'inventory':
        return <InventoryTab />;
      default:
        return null;
    }
  };

  return (
    <div className="flex-1 overflow-auto p-4" role="tabpanel">
      {renderContent()}
    </div>
  );
}

