import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { InventoryEquipment, EquipmentSymbol } from '@/types';
import { SYMBOL_CONFIG } from './SymbolIcon';

interface AddEquipmentModalProps {
  isOpen: boolean;
  onSave: (equipment: Omit<InventoryEquipment, 'id' | 'createdAt'>) => void;
  onClose: () => void;
}

const ALL_SYMBOLS: EquipmentSymbol[] = ['light', 'food', 'gear', 'tools'];

export default function AddEquipmentModal({ isOpen, onSave, onClose }: AddEquipmentModalProps) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [selectedSymbols, setSelectedSymbols] = useState<EquipmentSymbol[]>([]);
  const [nameError, setNameError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName('');
      setDescription('');
      setSelectedSymbols([]);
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
    onSave({
      name: trimmedName,
      description: description.trim(),
      symbols: selectedSymbols,
    });
  };

  const toggleSymbol = (symbol: EquipmentSymbol) => {
    setSelectedSymbols((prev) =>
      prev.includes(symbol) ? prev.filter((s) => s !== symbol) : [...prev, symbol]
    );
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="add-equipment-title"
      onKeyDown={(e) => e.key === 'Escape' && onClose()}
    >
      <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm mx-4 p-6 space-y-4">
        <h2 id="add-equipment-title" className="text-lg font-bold">
          {t('inventory.add_equipment')}
        </h2>

        {/* Name */}
        <div>
          <label htmlFor="equipment-name" className="block text-sm font-medium text-gray-700 mb-1">
            {t('inventory.equipment_name')} *
          </label>
          <input
            id="equipment-name"
            type="text"
            value={name}
            onChange={(e) => { setName(e.target.value.slice(0, 50)); setNameError(''); }}
            maxLength={50}
            autoFocus
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary ${
              nameError ? 'border-red-500' : 'border-gray-300'
            }`}
          />
          <div className="flex justify-between mt-1">
            {nameError ? (
              <span className="text-xs text-red-600">{nameError}</span>
            ) : (
              <span />
            )}
            <span className="text-xs text-gray-400">{name.length}/50</span>
          </div>
        </div>

        {/* Description */}
        <div>
          <label htmlFor="equipment-description" className="block text-sm font-medium text-gray-700 mb-1">
            {t('inventory.equipment_description')}
          </label>
          <textarea
            id="equipment-description"
            value={description}
            onChange={(e) => setDescription(e.target.value.slice(0, 200))}
            maxLength={200}
            rows={3}
            className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
          />
          <div className="flex justify-end mt-1">
            <span className="text-xs text-gray-400">{description.length}/200</span>
          </div>
        </div>

        {/* Symbols */}
        <div>
          <p className="block text-sm font-medium text-gray-700 mb-2">
            {t('inventory.equipment_symbols')}
          </p>
          <div className="space-y-2">
            {ALL_SYMBOLS.map((symbol) => {
              const { emoji } = SYMBOL_CONFIG[symbol];
              const label = t(`inventory.symbol_${symbol}`);
              const checked = selectedSymbols.includes(symbol);
              return (
                <label
                  key={symbol}
                  className="flex items-center gap-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleSymbol(symbol)}
                    className="w-4 h-4 text-primary rounded border-gray-300 focus:ring-primary"
                  />
                  <span className="text-xl" role="img" aria-label={label}>{emoji}</span>
                  <span className="text-sm text-gray-700">{label}</span>
                </label>
              );
            })}
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-1">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors min-h-[44px]"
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
