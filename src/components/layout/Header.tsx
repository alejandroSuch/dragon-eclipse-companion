import { useTranslation } from 'react-i18next';
import { useGameStore } from '@/stores';
import LanguageSelector from '@/components/common/LanguageSelector';

interface HeaderProps {
  onNewGame: () => void;
  onNewScenario: () => void;
}

export default function Header({ onNewGame, onNewScenario }: HeaderProps) {
  const { t } = useTranslation();
  const currentScenario = useGameStore((state) => state.meta.currentScenario);

  return (
    <header className="h-16 bg-white shadow-md flex items-center justify-between px-3 sm:px-4">
      {/* Title - responsive text size */}
      <div className="flex flex-col">
        <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-primary truncate">
          {t('common.app_name')}
        </h1>
        {currentScenario !== null && currentScenario > 0 && (
          <span className="text-xs sm:text-sm text-gray-600">
            Scenario #{currentScenario}
          </span>
        )}
      </div>

      {/* Actions - hide buttons on mobile, show on tablet+ */}
      <div className="flex gap-2 sm:gap-3 items-center">
        <LanguageSelector />

        {/* Buttons hidden on mobile, visible on tablet and up */}
        <button
          onClick={onNewGame}
          className="hidden md:inline-flex px-3 lg:px-4 py-2 bg-primary text-white rounded hover:bg-primary-hover transition-all min-h-[44px] min-w-[44px] text-sm lg:text-base whitespace-nowrap"
          aria-label={t('actions.new_game')}
        >
          {t('actions.new_game')}
        </button>
        <button
          onClick={onNewScenario}
          className="hidden md:inline-flex px-3 lg:px-4 py-2 bg-primary text-white rounded hover:bg-primary-hover transition-all min-h-[44px] min-w-[44px] text-sm lg:text-base whitespace-nowrap"
          aria-label={t('actions.new_scenario')}
        >
          {t('actions.new_scenario')}
        </button>
      </div>
    </header>
  );
}

