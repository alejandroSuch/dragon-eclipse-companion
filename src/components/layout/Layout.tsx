import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TabId } from '@/types/navigation';
import Header from './Header';
import TabNavigation from './TabNavigation';
import TabContent from './TabContent';
import ConfirmDialog from '@/components/common/ConfirmDialog';

interface LayoutProps {
  children?: React.ReactNode;
}

type DialogType = 'new_game' | 'new_scenario' | null;

export default function Layout({ children }: LayoutProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>('exploration');
  const [dialogType, setDialogType] = useState<DialogType>(null);

  const handleNewGame = () => {
    setDialogType('new_game');
  };

  const handleNewScenario = () => {
    setDialogType('new_scenario');
  };

  const handleConfirmDialog = () => {
    if (dialogType === 'new_game') {
      // TODO: Implement new game logic in future US
      console.log('New game started');
    } else if (dialogType === 'new_scenario') {
      // TODO: Implement new scenario logic in future US
      console.log('New scenario started');
    }
    setDialogType(null);
  };

  const handleTabChange = (tab: TabId) => {
    setActiveTab(tab);
    // Update URL hash for browser history
    window.location.hash = tab;
  };

  // Load initial tab from URL hash
  useState(() => {
    const hash = window.location.hash.slice(1) as TabId;
    if (hash && ['exploration', 'mystlings', 'battle', 'resources', 'history', 'inventory'].includes(hash)) {
      setActiveTab(hash);
    }
  });

  return (
    <div className="flex flex-col h-screen">
      <Header onNewGame={handleNewGame} onNewScenario={handleNewScenario} />
      <TabNavigation
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onNewGame={handleNewGame}
        onNewScenario={handleNewScenario}
      />
      <TabContent activeTab={activeTab} />
      {children}

      <ConfirmDialog
        isOpen={dialogType === 'new_game'}
        title={t('actions.new_game')}
        message={t('actions.new_game_confirm')}
        onConfirm={handleConfirmDialog}
        onCancel={() => setDialogType(null)}
      />

      <ConfirmDialog
        isOpen={dialogType === 'new_scenario'}
        title={t('actions.new_scenario')}
        message={t('actions.new_scenario_confirm')}
        onConfirm={handleConfirmDialog}
        onCancel={() => setDialogType(null)}
      />
    </div>
  );
}


