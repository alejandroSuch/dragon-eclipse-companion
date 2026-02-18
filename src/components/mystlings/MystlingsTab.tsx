import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameStore } from '@/stores';
import type { Mystling } from '@/types';
import MystlingRoster from './MystlingRoster';
import MystlingFormModal from './MystlingFormModal';
import ConfirmDialog from '@/components/common/ConfirmDialog';
import Toast, { ToastType } from '@/components/common/Toast';

interface ToastState {
  message: string;
  type: ToastType;
}

export default function MystlingsTab() {
  const { t } = useTranslation();
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMystling, setEditingMystling] = useState<Mystling | undefined>(undefined);
  const [confirmDialog, setConfirmDialog] = useState<{ id: string; name: string } | null>(null);
  const [toast, setToast] = useState<ToastState | null>(null);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const [isTooltipExiting, setIsTooltipExiting] = useState(false);

  // Store
  const mystlings = useGameStore((state) => state.mystlings.roster);
  const battle = useGameStore((state) => state.battle);
  const addMystling = useGameStore((state) => state.addMystling);
  const updateMystling = useGameStore((state) => state.updateMystling);
  const deleteMystling = useGameStore((state) => state.deleteMystling);
  const toggleMystlingActive = useGameStore((state) => state.toggleMystlingActive);
  const updateMystlingHealth = useGameStore((state) => state.updateMystlingHealth);
  const updateMystlingCrystals = useGameStore((state) => state.updateMystlingCrystals);

  const mystlingInBattleId = battle.isActive && battle.currentState
    ? battle.currentState.selectedMystlingId
    : null;

  const handleTooltipEnter = () => {
    setIsTooltipExiting(false);
    setIsTooltipVisible(true);
  };

  const handleTooltipLeave = () => {
    setIsTooltipExiting(true);
    setTimeout(() => {
      setIsTooltipVisible(false);
      setIsTooltipExiting(false);
    }, 300);
  };

  const handleAdd = () => {
    setEditingMystling(undefined);
    setIsModalOpen(true);
  };

  const handleEdit = (id: string) => {
    const mystling = mystlings.find((m) => m.id === id);
    if (mystling) {
      setEditingMystling(mystling);
      setIsModalOpen(true);
    }
  };

  const handleDelete = (id: string) => {
    const mystling = mystlings.find((m) => m.id === id);
    if (mystling) {
      setConfirmDialog({ id, name: mystling.name });
    }
  };

  const handleConfirmDelete = () => {
    if (confirmDialog) {
      try {
        deleteMystling(confirmDialog.id);
        setToast({
          message: t('mystlings.mystling_deleted'),
          type: 'success',
        });
      } catch (error) {
        setToast({
          message: t('mystlings.cannot_delete_active'),
          type: 'error',
        });
      }
      setConfirmDialog(null);
    }
  };

  const handleToggleActive = (id: string) => {
    try {
      toggleMystlingActive(id);
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : '';
      const messageKey = errorMessage.includes('same element')
        ? 'mystlings.same_element_error'
        : 'mystlings.max_active_error';

      setToast({
        message: t(messageKey),
        type: 'error',
      });
    }
  };

  const handleHealthChange = (id: string, health: number) => {
    updateMystlingHealth(id, health);
  };

  const handleCrystalsChange = (id: string, crystals: number) => {
    updateMystlingCrystals(id, crystals);
  };

  const handleSave = (data: Omit<Mystling, 'id'>) => {
    if (editingMystling) {
      updateMystling(editingMystling.id, data);
      setToast({
        message: t('mystlings.mystling_updated'),
        type: 'success',
      });
    } else {
      addMystling(data);
      setToast({
        message: t('mystlings.mystling_added'),
        type: 'success',
      });
    }
  };

  return (
    <div className="h-full flex flex-col relative">
      {/* Floating Action Button (FAB) */}
      <button
        onClick={handleAdd}
        onMouseEnter={handleTooltipEnter}
        onMouseLeave={handleTooltipLeave}
        className="fixed bottom-6 right-6 z-10 w-14 h-14 bg-primary text-white rounded-full shadow-lg hover:shadow-xl hover:bg-primary-hover transition-all flex items-center justify-center group"
        aria-label={t('mystlings.add_mystling')}
      >
        {/* Plus icon */}
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 group-hover:rotate-90 transition-transform duration-300"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            d="M12 4v16m8-8H4"
          />
        </svg>

        {/* Tooltip */}
        {isTooltipVisible && (
          <span
            style={{
              animation: isTooltipExiting ? 'tooltip-out 0.3s ease-in forwards' : 'tooltip-in 0.3s ease-out forwards'
            }}
            className="absolute right-full mr-3 px-3 py-2 bg-gray-800 text-white text-sm rounded whitespace-nowrap pointer-events-none"
          >
            {t('mystlings.add_mystling')}
          </span>
        )}
      </button>

      {/* Roster */}
      <div className="flex-1 overflow-y-auto">
        <MystlingRoster
          mystlings={mystlings}
          onAdd={handleAdd}
          onEdit={handleEdit}
          onDelete={handleDelete}
          onToggleActive={handleToggleActive}
          onHealthChange={handleHealthChange}
          onCrystalsChange={handleCrystalsChange}
          mystlingInBattleId={mystlingInBattleId}
        />
      </div>

      <MystlingFormModal
        isOpen={isModalOpen}
        mystling={editingMystling}
        onSave={handleSave}
        onClose={() => setIsModalOpen(false)}
      />

      {confirmDialog && (
        <ConfirmDialog
          isOpen={true}
          title={t('common.delete')}
          message={t('mystlings.delete_mystling_confirm', { name: confirmDialog.name })}
          onConfirm={handleConfirmDelete}
          onCancel={() => setConfirmDialog(null)}
          confirmText={t('common.delete')}
          confirmVariant="danger"
        />
      )}

      {/* Toast */}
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
