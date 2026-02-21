import { useTranslation } from 'react-i18next';
import type { CombatResult } from '@/types';

export const RESULT_EMOJI: Record<CombatResult, string> = {
  victory: '🎉',
  defeat: '💀',
  tamed: '❤️',
};

/** Badge/pill styles — used in CombatResultBadge and BattleEndModal */
export const RESULT_BADGE_CLASSES: Record<CombatResult, string> = {
  victory: 'bg-green-100 text-green-800 border-green-300 dark:bg-green-900/30 dark:text-green-300 dark:border-green-700',
  defeat:  'bg-red-100 text-red-800 border-red-300 dark:bg-red-900/30 dark:text-red-300 dark:border-red-700',
  tamed:   'bg-pink-100 text-pink-800 border-pink-300 dark:bg-pink-900/30 dark:text-pink-300 dark:border-pink-700',
};

/** Row/card background styles — used in RecentCombatsCard */
export const RESULT_ROW_CONFIG: Record<CombatResult, { color: string; bg: string }> = {
  victory: { color: 'text-green-600 dark:text-neon-green', bg: 'bg-green-50 dark:bg-neon-green/10' },
  defeat:  { color: 'text-red-600 dark:text-red-400',      bg: 'bg-red-50 dark:bg-red-900/20' },
  tamed:   { color: 'text-pink-600 dark:text-neon-pink',   bg: 'bg-pink-50 dark:bg-neon-pink/10' },
};

const BADGE_CLASSES = RESULT_BADGE_CLASSES;

interface CombatResultBadgeProps {
  result: CombatResult;
}

export default function CombatResultBadge({ result }: CombatResultBadgeProps) {
  const { t } = useTranslation();
  return (
    <span
      className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${BADGE_CLASSES[result]}`}
    >
      {t(`history.result_${result}`)}
    </span>
  );
}
