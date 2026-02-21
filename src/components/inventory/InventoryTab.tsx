import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion, useReducedMotion } from 'framer-motion';
import { useGameStore } from '@/stores/gameStore';
import { containerVariants, itemVariants } from '@/utils/animations';
import ItemInventory from './ItemInventory';
import EquipmentInventory from './EquipmentInventory';

export default function InventoryTab() {
  const { t } = useTranslation();
  const shouldReduceMotion = useReducedMotion();
  const items = useGameStore((state) => state.inventory.items);
  const addItem = useGameStore((state) => state.addItem);
  const updateItemQuantity = useGameStore((state) => state.updateItemQuantity);
  const deleteItem = useGameStore((state) => state.deleteItem);

  const equipment = useGameStore((state) => state.inventory.equipment);
  const addEquipment = useGameStore((state) => state.addEquipment);
  const deleteEquipment = useGameStore((state) => state.deleteEquipment);

  const [isSpeedDialOpen, setIsSpeedDialOpen] = useState(false);
  const [isItemModalOpen, setIsItemModalOpen] = useState(false);
  const [isEquipmentModalOpen, setIsEquipmentModalOpen] = useState(false);

  const atItemMax = items.length >= 3;
  const atEquipmentMax = equipment.length >= 2;
  const allAtMax = atItemMax && atEquipmentMax;

  const handleOpenItem = () => {
    setIsItemModalOpen(true);
    setIsSpeedDialOpen(false);
  };

  const handleOpenEquipment = () => {
    setIsEquipmentModalOpen(true);
    setIsSpeedDialOpen(false);
  };

  const mv = shouldReduceMotion ? undefined : itemVariants;
  const cv = shouldReduceMotion ? undefined : containerVariants;

  return (
    <div className="relative">
      {/* Speed Dial backdrop */}
      {isSpeedDialOpen && (
        <div
          className="fixed inset-0 z-[9]"
          onClick={() => setIsSpeedDialOpen(false)}
          aria-hidden="true"
        />
      )}

      {/* Speed Dial FAB */}
      <div className="fixed bottom-6 right-6 z-10 flex flex-col items-end gap-3">
        {/* Sub-action: Equipment */}
        {isSpeedDialOpen && (
          <div className="flex items-center gap-3">
            <span className="bg-gray-800 text-white text-sm px-3 py-1.5 rounded-lg whitespace-nowrap shadow-md">
              {atEquipmentMax
                ? t('inventory.max_equipment_tooltip')
                : t('inventory.add_equipment')}
            </span>
            <button
              onClick={() => !atEquipmentMax && handleOpenEquipment()}
              disabled={atEquipmentMax}
              className="w-12 h-12 bg-amber-500 text-white rounded-full shadow-lg hover:bg-amber-600 transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed text-xl"
              aria-label={t('inventory.add_equipment')}
            >
              ⚔️
            </button>
          </div>
        )}

        {/* Sub-action: Item */}
        {isSpeedDialOpen && (
          <div className="flex items-center gap-3">
            <span className="bg-gray-800 text-white text-sm px-3 py-1.5 rounded-lg whitespace-nowrap shadow-md">
              {atItemMax
                ? t('inventory.max_items_tooltip')
                : t('inventory.add_item')}
            </span>
            <button
              onClick={() => !atItemMax && handleOpenItem()}
              disabled={atItemMax}
              className="w-12 h-12 bg-primary text-white rounded-full shadow-lg hover:bg-primary-hover transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed text-xl"
              aria-label={t('inventory.add_item')}
            >
              🎒
            </button>
          </div>
        )}

        {/* Main FAB */}
        <button
          onClick={() => setIsSpeedDialOpen((prev) => !prev)}
          disabled={allAtMax}
          className="w-14 h-14 bg-primary text-white rounded-full shadow-lg hover:shadow-xl hover:bg-primary-hover transition-all flex items-center justify-center disabled:opacity-50 disabled:cursor-not-allowed"
          aria-label={t('inventory.add_item')}
          aria-expanded={isSpeedDialOpen}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className={`h-6 w-6 transition-transform duration-300 ${isSpeedDialOpen ? 'rotate-45' : ''}`}
            fill="none"
            viewBox="0 0 24 24"
            stroke="currentColor"
            strokeWidth={2}
          >
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
          </svg>
        </button>
      </div>

      {/* Content */}
      <motion.div
        variants={cv}
        initial="hidden"
        animate="visible"
        className="p-4 md:p-6 max-w-5xl mx-auto space-y-6 pb-24"
      >
          <motion.h2 variants={mv} className="text-2xl font-bold">
            {t('navigation.inventory')}
          </motion.h2>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              variants={mv}
              className="border-2 border-gray-300 dark:border-white/15 rounded-xl p-5 bg-white dark:bg-dark-surface/50 transition-colors"
            >
              <ItemInventory
                items={items}
                onAdd={addItem}
                onUpdateQuantity={updateItemQuantity}
                onDelete={deleteItem}
                onOpenAdd={handleOpenItem}
                isModalOpen={isItemModalOpen}
                onCloseModal={() => setIsItemModalOpen(false)}
              />
            </motion.div>

            <motion.div
              variants={mv}
              className="border-2 border-gray-300 dark:border-white/15 rounded-xl p-5 bg-white dark:bg-dark-surface/50 transition-colors"
            >
              <EquipmentInventory
                equipment={equipment}
                onAdd={addEquipment}
                onDelete={deleteEquipment}
                isModalOpen={isEquipmentModalOpen}
                onCloseModal={() => setIsEquipmentModalOpen(false)}
              />
            </motion.div>
          </div>
        </motion.div>
    </div>
  );
}
