import { useTranslation } from 'react-i18next';

interface DeckExhaustedModalProps {
  onDismiss: () => void;
}

export default function DeckExhaustedModal({ onDismiss }: DeckExhaustedModalProps) {
  const { t } = useTranslation();

  return (
    <div
      className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-white dark:bg-dark-surface rounded-xl shadow-xl max-w-sm w-full p-6 space-y-4 border dark:border-white/10">
        <p className="text-orange-800 text-center font-medium">
          {t('battle.deck_exhausted_alert')}
        </p>
        <button
          onClick={onDismiss}
          className="w-full px-4 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors min-h-[44px]"
        >
          {t('battle.deck_exhausted_dismiss')}
        </button>
      </div>
    </div>
  );
}
