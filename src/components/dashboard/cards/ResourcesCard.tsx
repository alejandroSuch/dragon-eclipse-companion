import { useTranslation } from 'react-i18next';
import GlassCard from '@/components/common/GlassCard';

interface ResourcesCardProps {
  silver: number;
  essence: number;
}

export default function ResourcesCard({ silver, essence }: ResourcesCardProps) {
  const { t } = useTranslation();

  return (
    <GlassCard className="col-span-1 p-5 flex flex-col gap-3">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg" aria-hidden="true">💎</span>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 text-base">
          {t('resources.persistent_label')}
        </h3>
      </div>

      <div className="flex flex-col gap-3 flex-1">
        {/* Silver */}
        <div className="rounded-xl bg-amber-50 dark:bg-amber-900/20 border border-amber-200 dark:border-amber-500/30 p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>💰</span>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {t('dashboard.silver')}
            </span>
          </div>
          <span className="text-xl font-black text-amber-600 dark:text-amber-400">
            {silver}/10
          </span>
        </div>

        {/* Essence */}
        <div className="rounded-xl bg-purple-50 dark:bg-purple-900/20 border border-purple-200 dark:border-neon-purple/30 p-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span>✨</span>
            <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {t('dashboard.essence')}
            </span>
          </div>
          <span className="text-xl font-black text-purple-600 dark:text-neon-purple">
            {essence}/6
          </span>
        </div>
      </div>
    </GlassCard>
  );
}
