import { useTranslation } from 'react-i18next';
import type { CombatResult } from '@/types';

const BADGE_CLASSES: Record<CombatResult, string> = {
  victory: 'bg-green-100 text-green-800',
  defeat: 'bg-red-100 text-red-800',
  tamed: 'bg-blue-100 text-blue-800',
};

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
