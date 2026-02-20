import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { InventoryItem } from '@/types';
import ItemCard from './ItemCard';
import AddItemModal from './AddItemModal';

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
      <div className="flex items-center justify-between">
        <h3 className="font-semibold text-gray-700 text-base">
          {t('inventory.items_title')}
        </h3>
      </div>

      {/* Empty state */}
      {items.length === 0 ? (
        <div className="flex items-center justify-center min-h-[300px] text-center p-8">
          <div className="max-w-sm">
            <div className="text-6xl mb-4">🎒</div>
            <p className="text-lg text-gray-600 mb-2">{t('inventory.empty_state')}</p>
            <p className="text-sm text-gray-400">{t('inventory.empty_state_hint')}</p>
          </div>
        </div>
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
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm mx-4 p-6 space-y-4">
            <p className="text-center text-gray-800">
              {t('inventory.delete_item_confirm', { name: deleteConfirm.name })}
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
