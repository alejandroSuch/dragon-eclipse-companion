import { useTranslation } from 'react-i18next';
import type { CombatRecord } from '@/types';
import GlassCard from '@/components/common/GlassCard';
import { RESULT_EMOJI, RESULT_ROW_CONFIG } from '@/components/history/CombatResultBadge';

interface RecentCombatsCardProps {
  combats: CombatRecord[];
}

export default function RecentCombatsCard({ combats }: RecentCombatsCardProps) {
  const { t } = useTranslation();

  return (
    <GlassCard className="col-span-1 p-5 flex flex-col gap-3">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg" aria-hidden="true">📜</span>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 text-base">
          {t('dashboard.recent_combats')}
        </h3>
      </div>

      {combats.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-500 text-center py-4">
          {t('dashboard.no_combats')}
        </p>
      ) : (
        <div className="flex flex-col gap-2 flex-1">
          {combats.map((c) => {
            const cfg = RESULT_ROW_CONFIG[c.result];
            return (
              <div
                key={c.id}
                className={`rounded-xl ${cfg.bg} border border-transparent dark:border-white/10 p-2.5 flex items-center gap-2`}
              >
                <span className="text-base">{RESULT_EMOJI[c.result]}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-800 dark:text-gray-200 truncate">
                    {c.enemyName || '—'}
                  </p>
                  <p className="text-xs text-gray-500 dark:text-gray-400 truncate">
                    {c.playerMystling}
                  </p>
                </div>
                <span className={`text-xs font-semibold ${cfg.color} uppercase`}>
                  {t(`history.result_${c.result}`)}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </GlassCard>
  );
}
