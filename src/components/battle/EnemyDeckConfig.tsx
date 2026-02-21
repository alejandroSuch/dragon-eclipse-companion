import { useTranslation } from 'react-i18next';
import type { EnemyCardConfig } from '@/types';
import CardTypeRow from './CardTypeRow';

interface EnemyDeckConfigProps {
  cards: EnemyCardConfig[];
  onChange: (cards: EnemyCardConfig[]) => void;
}

export default function EnemyDeckConfig({ cards, onChange }: EnemyDeckConfigProps) {
  const { t } = useTranslation();

  const totalCards = cards.reduce((sum, c) => sum + c.quantity, 0);

  const handleChangeCard = (index: number, updated: EnemyCardConfig) => {
    const next = [...cards];
    next[index] = updated;
    onChange(next);
  };

  return (
    <div className="space-y-3">
      <div className="space-y-2">
        {cards.map((card, index) => (
          <CardTypeRow
            key={card.id}
            card={card}
            onChange={(updated) => handleChangeCard(index, updated)}
          />
        ))}
      </div>

      <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">
        {t('battle.total_cards', { count: totalCards })}
      </p>
    </div>
  );
}
