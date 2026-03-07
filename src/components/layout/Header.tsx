import { useTranslation } from 'react-i18next';
import { useGameStore } from '@/stores';
import LanguageSelector from '@/components/common/LanguageSelector';
import ThemeToggle from '@/components/common/ThemeToggle';

export default function Header() {
  const { t } = useTranslation();
  const currentScenario = useGameStore((state) => state.meta.currentScenario);

  return (
    <header className="relative z-30 h-16 bg-white dark:bg-dark-secondary/90 backdrop-blur-md shadow-md dark:shadow-dark-bg/50 dark:border-b dark:border-white/10 flex items-center justify-between px-3 sm:px-4 transition-colors duration-200">
      {/* Title */}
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
        <ThemeToggle />
        <LanguageSelector />
      </div>
    </header>
  );
}
