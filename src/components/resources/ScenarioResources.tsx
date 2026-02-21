import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { ScenarioResources as ScenarioResourcesType } from '@/types';
import TokenCounter from './TokenCounter';
import SectionHeader from '@/components/common/SectionHeader';
import ConfirmDialog from '@/components/common/ConfirmDialog';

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
    <div className="border-2 border-gray-300 dark:border-white/15 rounded-xl p-5 space-y-4 bg-white dark:bg-dark-surface/50 transition-colors">
      {/* Section Header */}
      <SectionHeader
        icon="🔄"
        title={t('resources.scenario')}
        variant="muted"
      />

      {/* Scenario Silver (unlimited, has -5 step) */}
      <TokenCounter
        label={t('resources.scenario_silver')}
        icon="💰"
        value={resources.silver}
        onChange={(v) => onUpdate('silver', v)}
        extraSteps={[-5, 5]}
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
              className="flex-1 border border-gray-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-neon-cyan bg-white dark:bg-dark-bg text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600 transition-colors"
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
              className="px-3 py-2 border border-gray-300 dark:border-white/20 text-gray-700 dark:text-gray-300 rounded-lg text-sm font-medium hover:bg-gray-50 dark:hover:bg-white/10 transition-colors min-h-[44px]"
            >
              {t('common.cancel')}
            </button>
          </div>
        ) : (
          <button
            onClick={() => setIsAdding(true)}
            className="w-full py-2 border-2 border-dashed border-gray-300 dark:border-white/20 rounded-lg text-gray-500 dark:text-gray-400 text-sm font-medium hover:border-gray-400 dark:hover:border-white/40 hover:text-gray-600 dark:hover:text-gray-300 transition-colors"
          >
            + {t('resources.add_custom_token')}
          </button>
        )}
      </div>

      {/* Delete confirmation dialog */}
      <ConfirmDialog
        isOpen={deleteConfirm !== null}
        title={t('common.delete')}
        message={deleteConfirm ? t('resources.delete_token_confirm', { name: deleteConfirm }) : ''}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteConfirm(null)}
        confirmText={t('common.delete')}
        confirmVariant="danger"
      />
    </div>
  );
}
