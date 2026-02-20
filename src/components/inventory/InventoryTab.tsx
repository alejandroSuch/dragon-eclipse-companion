import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useGameStore } from '@/stores/gameStore';
import ItemInventory from './ItemInventory';

export default function InventoryTab() {
  const { t } = useTranslation();
  const items = useGameStore((state) => state.inventory.items);
  const addItem = useGameStore((state) => state.addItem);
  const updateItemQuantity = useGameStore((state) => state.updateItemQuantity);
  const deleteItem = useGameStore((state) => state.deleteItem);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const [isTooltipExiting, setIsTooltipExiting] = useState(false);

  const atMax = items.length >= 3;

  const handleTooltipEnter = () => {
    setIsTooltipExiting(false);
    setIsTooltipVisible(true);
  };

  const handleTooltipLeave = () => {
    setIsTooltipExiting(true);
    setTimeout(() => setIsTooltipVisible(false), 300);
  };

  return (
    <div className="h-full flex flex-col relative">
      {/* FAB */}
      <button
        onClick={() => !atMax && setIsModalOpen(true)}
        onMouseEnter={handleTooltipEnter}
        onMouseLeave={handleTooltipLeave}
        disabled={atMax}
        className="fixed bottom-6 right-6 z-10 w-14 h-14 bg-primary text-white rounded-full shadow-lg hover:shadow-xl hover:bg-primary-hover transition-all flex items-center justify-center group disabled:opacity-50 disabled:cursor-not-allowed"
        aria-label={t('inventory.add_item')}
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6 group-hover:rotate-90 transition-transform duration-300"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          strokeWidth={2}
        >
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
        </svg>

        {isTooltipVisible && (
          <span
            style={{
              animation: isTooltipExiting
                ? 'tooltip-out 0.3s ease-in forwards'
                : 'tooltip-in 0.3s ease-out forwards',
            }}
            className="absolute right-full mr-3 px-3 py-2 bg-gray-800 text-white text-sm rounded whitespace-nowrap pointer-events-none"
          >
            {atMax ? t('inventory.max_items_tooltip') : t('inventory.add_item')}
          </span>
        )}
      </button>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-4 md:p-6 max-w-2xl mx-auto space-y-6">
          <h2 className="text-2xl font-bold">{t('navigation.inventory')}</h2>

          <ItemInventory
            items={items}
            onAdd={addItem}
            onUpdateQuantity={updateItemQuantity}
            onDelete={deleteItem}
            onOpenAdd={() => setIsModalOpen(true)}
            isModalOpen={isModalOpen}
            onCloseModal={() => setIsModalOpen(false)}
          />
        </div>
      </div>
    </div>
  );
}
