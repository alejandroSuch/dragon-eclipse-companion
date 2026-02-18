import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { Mystling, MystlingElement } from '@/types';
import { ELEMENT_EMOJIS } from '@/utils/elements';
import BattleHealthTracker from './BattleHealthTracker';

interface BattleCombatProps {
  selectedMystling: Mystling;
  playerHealth: number;
  enemyHealth: number;
  enemyMaxHealth: number;
  enemyName: string;
  enemyElement?: MystlingElement;
  onPlayerHealthChange: (health: number) => void;
  onPlayerCrystalsChange: (crystals: number) => void;
  onEnemyHealthChange: (health: number) => void;
  onEndBattle: () => void;
}

export default function BattleCombat({
  selectedMystling,
  playerHealth,
  enemyHealth,
  enemyMaxHealth,
  enemyName,
  enemyElement,
  onPlayerHealthChange,
  onPlayerCrystalsChange,
  onEnemyHealthChange,
  onEndBattle,
}: BattleCombatProps) {
  const { t } = useTranslation();

  useEffect(() => {
    if (playerHealth === 0 || enemyHealth === 0) {
      onEndBattle();
    }
  }, [playerHealth, enemyHealth]);

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
        {/* Battle Header */}
        <div className="border-b pb-4">
          <h2 className="text-2xl font-bold mb-2">{t('navigation.battle')}</h2>
          <div className="flex items-center gap-2 text-base flex-wrap">
            <span className="font-medium">{selectedMystling.name}</span>
            <span className="text-gray-500">
              ({ELEMENT_EMOJIS[selectedMystling.element]} {t(`mystlings.elements.${selectedMystling.element}`)})
            </span>
            <span className="text-gray-400 font-bold">vs</span>
            <span className="font-medium">
              {enemyName || t('battle.enemy_name')}
            </span>
            {enemyElement && (
              <span className="text-gray-500">
                ({ELEMENT_EMOJIS[enemyElement]} {t(`mystlings.elements.${enemyElement}`)})
              </span>
            )}
          </div>
        </div>

        {/* Health Trackers */}
        <BattleHealthTracker
          playerHealth={playerHealth}
          playerMaxHealth={selectedMystling.maxHealth}
          playerCrystals={selectedMystling.elementalCrystals}
          enemyHealth={enemyHealth}
          enemyMaxHealth={enemyMaxHealth}
          enemyName={enemyName}
          enemyElement={enemyElement}
          onPlayerHealthChange={onPlayerHealthChange}
          onPlayerCrystalsChange={onPlayerCrystalsChange}
          onEnemyHealthChange={onEnemyHealthChange}
        />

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
