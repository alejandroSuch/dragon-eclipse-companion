import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { InventoryEquipment } from '@/types';
import EquipmentCard from './EquipmentCard';
import AddEquipmentModal from './AddEquipmentModal';
import { SYMBOL_CONFIG } from './SymbolIcon';

const MAX_EQUIPMENT = 2;

interface EquipmentInventoryProps {
  equipment: InventoryEquipment[];
  onAdd: (equipment: Omit<InventoryEquipment, 'id' | 'createdAt'>) => void;
  onDelete: (id: string) => void;
  isModalOpen: boolean;
  onCloseModal: () => void;
}

export default function EquipmentInventory({
  equipment,
  onAdd,
  onDelete,
  isModalOpen,
  onCloseModal,
}: EquipmentInventoryProps) {
  const { t } = useTranslation();
  const [deleteConfirm, setDeleteConfirm] = useState<InventoryEquipment | null>(null);

  const atMax = equipment.length >= MAX_EQUIPMENT;

  const handleSave = (item: Omit<InventoryEquipment, 'id' | 'createdAt'>) => {
    onAdd(item);
    onCloseModal();
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-700 text-base">
          {t('inventory.equipment_title')}
        </h3>
      </div>

      {/* Empty state */}
      {equipment.length === 0 ? (
        <div className="flex items-center justify-center min-h-[200px] text-center p-8">
          <div className="max-w-sm">
            <div className="text-6xl mb-4">⚔️</div>
            <p className="text-lg text-gray-600 mb-2">{t('inventory.equipment_empty_state')}</p>
            <p className="text-sm text-gray-400">{t('inventory.equipment_empty_state_hint')}</p>
          </div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {equipment.map((item) => (
              <EquipmentCard
                key={item.id}
                equipment={item}
                onDelete={() => setDeleteConfirm(item)}
              />
            ))}
          </div>

          {/* Max warning */}
          {atMax && (
            <p className="text-sm text-amber-600 text-center font-medium">
              {t('inventory.max_equipment_warning')}
            </p>
          )}
        </>
      )}

      {/* Symbol legend */}
      <div className="border-t pt-4 space-y-1">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">
          {t('inventory.symbol_legend_title')}
        </p>
        {(Object.entries(SYMBOL_CONFIG) as [keyof typeof SYMBOL_CONFIG, { emoji: string; label: string }][]).map(
          ([key, { emoji }]) => (
            <p key={key} className="text-xs text-gray-500 flex items-center gap-2">
              <span>{emoji}</span>
              <span>
                <span className="font-medium">{t(`inventory.symbol_${key}`)}</span>
                {' — '}
                {t(`inventory.symbol_${key}_desc`)}
              </span>
            </p>
          )
        )}
      </div>

      {/* Add modal */}
      <AddEquipmentModal
        isOpen={isModalOpen}
        onSave={handleSave}
        onClose={onCloseModal}
      />

      {/* Delete confirmation */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm mx-4 p-6 space-y-4">
            <p className="text-center text-gray-800">
              {t('inventory.delete_equipment_confirm', { name: deleteConfirm.name })}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors min-h-[44px]"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={() => { onDelete(deleteConfirm.id); setDeleteConfirm(null); }}
                className="flex-1 px-4 py-2 bg-red-600 text-white rounded-lg font-medium hover:bg-red-700 transition-colors min-h-[44px]"
              >
                {t('common.delete')}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
