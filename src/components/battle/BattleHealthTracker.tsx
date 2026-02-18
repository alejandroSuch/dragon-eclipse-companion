import { useTranslation } from 'react-i18next';
import type { MystlingElement } from '@/types';
import { ELEMENT_EMOJIS } from '@/utils/elements';
import HealthCounter from '../mystlings/HealthCounter';

interface BattleHealthTrackerProps {
  playerHealth: number;
  playerMaxHealth: number;
  playerCrystals: number;
  enemyHealth: number;
  enemyMaxHealth: number;
  enemyName: string;
  enemyElement?: MystlingElement;
  onPlayerHealthChange: (value: number) => void;
  onPlayerCrystalsChange: (value: number) => void;
  onEnemyHealthChange: (value: number) => void;
}

export default function BattleHealthTracker({
  playerHealth,
  playerMaxHealth,
  playerCrystals,
  enemyHealth,
  enemyMaxHealth,
  enemyName,
  enemyElement,
  onPlayerHealthChange,
  onPlayerCrystalsChange,
  onEnemyHealthChange,
}: BattleHealthTrackerProps) {
  const { t } = useTranslation();

  const elementSuffix = enemyElement
    ? ` (${ELEMENT_EMOJIS[enemyElement]} ${t(`mystlings.elements.${enemyElement}`)})`
    : '';
  const enemyLabel = enemyName
    ? `${enemyName}${elementSuffix}`
    : t('battle.enemy_health');

  return (
    <div className="grid grid-cols-1 gap-4">
      <HealthCounter
        label={t('battle.player_health')}
        current={playerHealth}
        max={playerMaxHealth}
        onChange={onPlayerHealthChange}
        showProgressBar={true}
        largeSteps={[-5, 5]}
      />
      <HealthCounter
        label={t('mystlings.crystals')}
        current={playerCrystals}
        max={10}
        onChange={onPlayerCrystalsChange}
        showProgressBar={true}
        largeSteps={[-5, 5]}
        progressBarColor="bg-blue-600"
      />
      <HealthCounter
        label={enemyLabel}
        current={enemyHealth}
        max={enemyMaxHealth}
        onChange={onEnemyHealthChange}
        showProgressBar={true}
        largeSteps={[-5, 5]}
      />
    </div>
  );
}
