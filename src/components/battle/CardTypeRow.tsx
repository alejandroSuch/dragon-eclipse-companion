import type { EnemyCardConfig, EnemyCardSymbol } from '@/types';
import { useTranslation } from 'react-i18next';
import Stepper from '@/components/common/Stepper';

interface CardTypeRowProps {
  card: EnemyCardConfig;
  onChange: (card: EnemyCardConfig) => void;
}

const SYMBOL_ICONS: Record<EnemyCardSymbol, string> = {
  square: '■',
  circle: '●',
  triangle: '▲',
};

const BADGE_STYLES: Record<EnemyCardSymbol, string> = {
  square: 'bg-blue-500 text-white',
  circle: 'bg-green-500 text-white',
  triangle: 'bg-orange-500 text-white',
};

export default function CardTypeRow({ card, onChange }: CardTypeRowProps) {
  const { t } = useTranslation();

  return (
    <div className="flex items-center justify-between gap-3 p-3 bg-gray-50 dark:bg-white/5 rounded-lg border border-gray-200 dark:border-white/10">
      {/* Symbol badge */}
      <span
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold w-32 shrink-0 ${BADGE_STYLES[card.symbol]}`}
        aria-label={t(`battle.symbols.${card.symbol}`)}
      >
        <span>{SYMBOL_ICONS[card.symbol]}</span>
        <span>{t(`battle.symbols.${card.symbol}_short`)}</span>
      </span>

      {/* Stepper */}
      <Stepper
        value={card.quantity}
        onChange={(v) => onChange({ ...card, quantity: v })}
        label={t(`battle.symbols.${card.symbol}`)}
        min={0}
        max={20}
        displayAriaLabel={`${t(`battle.symbols.${card.symbol}`)} ${t('battle.quantity')}: ${card.quantity}`}
      />
    </div>
  );
}
