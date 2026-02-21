import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { CombatResult } from '@/types';
import { RESULT_EMOJI, RESULT_BADGE_CLASSES } from '@/components/history/CombatResultBadge';

interface BattleEndModalProps {
  isOpen: boolean;
  detectedResult: CombatResult;
  enemyName: string;
  onSave: (result: CombatResult, notes: string) => void;
  onContinue: () => void;
}

const MAX_NOTES = 500;



export default function BattleEndModal({
  isOpen,
  detectedResult,
  enemyName,
  onSave,
  onContinue,
}: BattleEndModalProps) {
  const { t } = useTranslation();
  const [selectedResult, setSelectedResult] = useState<CombatResult>(detectedResult);
  const [notes, setNotes] = useState('');

  // Sync selectedResult when detectedResult changes (e.g., re-opened)
  useEffect(() => {
    setSelectedResult(detectedResult);
  }, [detectedResult]);

  // Reset notes when modal opens
  useEffect(() => {
    if (isOpen) {
      setNotes('');
    }
  }, [isOpen]);

  // Block Escape key dismissal per AC#5
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') e.preventDefault();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [isOpen]);

  if (!isOpen) return null;

  const badgeEmoji = RESULT_EMOJI[selectedResult];
  const badgeClasses = RESULT_BADGE_CLASSES[selectedResult];

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50"
      role="dialog"
      aria-modal="true"
      aria-labelledby="battle-end-title"
    >
      <div className="bg-white dark:bg-dark-surface dark:border dark:border-white/10 rounded-xl shadow-2xl w-full max-w-md mx-4 p-6 space-y-5">
        {/* Title */}
        <h2 id="battle-end-title" className="text-2xl font-bold text-center text-gray-900 dark:text-gray-100">
          {t('battle.battle_complete')}
        </h2>

        {/* Enemy name */}
        {enemyName && (
          <p className="text-center text-gray-500 dark:text-gray-400 text-sm -mt-3">{enemyName}</p>
        )}

        {/* Result Badge */}
        <div
          className={`text-center text-3xl font-bold py-4 rounded-lg border-2 ${badgeClasses}`}
          aria-live="polite"
        >
          {badgeEmoji} {t(`battle.${selectedResult}`)}
        </div>

        {/* Result Radio Buttons */}
        <div>
          <p className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">{t('battle.battle_result')}</p>
          <div className="flex gap-6">
            {(['victory', 'defeat', 'tamed'] as CombatResult[]).map((r) => (
              <label key={r} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="radio"
                  name="battle-result"
                  value={r}
                  checked={selectedResult === r}
                  onChange={() => setSelectedResult(r)}
                  className="accent-primary w-4 h-4"
                />
                <span className="text-sm font-medium capitalize text-gray-900 dark:text-gray-100">{t(`battle.${r}`)}</span>
              </label>
            ))}
          </div>
        </div>

        {/* Notes */}
        <div>
          <div className="flex justify-between mb-1">
            <label htmlFor="battle-notes" className="text-sm font-medium text-gray-700 dark:text-gray-300">
              {t('battle.notes')}
            </label>
            <span className="text-xs text-gray-400 dark:text-gray-500">
              {notes.length}/{MAX_NOTES}
            </span>
          </div>
          <textarea
            id="battle-notes"
            value={notes}
            onChange={(e) => setNotes(e.target.value.slice(0, MAX_NOTES))}
            placeholder={t('battle.notes_placeholder')}
            rows={3}
            className="w-full border border-gray-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-dark-bg text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600"
          />
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3 pt-1">
          <button
            onClick={onContinue}
            className="flex-1 px-4 py-3 border border-gray-300 dark:border-white/20 rounded-lg text-gray-700 dark:text-gray-200 font-medium hover:bg-gray-50 dark:hover:bg-white/10 transition-colors min-h-[44px]"
          >
            {t('battle.continue_fighting')}
          </button>
          <button
            onClick={() => onSave(selectedResult, notes)}
            className="flex-1 px-4 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors min-h-[44px]"
          >
            {t('battle.save_result')}
          </button>
        </div>
      </div>
    </div>
  );
}
