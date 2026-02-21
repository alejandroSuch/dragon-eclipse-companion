import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { InventoryItem } from '@/types';

interface AddItemModalProps {
  isOpen: boolean;
  onSave: (item: Omit<InventoryItem, 'id' | 'createdAt'>) => void;
  onClose: () => void;
}

export default function AddItemModal({ isOpen, onSave, onClose }: AddItemModalProps) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [quantity, setQuantity] = useState('1');
  const [nameError, setNameError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName('');
      setDescription('');
      setQuantity('1');
      setNameError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError(t('validation.required'));
      return;
    }
    const parsedQty = parseInt(quantity, 10);
    onSave({
      name: trimmedName,
      description: description.trim(),
      quantity: isNaN(parsedQty) || parsedQty < 1 ? 1 : parsedQty,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-item-title"
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <div className="bg-white dark:bg-dark-surface border dark:border-white/10 rounded-xl shadow-2xl w-full max-w-sm mx-4 p-6 space-y-4">
        <h2 id="add-item-title" className="text-lg font-bold text-gray-900 dark:text-gray-100">
          {t('inventory.add_item')}
        </h2>

        {/* Name */}
        <div>
          <label htmlFor="item-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('inventory.item_name')} *
          </label>
          <input
            id="item-name"
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value.slice(0, 50)); setNameError(''); }}
            placeholder={t('inventory.item_name_placeholder')}
            maxLength={50}
            autoFocus
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-neon-cyan bg-white dark:bg-dark-bg text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600 ${
              nameError ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-white/20'
            }`}
          />
          <div className="flex justify-between mt-1">
            {nameError ? (
              <span className="text-xs text-red-600 dark:text-red-400">{nameError}</span>
            ) : (
              <span />
            )}
            <span className="text-xs text-gray-400 dark:text-gray-500">{name.length}/50</span>
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="item-description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('inventory.item_description')}
          </label>
          <textarea
            id="item-description"
            value={description}
            onChange={(e) => setDescription(e.target.value.slice(0, 200))}
            placeholder={t('inventory.item_description_placeholder')}
            maxLength={200}
            rows={3}
            className="w-full border border-gray-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-neon-cyan resize-none bg-white dark:bg-dark-bg text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600"
          />
          <div className="flex justify-end mt-1">
            <span className="text-xs text-gray-400 dark:text-gray-500">{description.length}/200</span>
          </div>
        </div>

        {/* Quantity */}
        <div>
          <label htmlFor="item-quantity" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('inventory.item_quantity')}
          </label>
          <input
            id="item-quantity"
            type="number"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            min={1}
            className="w-full border border-gray-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-neon-cyan bg-white dark:bg-dark-bg text-gray-900 dark:text-gray-100"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-1">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-white/20 rounded-lg font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors min-h-[44px]"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors min-h-[44px]"
          >
            {t('common.save')}
          </button>
        </div>
      </div>
    </div>
  );
}
