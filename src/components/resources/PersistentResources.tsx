import { useTranslation } from 'react-i18next';
import HealthCounter from '@/components/mystlings/HealthCounter';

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
    <div className="border-2 border-primary rounded-xl p-5 space-y-6">
      {/* Section Header */}
      <div className="flex items-center gap-2">
        <span className="text-lg" aria-hidden="true">🔒</span>
        <h3 className="font-semibold text-primary text-base">
          {t('resources.persistent')}
        </h3>
      </div>

      {/* Silver */}
      <div
        className={`rounded-lg p-4 transition-colors ${
          isSilverMax ? 'bg-amber-50 border border-amber-300' : 'bg-gray-50'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="font-medium text-gray-800">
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
          isEssenceMax ? 'bg-purple-50 border border-purple-300' : 'bg-gray-50'
        }`}
      >
        <div className="flex items-center justify-between mb-3">
          <span className="font-medium text-gray-800">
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
