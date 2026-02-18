import { useState } from 'react';
import { useGameStore } from '@/stores/gameStore';
import type { BattleSetup as BattleSetupType } from '@/types';
import BattleSetup from './BattleSetup';
import BattleCombat from './BattleCombat';

export default function BattleTab() {
  const battle = useGameStore((state) => state.battle);
  const mystlings = useGameStore((state) => state.mystlings.roster);
  const startBattle = useGameStore((state) => state.startBattle);
  const updateBattlePlayerHealth = useGameStore((state) => state.updateBattlePlayerHealth);
  const updateBattleEnemyHealth = useGameStore((state) => state.updateBattleEnemyHealth);
  const updateMystlingCrystals = useGameStore((state) => state.updateMystlingCrystals);
  const endBattle = useGameStore((state) => state.endBattle);

  const [isSetupCollapsed, setIsSetupCollapsed] = useState(false);

  const handleStartBattle = (setup: BattleSetupType, selectedMystlingId: string) => {
    startBattle(setup, selectedMystlingId);
    setIsSetupCollapsed(true);
  };

  const handleEditSetup = () => {
    setIsSetupCollapsed(false);
  };

  const handleEndBattle = () => {
    endBattle();
    setIsSetupCollapsed(false);
  };

  if (battle.isActive && battle.currentState) {
    const selectedMystling = mystlings.find(
      (m) => m.id === battle.currentState?.selectedMystlingId
    );

    if (!selectedMystling) {
      return null;
    }

    return (
      <div>
        <BattleSetup
          mystlings={mystlings}
          onStartBattle={handleStartBattle}
          isCollapsed={isSetupCollapsed}
          currentSetup={battle.setup}
          onEdit={handleEditSetup}
        />
        {isSetupCollapsed && (
          <BattleCombat
            selectedMystling={selectedMystling}
            playerHealth={battle.currentState.playerCurrentHealth}
            enemyHealth={battle.currentState.enemyCurrentHealth}
            enemyMaxHealth={battle.setup!.enemyMaxHealth}
            enemyName={battle.setup!.enemyName}
            enemyElement={battle.setup!.enemyElement}
            onPlayerHealthChange={updateBattlePlayerHealth}
            onPlayerCrystalsChange={(crystals) => updateMystlingCrystals(selectedMystling.id, crystals)}
            onEnemyHealthChange={updateBattleEnemyHealth}
            onEndBattle={handleEndBattle}
          />
        )}
      </div>
    );
  }

  return <BattleSetup mystlings={mystlings} onStartBattle={handleStartBattle} />;
}
