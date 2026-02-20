import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { InventoryItem } from '@/types';
import ItemCard from './ItemCard';
import AddItemModal from './AddItemModal';
import EmptyState from '@/components/common/EmptyState';
import SectionHeader from '@/components/common/SectionHeader';
import ConfirmDialog from '@/components/common/ConfirmDialog';

const MAX_ITEMS = 3;

interface ItemInventoryProps {
  items: InventoryItem[];
  onAdd: (item: Omit<InventoryItem, 'id' | 'createdAt'>) => void;
  onUpdateQuantity: (id: string, quantity: number) => void;
  onDelete: (id: string) => void;
  onOpenAdd: () => void;
  isModalOpen: boolean;
  onCloseModal: () => void;
}

export default function ItemInventory({
  items,
  onAdd,
  onUpdateQuantity,
  onDelete,
  onOpenAdd: _onOpenAdd,
  isModalOpen,
  onCloseModal,
}: ItemInventoryProps) {
  const { t } = useTranslation();
  const [deleteConfirm, setDeleteConfirm] = useState<InventoryItem | null>(null);

  const atMax = items.length >= MAX_ITEMS;

  const handleSave = (item: Omit<InventoryItem, 'id' | 'createdAt'>) => {
    onAdd(item);
    onCloseModal();
  };

  return (
    <div className="space-y-4">
      {/* Header */}
      <SectionHeader title={t('inventory.items_title')} />

      {/* Empty state */}
      {items.length === 0 ? (
        <EmptyState icon="🎒" title={t('inventory.empty_state')} hint={t('inventory.empty_state_hint')} />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
            {items.map((item) => (
              <ItemCard
                key={item.id}
                item={item}
                onUpdateQuantity={(qty) => onUpdateQuantity(item.id, qty)}
                onDelete={() => setDeleteConfirm(item)}
              />
            ))}
          </div>

          {/* Max warning */}
          {atMax && (
            <p className="text-sm text-amber-600 text-center font-medium">
              {t('inventory.max_items_warning')}
            </p>
          )}
        </>
      )}

      {/* Add modal */}
      <AddItemModal
        isOpen={isModalOpen}
        onSave={handleSave}
        onClose={onCloseModal}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        isOpen={deleteConfirm !== null}
        title={t('common.delete')}
        message={deleteConfirm ? t('inventory.delete_item_confirm', { name: deleteConfirm.name }) : ''}
        onConfirm={() => { if (deleteConfirm) { onDelete(deleteConfirm.id); } setDeleteConfirm(null); }}
        onCancel={() => setDeleteConfirm(null)}
        confirmText={t('common.delete')}
        confirmVariant="danger"
      />
    </div>
  );
}
