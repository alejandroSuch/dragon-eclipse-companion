import type { EnemyCardSymbol } from '@/types';

const SYMBOLS: Record<EnemyCardSymbol, string> = {
  square: '■',
  circle: '●',
  triangle: '▲',
};

interface EnemyCardItemProps {
  slotNumber: number; // 1-based physical slot number
  symbol?: EnemyCardSymbol; // only revealed for the active (face-up) card
  state: 'active' | 'resolved' | 'empty';
  isSpecialAbilitySlot: boolean;
}

export default function EnemyCardItem({
  slotNumber,
  symbol,
  state,
  isSpecialAbilitySlot,
}: EnemyCardItemProps) {
  const containerClass = {
    active: 'bg-blue-600 border-2 border-blue-300 animate-pulse',
    resolved: 'bg-gray-500 border border-gray-600',
    empty: 'bg-gray-50 border-2 border-dashed border-gray-300 dark:bg-white/5 dark:border-white/20',
  }[state];

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className={`flex flex-col items-center justify-center rounded-lg p-2 w-16 h-20 flex-shrink-0 transition-all ${containerClass}`}
        role="img"
        aria-label={`Slot ${slotNumber}: ${state}${state === 'active' && symbol ? ` ${SYMBOLS[symbol]}` : ''}`}
      >
        {state === 'active' && symbol && (
          <span className="text-3xl font-bold leading-none text-white">
            {SYMBOLS[symbol]}
          </span>
        )}
        {state === 'resolved' && (
          <span className="text-2xl text-gray-400 select-none">▦</span>
        )}
        {state === 'empty' && (
          <span className="text-sm text-gray-300 dark:text-gray-600 font-medium">{slotNumber}</span>
        )}
      </div>
      {/* Special ability marker shown below the slot to avoid clipping */}
      {isSpecialAbilitySlot ? (
        <span className="text-yellow-500 font-bold text-base leading-none">★</span>
      ) : (
        <span className="text-transparent text-base leading-none select-none">★</span>
      )}
    </div>
  );
}
