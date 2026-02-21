import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { Mystling, MystlingElement, EnemyCard, CombatResult } from '@/types';
import { ELEMENT_EMOJIS } from '@/utils/elements';
import BattleHealthTracker from './BattleHealthTracker';
import EnemyDeckDisplay from './EnemyDeckDisplay';
import BattleEndModal from './BattleEndModal';

interface BattleCombatProps {
  selectedMystling: Mystling;
  playerHealth: number;
  enemyHealth: number;
  enemyMaxHealth: number;
  enemyName: string;
  enemyElement?: MystlingElement;
  topOfDeck: EnemyCard | null;
  activeCard: EnemyCard | null;
  enemySlots: (EnemyCard | null)[];
  deckRemainingCount: number;
  deckExhausted: boolean;
  specialAbilitySlot: number;
  hasDeck: boolean;
  onPlayerHealthChange: (health: number) => void;
  onPlayerCrystalsChange: (crystals: number) => void;
  onEnemyHealthChange: (health: number) => void;
  onDrawNext: () => void;
  onClearDeckExhausted: () => void;
  onEndBattle: (result: CombatResult, notes: string) => void;
}

export default function BattleCombat({
  selectedMystling,
  playerHealth,
  enemyHealth,
  enemyMaxHealth,
  enemyName,
  enemyElement,
  topOfDeck,
  activeCard,
  enemySlots,
  deckRemainingCount,
  deckExhausted,
  specialAbilitySlot,
  hasDeck,
  onPlayerHealthChange,
  onPlayerCrystalsChange,
  onEnemyHealthChange,
  onDrawNext,
  onClearDeckExhausted,
  onEndBattle,
}: BattleCombatProps) {
  const { t } = useTranslation();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [detectedResult, setDetectedResult] = useState<CombatResult>('defeat');

  useEffect(() => {
    if (playerHealth === 0) {
      setDetectedResult('defeat');
      setIsModalOpen(true);
    } else if (enemyHealth === 0) {
      setDetectedResult('victory');
      setIsModalOpen(true);
    }
  }, [playerHealth, enemyHealth]);

  const handleOpenModal = () => {
    setDetectedResult('defeat');
    setIsModalOpen(true);
  };

  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <div className="bg-white dark:bg-dark-surface rounded-lg shadow-md dark:shadow-dark-bg/50 dark:border dark:border-white/10 p-6 space-y-6 transition-colors">
        {/* Battle Header */}
        <div className="border-b dark:border-white/10 pb-4">
          <h2 className="text-2xl font-bold mb-2 text-gray-900 dark:text-gray-100">{t('navigation.battle')}</h2>
          <div className="flex items-center gap-2 text-base flex-wrap">
            <span className="font-medium text-gray-900 dark:text-gray-100">{selectedMystling.name}</span>
            <span className="text-gray-500 dark:text-gray-400">
              ({ELEMENT_EMOJIS[selectedMystling.element]} {t(`mystlings.elements.${selectedMystling.element}`)})
            </span>
            <span className="text-gray-400 dark:text-gray-500 font-bold">vs</span>
            <span className="font-medium text-gray-900 dark:text-gray-100">
              {enemyName || t('battle.enemy_name')}
            </span>
            {enemyElement && (
              <span className="text-gray-500 dark:text-gray-400">
                ({ELEMENT_EMOJIS[enemyElement]} {t(`mystlings.elements.${enemyElement}`)})
              </span>
            )}
          </div>
        </div>

        {/* Health & Crystals */}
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

        {/* Enemy Deck */}
        {hasDeck && (
          <div className="border-t dark:border-white/10 pt-6">
            <EnemyDeckDisplay
              topOfDeck={topOfDeck}
              activeCard={activeCard}
              slots={enemySlots}
              deckRemainingCount={deckRemainingCount}
              specialAbilitySlot={specialAbilitySlot}
              deckExhausted={deckExhausted}
              onDrawNext={onDrawNext}
              onClearDeckExhausted={onClearDeckExhausted}
            />
          </div>
        )}

        {/* End Battle Button */}
        <div className="flex justify-end pt-4 border-t dark:border-white/10">
          <button
            onClick={handleOpenModal}
            className="px-6 py-3 bg-gray-600 dark:bg-white/10 text-white dark:text-gray-200 rounded-lg font-medium hover:bg-gray-700 dark:hover:bg-white/20 transition-colors border dark:border-white/20"
          >
            {t('battle.end_battle')}
          </button>
        </div>
      </div>

      {/* Battle End Modal */}
      <BattleEndModal
        isOpen={isModalOpen}
        detectedResult={detectedResult}
        enemyName={enemyName}
        onSave={(result, notes) => {
          setIsModalOpen(false);
          onEndBattle(result, notes);
        }}
        onContinue={() => setIsModalOpen(false)}
      />
    </div>
  );
}
