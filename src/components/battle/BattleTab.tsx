import { useState } from 'react';
import { useGameStore } from '@/stores/gameStore';
import type { BattleSetup as BattleSetupType, CombatResult } from '@/types';
import BattleSetup from './BattleSetup';
import BattleCombat from './BattleCombat';

export default function BattleTab() {
  const battle = useGameStore((state) => state.battle);
  const mystlings = useGameStore((state) => state.mystlings.roster);
  const startBattle = useGameStore((state) => state.startBattle);
  const updateBattlePlayerHealth = useGameStore((state) => state.updateBattlePlayerHealth);
  const updateBattleEnemyHealth = useGameStore((state) => state.updateBattleEnemyHealth);
  const updateMystlingCrystals = useGameStore((state) => state.updateMystlingCrystals);
  const drawNextCard = useGameStore((state) => state.drawNextCard);
  const clearDeckExhausted = useGameStore((state) => state.clearDeckExhausted);
  const endBattle = useGameStore((state) => state.endBattle);

  const [isSetupCollapsed, setIsSetupCollapsed] = useState(() => battle.isActive);

  const handleStartBattle = (setup: BattleSetupType, selectedMystlingId: string) => {
    startBattle(setup, selectedMystlingId);
    setIsSetupCollapsed(true);
    document.querySelector('[role="tabpanel"]')?.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleEditSetup = () => {
    setIsSetupCollapsed(false);
  };

  const handleEndBattle = (result: CombatResult, notes: string) => {
    endBattle(result, notes);
    setIsSetupCollapsed(false);
  };

  if (battle.isActive && battle.currentState) {
    const selectedMystling = mystlings.find(
      (m) => m.id === battle.currentState?.selectedMystlingId
    );

    if (!selectedMystling) {
      return null;
    }

    const cs = battle.currentState;
    const setup = battle.setup!;

    // Whether the setup includes a deck at all
    const hasDeck = setup.deckConfiguration.cards.some((c) => c.quantity > 0);

    return (
      <div>
        <BattleSetup
          mystlings={mystlings}
          onStartBattle={handleStartBattle}
          isCollapsed={isSetupCollapsed}
          currentSetup={setup}
          onEdit={handleEditSetup}
        />
        {isSetupCollapsed && (
          <BattleCombat
            selectedMystling={selectedMystling}
            playerHealth={cs.playerCurrentHealth}
            enemyHealth={cs.enemyCurrentHealth}
            enemyMaxHealth={setup.enemyMaxHealth}
            enemyName={setup.enemyName}
            enemyElement={setup.enemyElement}
            topOfDeck={cs.deck[0] ?? null}
            activeCard={cs.activeCard}
            enemySlots={cs.slots}
            deckRemainingCount={cs.deck.length}
            deckExhausted={cs.deckExhausted}
            specialAbilitySlot={setup.specialAbilitySlot}
            hasDeck={hasDeck}
            onPlayerHealthChange={updateBattlePlayerHealth}
            onPlayerCrystalsChange={(crystals) =>
              updateMystlingCrystals(selectedMystling.id, crystals)
            }
            onEnemyHealthChange={updateBattleEnemyHealth}
            onDrawNext={drawNextCard}
            onClearDeckExhausted={clearDeckExhausted}
            onEndBattle={handleEndBattle}
          />
        )}
      </div>
    );
  }

  return <BattleSetup mystlings={mystlings} onStartBattle={handleStartBattle} />;
}
