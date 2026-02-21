import { useTranslation } from 'react-i18next';
import type { EnemyCard } from '@/types';
import EnemyCardItem from './EnemyCardItem';
import SpecialAbilityAlert from './SpecialAbilityAlert';
import DeckExhaustedModal from './DeckExhaustedModal';

const SYMBOLS: Record<string, string> = {
  square: '■',
  circle: '●',
  triangle: '▲',
};

interface EnemyDeckDisplayProps {
  topOfDeck: EnemyCard | null;        // always-visible top card of the draw pile
  activeCard: EnemyCard | null;       // face-up card in space 1
  slots: (EnemyCard | null)[];        // face-down cards in spaces 2-5 (length 4)
  deckRemainingCount: number;         // cards left in the face-down draw pile (excluding topOfDeck)
  specialAbilitySlot: number;         // 1-based slot position of the ★ marker
  deckExhausted: boolean;             // true when the deck just ran out → show modal
  onDrawNext: () => void;
  onClearDeckExhausted: () => void;
}

export default function EnemyDeckDisplay({
  topOfDeck,
  activeCard,
  slots,
  deckRemainingCount,
  specialAbilitySlot,
  deckExhausted,
  onDrawNext,
  onClearDeckExhausted,
}: EnemyDeckDisplayProps) {
  const { t } = useTranslation();

  // Special ability triggers when the card at the special ability slot is occupied.
  // Space 1 = activeCard. Spaces 2-5 = slots[0..3].
  const specialAbilityTriggered =
    specialAbilitySlot === 1
      ? activeCard !== null
      : (slots[specialAbilitySlot - 2] ?? null) !== null;

  // Disable Draw when the deck is empty (either exhausted awaiting fatigue, or truly empty after reshuffle)
  const drawDisabled = deckExhausted || deckRemainingCount === 0;

  return (
    <div className="space-y-4">
      {/* Deck exhaustion modal */}
      {deckExhausted && <DeckExhaustedModal onDismiss={onClearDeckExhausted} />}

      {/* Special Ability Alert */}
      {specialAbilityTriggered && <SpecialAbilityAlert />}

      {/* ── Card track ── */}
      <div className="flex items-start gap-3 flex-wrap">

        {/* Top of deck (always face-up, shown before the slot track) */}
        <div className="flex flex-col items-center gap-1 shrink-0">
          <div
            className={`flex flex-col items-center justify-center rounded-lg w-16 h-20 border-2 transition-all ${
              topOfDeck
                ? 'bg-amber-50 border-amber-400 dark:bg-amber-900/20 dark:border-amber-600'
                : 'bg-gray-50 border-dashed border-gray-200 dark:bg-white/5 dark:border-white/20'
            }`}
            role="img"
            aria-label={
              topOfDeck
                ? `Next card: ${SYMBOLS[topOfDeck.symbol]}`
                : 'Next card: empty'
            }
          >
            {topOfDeck ? (
              <span className="text-3xl font-bold text-amber-700 leading-none">
                {SYMBOLS[topOfDeck.symbol]}
              </span>
            ) : (
              <span className="text-xs text-gray-300 dark:text-gray-600 font-medium text-center leading-tight px-1">
                {t('battle.next_card')}
              </span>
            )}
          </div>
          <span className="text-xs text-amber-600 font-medium leading-none">
            {t('battle.next_card')}
          </span>
        </div>

        {/* ── Active card (face-up, space 1) ── */}
        <div className="flex flex-col items-center gap-1 shrink-0">
          <div
            className={`flex flex-col items-center justify-center rounded-lg w-20 h-24 border-2 transition-all ${
              activeCard
                ? 'bg-blue-600 border-blue-300 animate-pulse'
                : 'bg-gray-50 border-dashed border-gray-300 dark:bg-white/5 dark:border-white/20'
            }`}
            role="img"
            aria-label={
              activeCard
                ? `Space 1: active ${SYMBOLS[activeCard.symbol]}`
                : 'Space 1: empty'
            }
          >
            {activeCard ? (
              <span className="text-4xl font-bold text-white leading-none">
                {SYMBOLS[activeCard.symbol]}
              </span>
            ) : (
              <span className="text-sm text-gray-300 dark:text-gray-600 font-medium">1</span>
            )}
          </div>
          {/* ★ marker at space 1 if that's the configured slot */}
          {specialAbilitySlot === 1 ? (
            <span className="text-yellow-500 font-bold text-base leading-none">★</span>
          ) : (
            <span className="text-transparent text-base leading-none select-none">★</span>
          )}
        </div>

        {/* ── Slot track: spaces 2-5 (face-down accumulated cards) ── */}
        <div className="flex gap-2 flex-wrap">
          {slots.map((card, idx) => {
            const spaceNumber = idx + 2;
            const state: 'active' | 'resolved' | 'empty' = card !== null ? 'resolved' : 'empty';
            return (
              <EnemyCardItem
                key={spaceNumber}
                slotNumber={spaceNumber}
                state={state}
                symbol={undefined}
                isSpecialAbilitySlot={spaceNumber === specialAbilitySlot}
              />
            );
          })}
        </div>
      </div>

      {/* Deck remaining count */}
      <p className="text-sm text-gray-500 dark:text-gray-400 text-center">
        {t('battle.deck_remaining', { count: deckRemainingCount })}
      </p>

      {/* Action Button */}
      <button
        onClick={onDrawNext}
        disabled={drawDisabled}
        className="w-full px-4 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors min-h-[44px]"
      >
        {t('battle.draw_next_card')}
      </button>
    </div>
  );
}
