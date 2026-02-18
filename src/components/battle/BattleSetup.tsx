import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import type { Mystling } from '@/types';

interface BattleSetupProps {
  mystlings: Mystling[];
  onStartBattle: (selectedMystlingId: string) => void;
}

export default function BattleSetup({ mystlings, onStartBattle }: BattleSetupProps) {
  const { t } = useTranslation();
  const activeMystlings = mystlings.filter((m) => m.isActive);
  const [selectedMystlingId, setSelectedMystlingId] = useState<string>(
    activeMystlings[0]?.id || ''
  );

  const handleStartBattle = () => {
    if (selectedMystlingId) {
      onStartBattle(selectedMystlingId);
    }
  };

  const hasActiveMystlings = activeMystlings.length > 0;

  // Empty state - no active mystlings
  if (!hasActiveMystlings) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px] text-center p-8">
        <div className="max-w-md">
          <div className="text-6xl mb-4">⚔️</div>
          <p className="text-lg text-gray-600 mb-2">
            {t('battle.no_active_mystlings_message')}
          </p>
          <p className="text-sm text-gray-500">
            {t('battle.no_active_mystlings_hint')}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">{t('battle.start_battle')}</h2>

      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
        {/* Mystling Selector */}
        <div className="space-y-2">
          <label htmlFor="mystling-select" className="block text-sm font-medium text-gray-700">
            {t('battle.select_mystling')}
          </label>

          <select
            id="mystling-select"
            value={selectedMystlingId}
            onChange={(e) => setSelectedMystlingId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
          >
            {activeMystlings.map((mystling) => (
              <option key={mystling.id} value={mystling.id}>
                {mystling.name} ({t(`mystlings.elements.${mystling.element}`)}) - {mystling.currentHealth}/{mystling.maxHealth}
              </option>
            ))}
          </select>
        </div>

        {/* Start Battle Button */}
        <div className="flex justify-end">
          <button
            onClick={handleStartBattle}
            className="px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors"
          >
            {t('battle.start_battle')}
          </button>
        </div>
      </div>
    </div>
  );
}
