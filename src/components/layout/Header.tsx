import { useTranslation } from 'react-i18next';
import { useGameStore } from '@/stores';
import LanguageSelector from '@/components/common/LanguageSelector';
import ThemeToggle from '@/components/common/ThemeToggle';
import { DownloadIcon, UploadIcon } from '@/components/common/icons';

interface HeaderProps {
  onNewGame: () => void;
  onNewScenario: () => void;
  onExport: () => void;
  onImport: () => void;
}

export default function Header({ onNewGame, onNewScenario, onExport, onImport }: HeaderProps) {
  const { t } = useTranslation();
  const currentScenario = useGameStore((state) => state.meta.currentScenario);

  return (
    <header className="relative z-30 h-16 bg-white dark:bg-dark-secondary/90 backdrop-blur-md shadow-md dark:shadow-dark-bg/50 dark:border-b dark:border-white/10 flex items-center justify-between px-3 sm:px-4 transition-colors duration-200">
      {/* Title - responsive text size */}
      <div className="flex flex-col">
        <h1 className="text-lg sm:text-xl md:text-2xl font-bold text-primary dark:text-neon-cyan truncate">
          {t('common.app_name')}
        </h1>
        {currentScenario !== null && currentScenario > 0 && (
          <span className="text-xs sm:text-sm text-gray-600 dark:text-gray-400">
            Scenario #{currentScenario}
          </span>
        )}
      </div>

      {/* Actions */}
      <div className="flex gap-2 sm:gap-3 items-center">
        {/* Export / Import icon buttons — desktop only (mobile: in hamburger menu) */}
        <div className="hidden lg:flex gap-2 items-center">
          <div className="relative group">
            <button
              onClick={onExport}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-neon-cyan hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
              aria-label={t('actions.export')}
            >
              <DownloadIcon className="h-4 w-4" />
            </button>
            <span className="pointer-events-none absolute top-full mt-1.5 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 dark:bg-dark-surface dark:border dark:border-white/20 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50">
              {t('actions.export')}
            </span>
          </div>
          <div className="relative group">
            <button
              onClick={onImport}
              className="w-9 h-9 flex items-center justify-center rounded-lg text-gray-500 dark:text-gray-400 hover:text-primary dark:hover:text-neon-cyan hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
              aria-label={t('actions.import')}
            >
              <UploadIcon className="h-4 w-4" />
            </button>
            <span className="pointer-events-none absolute top-full mt-1.5 left-1/2 -translate-x-1/2 px-2 py-1 bg-gray-800 dark:bg-dark-surface dark:border dark:border-white/20 text-white text-xs rounded whitespace-nowrap opacity-0 group-hover:opacity-100 transition-opacity duration-150 z-50">
              {t('actions.import')}
            </span>
          </div>
        </div>

        <ThemeToggle />
        <LanguageSelector />

        {/* Buttons hidden on mobile, visible on tablet and up */}
        <button
          onClick={onNewGame}
          className="hidden md:inline-flex px-3 lg:px-4 py-2 bg-primary dark:bg-neon-cyan/20 dark:border dark:border-neon-cyan/50 dark:text-neon-cyan text-white rounded hover:bg-primary-hover dark:hover:bg-neon-cyan/30 transition-all min-h-[44px] min-w-[44px] text-sm lg:text-base whitespace-nowrap"
          aria-label={t('actions.new_game')}
        >
          {t('actions.new_game')}
        </button>
        <button
          onClick={onNewScenario}
          className="hidden md:inline-flex px-3 lg:px-4 py-2 bg-primary dark:bg-neon-green/20 dark:border dark:border-neon-green/50 dark:text-neon-green text-white rounded hover:bg-primary-hover dark:hover:bg-neon-green/30 transition-all min-h-[44px] min-w-[44px] text-sm lg:text-base whitespace-nowrap"
          aria-label={t('actions.new_scenario')}
        >
          {t('actions.new_scenario')}
        </button>
      </div>
    </header>
  );
}
