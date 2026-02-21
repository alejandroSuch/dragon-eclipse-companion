import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { InventoryEquipment } from '@/types';
import EquipmentCard from './EquipmentCard';
import AddEquipmentModal from './AddEquipmentModal';
import { SYMBOL_CONFIG } from './SymbolIcon';
import EmptyState from '@/components/common/EmptyState';
import SectionHeader from '@/components/common/SectionHeader';
import ConfirmDialog from '@/components/common/ConfirmDialog';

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
      <SectionHeader title={t('inventory.equipment_title')} />

      {/* Empty state */}
      {equipment.length === 0 ? (
        <EmptyState icon="⚔️" title={t('inventory.equipment_empty_state')} hint={t('inventory.equipment_empty_state_hint')} />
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
      <div className="border-t dark:border-white/10 pt-4 space-y-1">
        <p className="text-xs font-semibold text-gray-500 dark:text-gray-500 uppercase tracking-wide mb-2">
          {t('inventory.symbol_legend_title')}
        </p>
        {(Object.entries(SYMBOL_CONFIG) as [keyof typeof SYMBOL_CONFIG, { emoji: string; label: string }][]).map(
          ([key, { emoji }]) => (
            <p key={key} className="text-xs text-gray-500 dark:text-gray-500 flex items-center gap-2">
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
      <ConfirmDialog
        isOpen={deleteConfirm !== null}
        title={t('common.delete')}
        message={deleteConfirm ? t('inventory.delete_equipment_confirm', { name: deleteConfirm.name }) : ''}
        onConfirm={() => { if (deleteConfirm) { onDelete(deleteConfirm.id); } setDeleteConfirm(null); }}
        onCancel={() => setDeleteConfirm(null)}
        confirmText={t('common.delete')}
        confirmVariant="danger"
      />
    </div>
  );
}
