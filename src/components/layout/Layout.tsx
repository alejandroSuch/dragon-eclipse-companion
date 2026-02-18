import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { TabId } from '@/types/navigation';
import { useGameStore } from '@/stores';
import Header from './Header';
import TabNavigation from './TabNavigation';
import TabContent from './TabContent';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import Toast, { ToastType } from '@/components/common/Toast';
import MystlingSelectionModal from '@/components/mystlings/MystlingSelectionModal';

interface LayoutProps {
  children?: React.ReactNode;
}

type DialogType = 'new_game' | 'new_scenario' | null;

interface ToastState {
  message: string;
  type: ToastType;
}

export default function Layout({ children }: LayoutProps) {
  const { t } = useTranslation();
  const [activeTab, setActiveTab] = useState<TabId>('exploration');
  const [dialogType, setDialogType] = useState<DialogType>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [showMystlingSelection, setShowMystlingSelection] = useState(false);

  // Get store data and actions
  const mystlings = useGameStore((state) => state.mystlings.roster);
  const resetGame = useGameStore((state) => state.resetGame);
  const startNewScenario = useGameStore((state) => state.startNewScenario);
  const updateMystling = useGameStore((state) => state.updateMystling);

  const handleNewGame = () => {
    setDialogType('new_game');
  };

  const handleNewScenario = () => {
    setDialogType('new_scenario');
  };

  const handleConfirmDialog = () => {
    if (dialogType === 'new_game') {
      resetGame();
      setActiveTab('exploration');
      window.location.hash = 'exploration';
      setToast({
        message: t('actions.new_game_success'),
        type: 'success',
      });
      setDialogType(null);
    } else if (dialogType === 'new_scenario') {
      // Close dialog and open mystling selection
      setDialogType(null);
      setShowMystlingSelection(true);
    }
  };

  const handleMystlingSelectionConfirm = (selectedIds: string[]) => {
    // First, deactivate all mystlings
    mystlings.forEach((m) => {
      if (m.isActive) {
        updateMystling(m.id, { isActive: false });
      }
    });

    // Then activate the selected ones
    selectedIds.forEach((id) => {
      updateMystling(id, { isActive: true });
    });

    // Start new scenario
    startNewScenario();

    // Close modal and show success toast
    setShowMystlingSelection(false);
    setToast({
      message: t('actions.new_scenario_success'),
      type: 'success',
    });
  };

  const handleMystlingSelectionCancel = () => {
    setShowMystlingSelection(false);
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

      <MystlingSelectionModal
        isOpen={showMystlingSelection}
        mystlings={mystlings}
        onConfirm={handleMystlingSelectionConfirm}
        onCancel={handleMystlingSelectionCancel}
      />

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast(null)}
        />
      )}
    </div>
  );
}


