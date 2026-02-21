import { useTranslation } from 'react-i18next';
import { TabId } from '@/types/navigation';
import { useState, useEffect } from 'react';

interface TabNavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onNewGame?: () => void;
  onNewScenario?: () => void;
}

const tabs: TabId[] = ['dashboard', 'exploration', 'mystlings', 'battle', 'resources', 'history', 'inventory'];

export default function TabNavigation({ activeTab, onTabChange, onNewGame, onNewScenario }: TabNavigationProps) {
  const { t } = useTranslation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close mobile menu when tab changes
  useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [activeTab]);

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent, tab: TabId, index: number) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      onTabChange(tab);
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      onTabChange(tabs[index - 1]);
    } else if (e.key === 'ArrowRight' && index < tabs.length - 1) {
      e.preventDefault();
      onTabChange(tabs[index + 1]);
    }
  };

  return (
    <>
      {/* Mobile hamburger menu */}
      <div className="lg:hidden flex items-center h-12 bg-white dark:bg-dark-secondary border-b dark:border-white/10 px-4 transition-colors">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="min-w-[44px] min-h-[44px] p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded text-gray-700 dark:text-gray-300 transition-colors"
          aria-label="Toggle menu"
          aria-expanded={isMobileMenuOpen}
        >
          <svg
            className="w-6 h-6"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
          >
            {isMobileMenuOpen ? (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M6 18L18 6M6 6l12 12"
              />
            ) : (
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 6h16M4 12h16M4 18h16"
              />
            )}
          </svg>
        </button>
        <span className="ml-4 font-medium truncate text-gray-900 dark:text-gray-100">{t(`navigation.${activeTab}`)}</span>
      </div>

      {/* Mobile drawer */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-60 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <nav
            className="absolute left-0 top-0 bottom-0 w-64 bg-white dark:bg-dark-surface shadow-xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 flex justify-between items-center border-b dark:border-white/10">
              <span className="font-bold text-lg text-primary dark:text-neon-cyan">{t('common.app_name')}</span>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="min-w-[44px] min-h-[44px] p-2 hover:bg-gray-100 dark:hover:bg-white/10 rounded text-gray-700 dark:text-gray-300 transition-colors"
                aria-label="Close menu"
              >
                <svg
                  className="w-6 h-6"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M6 18L18 6M6 6l12 12"
                  />
                </svg>
              </button>
            </div>

            {/* Action buttons in mobile menu */}
            <div className="p-4 border-b dark:border-white/10 bg-gray-50 dark:bg-dark-bg/50 space-y-2 md:hidden">
              {onNewGame && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onNewGame();
                  }}
                  className="w-full px-4 py-3 bg-primary dark:bg-neon-cyan/20 dark:border dark:border-neon-cyan/50 dark:text-neon-cyan text-white rounded hover:bg-primary-hover dark:hover:bg-neon-cyan/30 transition-all min-h-[44px] text-left font-medium"
                >
                  {t('actions.new_game')}
                </button>
              )}
              {onNewScenario && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onNewScenario();
                  }}
                  className="w-full px-4 py-3 bg-primary dark:bg-neon-green/20 dark:border dark:border-neon-green/50 dark:text-neon-green text-white rounded hover:bg-primary-hover dark:hover:bg-neon-green/30 transition-all min-h-[44px] text-left font-medium"
                >
                  {t('actions.new_scenario')}
                </button>
              )}
            </div>

            {/* Navigation tabs */}
            <ul className="flex flex-col">
              {tabs.map((tab, index) => (
                <li key={tab}>
                  <button
                    onClick={() => onTabChange(tab)}
                    onKeyDown={(e) => handleKeyDown(e, tab, index)}
                    className={`w-full text-left px-6 py-4 min-h-[44px] transition-colors ${
                      activeTab === tab
                        ? 'bg-primary-light dark:bg-neon-cyan/20 dark:text-neon-cyan text-white font-medium'
                        : 'text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-white/10'
                    }`}
                    role="tab"
                    aria-selected={activeTab === tab}
                    tabIndex={activeTab === tab ? 0 : -1}
                  >
                    {t(`navigation.${tab}`)}
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </div>
      )}

      {/* Desktop/Tablet horizontal tabs */}
      <nav className="hidden lg:flex h-12 bg-white dark:bg-dark-secondary border-b dark:border-white/10 overflow-x-auto transition-colors" role="tablist">
        {tabs.map((tab, index) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            onKeyDown={(e) => handleKeyDown(e, tab, index)}
            className={`px-6 py-3 min-h-[44px] min-w-[120px] whitespace-nowrap transition-all ${
              activeTab === tab
                ? 'text-primary dark:text-neon-cyan font-medium border-b-2 border-primary dark:border-neon-cyan'
                : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-gray-200'
            }`}
            role="tab"
            aria-selected={activeTab === tab}
            tabIndex={activeTab === tab ? 0 : -1}
          >
            {t(`navigation.${tab}`)}
          </button>
        ))}
      </nav>

    </>
  );
}
