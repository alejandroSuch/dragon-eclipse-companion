import { useState, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import type { Mystling, MystlingElement } from '@/types';
import ElementFilter from './ElementFilter';

interface MystlingSelectionModalProps {
  isOpen: boolean;
  mystlings: Mystling[];
  onConfirm: (selectedIds: string[]) => void;
  onCancel: () => void;
}

const ELEMENT_ICONS: Record<MystlingElement, string> = {
  fire: '🔥',
  water: '💧',
  earth: '🌍',
  air: '🌬️',
  dark: '🌑',
  light: '☀️',
};

export default function MystlingSelectionModal({
  isOpen,
  mystlings,
  onConfirm,
  onCancel,
}: MystlingSelectionModalProps) {
  const { t } = useTranslation();
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [filterElements, setFilterElements] = useState<MystlingElement[]>([]);

  // Filter mystlings by selected elements
  const filteredMystlings = useMemo(() => {
    if (filterElements.length === 0 || filterElements.length === 6) {
      return mystlings;
    }
    return mystlings.filter((m) => filterElements.includes(m.element));
  }, [mystlings, filterElements]);

  const selectedElements = filteredMystlings
    .filter((m) => selectedIds.includes(m.id))
    .map((m) => m.element);

  if (!isOpen) return null;

  const handleToggle = (mystling: Mystling) => {
    if (selectedIds.includes(mystling.id)) {
      // Deselect
      setSelectedIds(selectedIds.filter((id) => id !== mystling.id));
    } else {
      // Check if we can select
      if (selectedIds.length >= 2) return; // Max 2
      if (selectedElements.includes(mystling.element)) return; // Same element

      setSelectedIds([...selectedIds, mystling.id]);
    }
  };

  const canSelect = (mystling: Mystling) => {
    if (selectedIds.includes(mystling.id)) return true; // Already selected
    if (selectedIds.length >= 2) return false; // Max reached
    if (selectedElements.includes(mystling.element)) return false; // Same element
    return true;
  };

  const handleConfirm = () => {
    if (selectedIds.length > 0) {
      onConfirm(selectedIds);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white border-b border-gray-200 p-6 z-10">
          <h2 className="text-2xl font-bold mb-2">
            {t('mystlings.select_for_scenario')}
          </h2>
          <p className="text-sm text-gray-600 mb-3">
            {t('mystlings.select_for_scenario_hint')}
          </p>
          <div className="flex items-center gap-2 mb-4">
            <div className="text-sm font-medium">
              {t('mystlings.selected_count', { current: selectedIds.length, max: 2 })}
            </div>
            <div className="flex-1 bg-gray-200 rounded-full h-2">
              <div
                className="bg-primary h-2 rounded-full transition-all duration-300"
                style={{ width: `${(selectedIds.length / 2) * 100}%` }}
              />
            </div>
          </div>

          {/* Element Filter */}
          <ElementFilter
            selectedElements={filterElements}
            onFilterChange={setFilterElements}
          />
        </div>

        {/* Grid of Mystlings */}
        <div className="p-6">
          {filteredMystlings.length === 0 ? (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">
                {mystlings.length === 0 ? '🐉' : '🔍'}
              </div>
              <p className="text-lg text-gray-600 mb-2">
                {mystlings.length === 0
                  ? t('mystlings.no_mystlings_yet')
                  : t('mystlings.no_mystlings_match_filter')}
              </p>
              <p className="text-sm text-gray-500">
                {mystlings.length === 0
                  ? t('mystlings.add_mystling_hint')
                  : t('mystlings.try_different_filter')}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredMystlings.map((mystling) => {
                const isSelected = selectedIds.includes(mystling.id);
                const isSelectable = canSelect(mystling);

                return (
                  <button
                    key={mystling.id}
                    onClick={() => isSelectable && handleToggle(mystling)}
                    disabled={!isSelectable}
                    className={`
                      relative p-4 rounded-lg border-2 transition-all duration-200 text-left
                      ${isSelected
                        ? 'border-primary bg-blue-50 shadow-lg scale-105'
                        : isSelectable
                        ? 'border-gray-300 bg-white hover:border-primary hover:shadow-md'
                        : 'border-gray-200 bg-gray-50 opacity-50 cursor-not-allowed'
                      }
                    `}
                  >
                    {/* Checkmark */}
                    {isSelected && (
                      <div className="absolute -top-2 -right-2 bg-primary text-white rounded-full w-8 h-8 flex items-center justify-center shadow-md">
                        <svg
                          className="w-5 h-5"
                          fill="none"
                          stroke="currentColor"
                          viewBox="0 0 24 24"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M5 13l4 4L19 7"
                          />
                        </svg>
                      </div>
                    )}

                    {/* Mystling Info */}
                    <div className="flex items-center gap-3 mb-3">
                      <span className="text-4xl">{ELEMENT_ICONS[mystling.element]}</span>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-bold text-lg truncate">{mystling.name}</h3>
                        <p className="text-sm text-gray-600">
                          {t(`mystlings.elements.${mystling.element}`)}
                        </p>
                      </div>
                    </div>

                    {/* Stats */}
                    <div className="flex items-center justify-between text-sm">
                      <div>
                        <span className="text-gray-500">{t('mystlings.health')}:</span>
                        <span className="font-medium ml-1">
                          {mystling.currentHealth}/{mystling.maxHealth}
                        </span>
                      </div>
                      <div>
                        <span className="text-gray-500">{t('mystlings.crystals')}:</span>
                        <span className="font-medium ml-1">
                          {mystling.elementalCrystals}/10
                        </span>
                      </div>
                    </div>

                    {/* Disabled reason */}
                    {!isSelectable && !isSelected && (
                      <div className="mt-2 text-xs text-gray-500 italic">
                        {selectedIds.length >= 2
                          ? t('mystlings.max_selected')
                          : t('mystlings.same_element_already_selected')}
                      </div>
                    )}
                  </button>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="sticky bottom-0 bg-white border-t border-gray-200 p-6 flex justify-end gap-3">
          <button
            onClick={onCancel}
            className="px-6 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={handleConfirm}
            disabled={selectedIds.length === 0}
            className="px-6 py-2 bg-primary text-white rounded-lg hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {t('common.confirm')}
          </button>
        </div>
      </div>
    </div>
  );
}
