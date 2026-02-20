import { useTranslation } from 'react-i18next';
import type { CombatRecord } from '@/types';
import CombatResultBadge from './CombatResultBadge';

interface CombatHistoryRowProps {
  combat: CombatRecord;
  onClick: () => void;
}

function formatRowDate(timestamp: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export default function CombatHistoryRow({ combat, onClick }: CombatHistoryRowProps) {
  const { i18n } = useTranslation();
  const notes = combat.notes.length > 50
    ? `${combat.notes.slice(0, 50)}…`
    : combat.notes;

  return (
    <tr
      onClick={onClick}
      className="hover:bg-gray-50 cursor-pointer transition-colors"
    >
      <td className="px-4 py-3 text-sm text-gray-600 whitespace-nowrap">
        {formatRowDate(combat.timestamp, i18n.language)}
      </td>
      <td className="px-4 py-3 text-sm font-medium text-gray-900">
        {combat.enemyName || '—'}
      </td>
      <td className="px-4 py-3">
        <CombatResultBadge result={combat.result} />
      </td>
      <td className="px-4 py-3 text-sm text-gray-700">
        {combat.playerMystling}
      </td>
      <td className="px-4 py-3 text-sm text-gray-600 text-center">
        {combat.scenario}
      </td>
      <td className="px-4 py-3 text-sm text-gray-500 max-w-[180px] truncate">
        {notes}
      </td>
    </tr>
  );
}
