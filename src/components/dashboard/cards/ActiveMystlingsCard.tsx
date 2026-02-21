import { useTranslation } from 'react-i18next';
import type { Mystling } from '@/types';
import { ELEMENT_EMOJIS } from '@/utils/elements';
import GlassCard from '@/components/common/GlassCard';

interface ActiveMystlingsCardProps {
  mystlings: Mystling[];
}

export default function ActiveMystlingsCard({ mystlings }: ActiveMystlingsCardProps) {
  const { t } = useTranslation();

  const healthPct = (m: Mystling) => Math.round((m.currentHealth / m.maxHealth) * 100);
  const healthColor = (m: Mystling) => {
    const pct = healthPct(m);
    if (pct > 66) return 'bg-green-500 dark:bg-neon-green';
    if (pct > 33) return 'bg-yellow-500 dark:bg-yellow-400';
    return 'bg-red-500';
  };

  return (
    <GlassCard className="col-span-1 sm:col-span-2 p-5 flex flex-col gap-3">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg" aria-hidden="true">⚔️</span>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 text-base">
          {t('dashboard.active_mystlings')}
        </h3>
      </div>

      {mystlings.length === 0 ? (
        <p className="text-sm text-gray-500 dark:text-gray-500 text-center py-4">
          {t('dashboard.no_active_mystlings')}
        </p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1">
          {mystlings.map((m) => (
            <div
              key={m.id}
              className="rounded-xl bg-white/60 dark:bg-white/5 border border-gray-200 dark:border-white/10 p-3 flex flex-col gap-2"
            >
              <div className="flex items-center gap-2">
                <span className="text-xl">{ELEMENT_EMOJIS[m.element]}</span>
                <span className="font-bold text-gray-900 dark:text-gray-100 truncate">{m.name}</span>
              </div>
              {/* HP bar */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-gray-500 dark:text-gray-400">{t('dashboard.health')}</span>
                  <span className="text-xs font-medium text-gray-700 dark:text-gray-300">
                    {m.currentHealth}/{m.maxHealth}
                  </span>
                </div>
                <div className="h-1.5 bg-gray-200 dark:bg-white/10 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${healthColor(m)}`}
                    style={{ width: `${healthPct(m)}%` }}
                  />
                </div>
              </div>
              {/* Crystals */}
              <div className="flex items-center gap-1">
                <span className="text-xs text-gray-500 dark:text-gray-400">{t('dashboard.crystals')}:</span>
                <span className="text-xs font-medium text-blue-600 dark:text-neon-cyan">
                  {m.elementalCrystals}/10
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </GlassCard>
  );
}
