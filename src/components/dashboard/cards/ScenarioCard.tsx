import { useTranslation } from 'react-i18next';
import type { ScriptNode } from '@/types';
import GlassCard from '@/components/common/GlassCard';

interface ScenarioCardProps {
  currentScenario: number | null;
  latestScript: ScriptNode | null;
}

export default function ScenarioCard({ currentScenario, latestScript }: ScenarioCardProps) {
  const { t } = useTranslation();

  return (
    <GlassCard className="col-span-1 sm:col-span-2 p-5 flex flex-col gap-2">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg" aria-hidden="true">🗺️</span>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 text-base">
          {t('dashboard.scenario')}
        </h3>
      </div>

      <div className="flex flex-col gap-3 flex-1">
        {/* Scenario number */}
        <div className="rounded-xl bg-white/60 dark:bg-white/5 border border-gray-200 dark:border-white/10 p-3 flex items-center gap-3">
          {currentScenario && currentScenario > 0 ? (
            <>
              <span className="text-3xl font-black text-neon-cyan dark:text-neon-cyan">
                #{currentScenario}
              </span>
              <span className="text-sm text-gray-600 dark:text-gray-400">{t('dashboard.scenario')}</span>
            </>
          ) : (
            <span className="text-sm text-gray-500 dark:text-gray-500">
              {t('dashboard.no_scenario')}
            </span>
          )}
        </div>

        {/* Latest script */}
        <div className="rounded-xl bg-white/60 dark:bg-white/5 border border-gray-200 dark:border-white/10 p-3">
          <p className="text-xs text-gray-500 dark:text-gray-500 mb-1">{t('dashboard.script')}</p>
          {latestScript ? (
            <>
              <span className="font-bold text-lg text-primary dark:text-neon-cyan">
                {latestScript.scriptId}
              </span>
              {latestScript.notes && (
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1 truncate">
                  {latestScript.notes}
                </p>
              )}
            </>
          ) : (
            <span className="text-sm text-gray-500 dark:text-gray-500">
              {t('dashboard.no_script')}
            </span>
          )}
        </div>
      </div>
    </GlassCard>
  );
}
