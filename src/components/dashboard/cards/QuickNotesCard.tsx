import { useTranslation } from 'react-i18next';
import GlassCard from '@/components/common/GlassCard';

interface QuickNotesCardProps {
  notes: string;
}

export default function QuickNotesCard({ notes }: QuickNotesCardProps) {
  const { t } = useTranslation();

  return (
    <GlassCard className="col-span-1 sm:col-span-2 lg:col-span-3 p-5 flex flex-col gap-2">
      <div className="flex items-center gap-2 mb-1">
        <span className="text-lg" aria-hidden="true">📝</span>
        <h3 className="font-semibold text-gray-700 dark:text-gray-200 text-base">
          {t('dashboard.quick_notes')}
        </h3>
      </div>

      <div className="flex-1 rounded-xl bg-white/60 dark:bg-white/5 border border-gray-200 dark:border-white/10 p-3 min-h-[80px]">
        {notes ? (
          <p className="text-sm text-gray-700 dark:text-gray-300 whitespace-pre-wrap line-clamp-4">
            {notes}
          </p>
        ) : (
          <p className="text-sm text-gray-400 dark:text-gray-600 italic">
            {t('dashboard.no_notes')}
          </p>
        )}
      </div>
    </GlassCard>
  );
}
