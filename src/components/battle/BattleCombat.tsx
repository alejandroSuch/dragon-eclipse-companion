import { useTranslation } from 'react-i18next';
import type { Mystling } from '@/types';
import HealthCounter from '../mystlings/HealthCounter';

interface BattleCombatProps {
  selectedMystling: Mystling;
  playerHealth: number;
  onHealthChange: (health: number) => void;
  onEndBattle: () => void;
}

export default function BattleCombat({
  selectedMystling,
  playerHealth,
  onHealthChange,
  onEndBattle,
}: BattleCombatProps) {
  const { t } = useTranslation();

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
        {/* Battle Header */}
        <div className="border-b pb-4">
          <h2 className="text-2xl font-bold mb-2">{t('navigation.battle')}</h2>
          <div className="flex items-center gap-2 text-lg">
            <span className="font-medium">{selectedMystling.name}</span>
            <span className="text-gray-500">
              ({t(`mystlings.elements.${selectedMystling.element}`)})
            </span>
          </div>
        </div>

        {/* Player Health */}
        <div className="space-y-2">
          <HealthCounter
            label={t('battle.player_health')}
            current={playerHealth}
            max={selectedMystling.maxHealth}
            onChange={onHealthChange}
            showProgressBar={true}
            largeSteps={[-5, 5]}
          />
        </div>

        {/* End Battle Button */}
        <div className="flex justify-end pt-4 border-t">
          <button
            onClick={onEndBattle}
            className="px-6 py-3 bg-gray-600 text-white rounded-lg font-medium hover:bg-gray-700 transition-colors"
          >
            {t('battle.end_battle')}
          </button>
        </div>
      </div>
    </div>
  );
}
