import { useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { TabId } from '@/types/navigation';
import { useGameStore } from '@/stores';
import type { GameState } from '@/types';
import Header from './Header';
import TabNavigation from './TabNavigation';
import TabContent from './TabContent';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import Toast, { ToastType } from '@/components/common/Toast';
import MystlingSelectionModal from '@/components/mystlings/MystlingSelectionModal';
import { exportGameData, parseImportFile } from '@/utils/dataTransfer';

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
  const [activeTab, setActiveTab] = useState<TabId>('dashboard');
  const [dialogType, setDialogType] = useState<DialogType>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [showMystlingSelection, setShowMystlingSelection] = useState(false);

  // Import state
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [pendingImport, setPendingImport] = useState<GameState | null>(null);

  // Get store data and actions
  const mystlings = useGameStore((state) => state.mystlings.roster);
  const resetGame = useGameStore((state) => state.resetGame);
  const startNewScenario = useGameStore((state) => state.startNewScenario);
  const updateMystling = useGameStore((state) => state.updateMystling);
  const importGameData = useGameStore((state) => state.importGameData);

  const handleNewGame = () => {
    setDialogType('new_game');
  };

  const handleNewScenario = () => {
    setDialogType('new_scenario');
  };

  const handleExport = () => {
    const state = useGameStore.getState();
    exportGameData(state as GameState);
    setToast({ message: t('actions.export_success'), type: 'success' });
  };

  const handleImportClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    // Reset input so the same file can be re-selected if needed
    e.target.value = '';

    try {
      const gameState = await parseImportFile(file);
      setPendingImport(gameState);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'read_error';
      const key = ['invalid_json', 'invalid_app', 'invalid_version', 'invalid_state'].includes(msg)
        ? `actions.import_error_${msg}`
        : 'actions.import_error_read_error';
      setToast({ message: t(key), type: 'error' });
    }
  };

  const handleImportConfirm = () => {
    if (pendingImport) {
      importGameData(pendingImport);
      setPendingImport(null);
      setToast({ message: t('actions.import_success'), type: 'success' });
    }
  };

  const handleConfirmDialog = () => {
    if (dialogType === 'new_game') {
      resetGame();
      setActiveTab('dashboard');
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
    if (hash && ['dashboard', 'exploration', 'mystlings', 'battle', 'resources', 'history', 'inventory'].includes(hash)) {
      setActiveTab(hash);
    }
  });

  return (
    <div className="flex flex-col h-dvh bg-gray-50 dark:bg-dark-bg text-gray-900 dark:text-gray-100 transition-colors duration-200">
      {/* Hidden file input for import */}
      <input
        ref={fileInputRef}
        type="file"
        accept=".json"
        className="hidden"
        onChange={handleFileSelected}
        aria-hidden="true"
      />

      <Header
        onNewGame={handleNewGame}
        onNewScenario={handleNewScenario}
        onExport={handleExport}
        onImport={handleImportClick}
      />
      <TabNavigation
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onNewGame={handleNewGame}
        onNewScenario={handleNewScenario}
        onExport={handleExport}
        onImport={handleImportClick}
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

      {/* Import confirmation */}
      <ConfirmDialog
        isOpen={pendingImport !== null}
        title={t('actions.import')}
        message={t('actions.import_confirm')}
        onConfirm={handleImportConfirm}
        onCancel={() => setPendingImport(null)}
        confirmText={t('actions.import')}
        confirmVariant="danger"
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
