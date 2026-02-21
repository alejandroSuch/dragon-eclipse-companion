import { useTranslation } from 'react-i18next';
import HealthCounter from '@/components/mystlings/HealthCounter';
import SectionHeader from '@/components/common/SectionHeader';

interface PersistentResourcesProps {
  silver: number;
  essence: number;
  onSilverChange: (value: number) => void;
  onEssenceChange: (value: number) => void;
}

const SILVER_MAX = 10;
const ESSENCE_MAX = 6;

export default function PersistentResources({
  silver,
  essence,
  onSilverChange,
  onEssenceChange,
}: PersistentResourcesProps) {
  const { t } = useTranslation();

  const isSilverMax = silver === SILVER_MAX;
  const isEssenceMax = essence === ESSENCE_MAX;

  return (
    <div className="border-2 border-primary dark:border-neon-cyan/50 rounded-xl p-5 space-y-6 bg-white dark:bg-dark-surface/50 transition-colors">
      {/* Section Header */}
      <SectionHeader
        icon="🔒"
        title={t('resources.persistent')}
        variant="featured"
      />

      {/* Silver */}
      <div
        className={`rounded-lg p-4 transition-colors ${
          isSilverMax ? 'bg-amber-50 dark:bg-amber-900/20 border border-amber-300 dark:border-amber-500/50' : 'bg-gray-50 dark:bg-dark-bg/50'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="font-medium text-gray-800 dark:text-gray-200">
            💰 {t('resources.silver')}
          </span>
          {isSilverMax && (
            <span className="text-xs font-bold bg-amber-400 text-amber-900 px-2 py-0.5 rounded-full">
              {t('resources.max_badge')}
            </span>
          )}
        </div>
        <HealthCounter
          label={t('resources.silver')}
          current={silver}
          max={SILVER_MAX}
          onChange={onSilverChange}
          showProgressBar={true}
          largeSteps={[0, 5]}
          progressBarColor="bg-amber-400"
        />
      </div>

      {/* Essence */}
      <div
        className={`rounded-lg p-4 transition-colors ${
          isEssenceMax ? 'bg-purple-50 dark:bg-purple-900/20 border border-purple-300 dark:border-neon-purple/50' : 'bg-gray-50 dark:bg-dark-bg/50'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="font-medium text-gray-800 dark:text-gray-200">
            ✨ {t('resources.essence')}
          </span>
          {isEssenceMax && (
            <span className="text-xs font-bold bg-purple-500 text-white px-2 py-0.5 rounded-full">
              {t('resources.max_badge')}
            </span>
          )}
        </div>
        <HealthCounter
          label={t('resources.essence')}
          current={essence}
          max={ESSENCE_MAX}
          onChange={onEssenceChange}
          showProgressBar={true}
          largeSteps={[]}
          progressBarColor="bg-purple-500"
        />
      </div>
    </div>
  );
}
