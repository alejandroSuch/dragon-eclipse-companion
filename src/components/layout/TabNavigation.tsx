import { useTranslation } from 'react-i18next';
import { TabId } from '@/types/navigation';
import { useState, useEffect } from 'react';

interface TabNavigationProps {
  activeTab: TabId;
  onTabChange: (tab: TabId) => void;
  onNewGame?: () => void;
  onNewScenario?: () => void;
}

const tabs: TabId[] = ['exploration', 'mystlings', 'battle', 'resources', 'history', 'inventory'];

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
      <div className="lg:hidden flex items-center h-12 bg-white border-b px-4">
        <button
          onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
          className="min-w-[44px] min-h-[44px] p-2 hover:bg-gray-100 rounded"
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
        <span className="ml-4 font-medium truncate">{t(`navigation.${activeTab}`)}</span>
      </div>

      {/* Mobile drawer */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
          onClick={() => setIsMobileMenuOpen(false)}
        >
          <nav
            className="absolute left-0 top-0 bottom-0 w-64 bg-white shadow-xl overflow-y-auto"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 flex justify-between items-center border-b">
              <span className="font-bold text-lg text-primary">{t('common.app_name')}</span>
              <button
                onClick={() => setIsMobileMenuOpen(false)}
                className="min-w-[44px] min-h-[44px] p-2 hover:bg-gray-100 rounded"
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
            <div className="p-4 border-b bg-gray-50 space-y-2 md:hidden">
              {onNewGame && (
                <button
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    onNewGame();
                  }}
                  className="w-full px-4 py-3 bg-primary text-white rounded hover:bg-primary-hover transition-all min-h-[44px] text-left font-medium"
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
                  className="w-full px-4 py-3 bg-primary text-white rounded hover:bg-primary-hover transition-all min-h-[44px] text-left font-medium"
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
                        ? 'bg-primary-light text-white font-medium'
                        : 'text-gray-700 hover:bg-gray-100'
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
      <nav className="hidden lg:flex h-12 bg-white border-b overflow-x-auto" role="tablist">
        {tabs.map((tab, index) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            onKeyDown={(e) => handleKeyDown(e, tab, index)}
            className={`px-6 py-3 min-h-[44px] min-w-[120px] whitespace-nowrap transition-all ${
              activeTab === tab
                ? 'text-primary font-medium border-b-2 border-primary'
                : 'text-gray-600 hover:text-gray-900'
            }`}
            role="tab"
            aria-selected={activeTab === tab}
            tabIndex={activeTab === tab ? 0 : -1}
          >
            {t(`navigation.${tab}`)}
          </button>
        ))}
      </nav>

      {/* Tablet scrollable tabs */}
      <nav className="hidden sm:flex lg:hidden h-12 bg-white border-b overflow-x-auto" role="tablist">
        {tabs.map((tab, index) => (
          <button
            key={tab}
            onClick={() => onTabChange(tab)}
            onKeyDown={(e) => handleKeyDown(e, tab, index)}
            className={`px-6 py-3 min-h-[44px] min-w-[120px] whitespace-nowrap transition-all ${
              activeTab === tab
                ? 'text-primary font-medium border-b-2 border-primary'
                : 'text-gray-600 hover:text-gray-900'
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


