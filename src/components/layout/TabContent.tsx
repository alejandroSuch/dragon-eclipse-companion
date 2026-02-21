import { Suspense, lazy } from 'react';
import { AnimatePresence, motion, type Transition } from 'framer-motion';
import { TabId } from '@/types/navigation';
import ExplorationTab from '@/components/tabs/ExplorationTab';
import MystlingsTab from '@/components/mystlings/MystlingsTab';
import BattleTab from '@/components/battle/BattleTab';
import ResourcesTab from '@/components/resources/ResourcesTab';
import HistoryTab from '@/components/history/HistoryTab';
import InventoryTab from '@/components/inventory/InventoryTab';

const DashboardTab = lazy(() => import('@/components/dashboard/DashboardTab'));

interface TabContentProps {
  activeTab: TabId;
}

const pageVariants = {
  initial: { opacity: 0, y: 4 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -4 },
};

const pageTransition: Transition = { duration: 0.2 };

export default function TabContent({ activeTab }: TabContentProps) {
  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Suspense fallback={<div className="flex-1 flex items-center justify-center text-gray-400 dark:text-gray-600">Loading…</div>}>
            <DashboardTab />
          </Suspense>
        );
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
    <div className="flex-1 overflow-auto" role="tabpanel">
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          variants={pageVariants}
          initial="initial"
          animate="animate"
          exit="exit"
          transition={pageTransition}
          className="h-full"
        >
          {renderContent()}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
