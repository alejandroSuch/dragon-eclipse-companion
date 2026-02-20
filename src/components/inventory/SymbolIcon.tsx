import { useTranslation } from 'react-i18next';
import type { EquipmentSymbol } from '@/types';

const SYMBOL_CONFIG: Record<EquipmentSymbol, { emoji: string }> = {
  light: { emoji: '🔦' },
  food: { emoji: '🍖' },
  gear: { emoji: '⚙️' },
  tools: { emoji: '🔧' },
};

interface SymbolIconProps {
  symbol: EquipmentSymbol;
  size?: 'sm' | 'md' | 'lg';
}

const SIZE_CLASSES = { sm: 'text-base', md: 'text-xl', lg: 'text-2xl' };

export default function SymbolIcon({ symbol, size = 'md' }: SymbolIconProps) {
  const { t } = useTranslation();
  const { emoji } = SYMBOL_CONFIG[symbol];
  const label = t(`inventory.symbol_${symbol}`);
  return (
    <span
      className={SIZE_CLASSES[size]}
      role="img"
      aria-label={label}
      title={label}
    >
      {emoji}
    </span>
  );
}

export { SYMBOL_CONFIG };
