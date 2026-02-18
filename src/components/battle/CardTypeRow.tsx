import { useTranslation } from 'react-i18next';
import type { EnemyCardConfig, EnemyCardSymbol } from '@/types';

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

  const handleQuantityChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value);
    onChange({ ...card, quantity: isNaN(value) ? 0 : value });
  };

  return (
    <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
      {/* Symbol badge */}
      <span
        className={`inline-flex items-center gap-2 px-3 py-1.5 rounded-full text-sm font-semibold w-36 ${BADGE_STYLES[card.symbol]}`}
        aria-label={t(`battle.symbols.${card.symbol}`)}
      >
        <span>{SYMBOL_ICONS[card.symbol]}</span>
        <span>{t(`battle.symbols.${card.symbol}_short`)}</span>
      </span>

      {/* Quantity input */}
      <div className="flex items-center gap-2">
        <label
          className="text-sm text-gray-600 whitespace-nowrap"
          htmlFor={`quantity-${card.id}`}
        >
          {t('battle.quantity')}:
        </label>
        <input
          id={`quantity-${card.id}`}
          type="number"
          min={0}
          max={20}
          value={card.quantity}
          onChange={handleQuantityChange}
          className="w-16 px-2 py-1 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary text-center"
          aria-label={`${t(`battle.symbols.${card.symbol}`)} ${t('battle.quantity')}`}
        />
      </div>
    </div>
  );
}
