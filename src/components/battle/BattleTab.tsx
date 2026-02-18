import { useGameStore } from '@/stores/gameStore';
import BattleSetup from './BattleSetup';
import BattleCombat from './BattleCombat';

export default function BattleTab() {
  const battle = useGameStore((state) => state.battle);
  const mystlings = useGameStore((state) => state.mystlings.roster);
  const startBattle = useGameStore((state) => state.startBattle);
  const updateBattlePlayerHealth = useGameStore((state) => state.updateBattlePlayerHealth);
  const endBattle = useGameStore((state) => state.endBattle);

  const handleStartBattle = (selectedMystlingId: string) => {
    startBattle(selectedMystlingId);
  };

  const handleEndBattle = () => {
    endBattle();
  };

  if (battle.isActive && battle.currentState) {
    const selectedMystling = mystlings.find(
      (m) => m.id === battle.currentState?.selectedMystlingId
    );

    if (!selectedMystling) {
      return null;
    }

    return (
      <BattleCombat
        selectedMystling={selectedMystling}
        playerHealth={battle.currentState.playerCurrentHealth}
        onHealthChange={updateBattlePlayerHealth}
        onEndBattle={handleEndBattle}
      />
    );
  }

  return <BattleSetup mystlings={mystlings} onStartBattle={handleStartBattle} />;
}

