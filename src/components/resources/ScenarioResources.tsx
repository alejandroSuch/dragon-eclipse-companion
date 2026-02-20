import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScenarioResources as ScenarioResourcesType } from '@/types';
import TokenCounter from './TokenCounter';

interface ScenarioResourcesProps {
  resources: ScenarioResourcesType;
  onUpdate: (key: string, value: number) => void;
  onAddCustom: (name: string) => void;
  onDeleteCustom: (name: string) => void;
}

export default function ScenarioResources({
  resources,
  onUpdate,
  onAddCustom,
  onDeleteCustom,
}: ScenarioResourcesProps) {
  const { t } = useTranslation();
  const [isAdding, setIsAdding] = useState(false);
  const [newTokenName, setNewTokenName] = useState('');
  const [deleteConfirm, setDeleteConfirm] = useState<string | null>(null);

  const handleAddSubmit = () => {
    const name = newTokenName.trim();
    if (!name) return;
    onAddCustom(name);
    setNewTokenName('');
    setIsAdding(false);
  };

  const handleDeleteConfirm = () => {
    if (deleteConfirm) onDeleteCustom(deleteConfirm);
    setDeleteConfirm(null);
  };

  const customEntries = Object.entries(resources.other);

  return (
    <div className="border-2 border-gray-300 rounded-xl p-5 space-y-4">
      {/* Section Header */}
      <div className="flex items-center gap-2">
        <span className="text-lg" aria-hidden="true">🔄</span>
        <h3 className="font-semibold text-gray-600 text-base">
          {t('resources.scenario')}
        </h3>
      </div>

      {/* Scenario Silver (unlimited, has -5 step) */}
      <TokenCounter
        label={t('resources.scenario_silver')}
        icon="💰"
        value={resources.silver}
        onChange={(v) => onUpdate('silver', v)}
        steps={[-5, -1, 1, 5]}
      />

      {/* Pre-defined tokens */}
      <div className="border-t pt-3 space-y-3">
        <TokenCounter
          label={t('resources.token_ab')}
          icon="🔤"
          value={resources.tokenAB}
          onChange={(v) => onUpdate('tokenAB', v)}
        />
        <TokenCounter
          label={t('resources.universal')}
          icon="⭐"
          value={resources.universal}
          onChange={(v) => onUpdate('universal', v)}
        />
        <TokenCounter
          label={t('resources.damage')}
          icon="💥"
          value={resources.damage}
          onChange={(v) => onUpdate('damage', v)}
        />
        <TokenCounter
          label={t('resources.burn')}
          icon="🔥"
          value={resources.burn}
          onChange={(v) => onUpdate('burn', v)}
        />
      </div>

      {/* Custom tokens */}
      {customEntries.length > 0 && (
        <div className="border-t pt-3 space-y-3">
          {customEntries.map(([name, value]) => (
            <TokenCounter
              key={name}
              label={name}
              icon="🎲"
              value={value}
              onChange={(v) => onUpdate(name, v)}
              onDelete={() => setDeleteConfirm(name)}
            />
          ))}
        </div>
      )}

      {/* Add Custom Token */}
      <div className="border-t pt-3">
        {isAdding ? (
          <div className="flex gap-2 items-center">
            <input
              type="text"
              value={newTokenName}
              onChange={(e) => setNewTokenName(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') handleAddSubmit();
                if (e.key === 'Escape') {
                  setIsAdding(false);
                  setNewTokenName('');
                }
              }}
              placeholder={t('resources.token_name_placeholder')}
              maxLength={50}
              autoFocus
              className="flex-1 border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
              aria-label="Token name"
            />
            <button
              onClick={handleAddSubmit}
              disabled={!newTokenName.trim()}
              className="px-3 py-2 bg-primary text-white rounded-lg text-sm font-medium hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-h-[44px]"
            >
              {t('common.add')}
            </button>
            <button
              onClick={() => {
                setIsAdding(false);
                setNewTokenName('');
              }}
              className="px-3 py-2 border border-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors min-h-[44px]"
            >
              {t('common.cancel')}
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full py-2 border-2 border-dashed border-gray-300 rounded-lg text-gray-500 text-sm font-medium hover:border-gray-400 hover:text-gray-600 transition-colors"
          >
            + {t('resources.add_custom_token')}
          </button>
        )}
      </div>

      {/* Delete confirmation dialog */}
      {deleteConfirm && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white rounded-xl shadow-2xl w-full max-w-sm mx-4 p-6 space-y-4">
            <p className="text-center text-gray-800">
              {t('resources.delete_token_confirm', { name: deleteConfirm })}
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setDeleteConfirm(null)}
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg font-medium hover:bg-gray-50 transition-colors min-h-[44px]"
              >
                {t('common.cancel')}
              </button>
              <button
                onClick={handleDeleteConfirm}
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
