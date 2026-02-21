import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import type { CombatRecord, CombatResult } from '@/types';

const RESULT_CONFIG: Record<CombatResult, { display: string; bg: string; text: string }> = {
  victory: { display: 'history.result_victory_display', bg: 'bg-green-50',  text: 'text-green-800' },
  defeat:  { display: 'history.result_defeat_display',  bg: 'bg-red-50',    text: 'text-red-800'   },
  tamed:   { display: 'history.result_tamed_display',   bg: 'bg-blue-50',   text: 'text-blue-800'  },
};

const MAX_NOTES = 500;

interface CombatDetailsModalProps {
  isOpen: boolean;
  combat: CombatRecord | null;
  onClose: () => void;
  onUpdateNotes: (id: string, notes: string) => void;
  onDelete: (id: string) => void;
}

function formatDetailDate(timestamp: number, locale: string): string {
  return new Intl.DateTimeFormat(locale, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(new Date(timestamp));
}

export default function CombatDetailsModal({
  isOpen,
  combat,
  onClose,
  onUpdateNotes,
  onDelete,
}: CombatDetailsModalProps) {
  const { t, i18n } = useTranslation();
  const [isEditingNotes, setIsEditingNotes] = useState(false);
  const [notesValue, setNotesValue] = useState('');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (isOpen && combat) {
      setNotesValue(combat.notes);
      setIsEditingNotes(false);
      setShowDeleteConfirm(false);
      setTimeout(() => closeButtonRef.current?.focus(), 50);
    }
  }, [isOpen, combat]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, onClose]);

  if (!isOpen || !combat) return null;

  const cfg = RESULT_CONFIG[combat.result];

  const handleSaveNotes = () => {
    onUpdateNotes(combat.id, notesValue);
    setIsEditingNotes(false);
  };

  const handleCancelNotes = () => {
    setNotesValue(combat.notes);
    setIsEditingNotes(false);
  };

  const handleDelete = () => {
    onDelete(combat.id);
    onClose();
  };

  const handleOverlayClick = (e: React.MouseEvent) => {
    if (e.target === e.currentTarget) onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="combat-details-title"
      onClick={handleOverlayClick}
    >
      <div className="bg-white dark:bg-dark-surface rounded-xl shadow-2xl w-full max-w-md flex flex-col max-h-[90vh] border dark:border-white/10">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 dark:border-white/10 shrink-0">
          <h2 id="combat-details-title" className="text-lg font-bold text-gray-900 dark:text-gray-100">
            {t('history.combat_details')}
          </h2>
          <button
            ref={closeButtonRef}
            onClick={onClose}
            className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 transition-colors rounded-lg p-1 focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label={t('common.close')}
          >
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        {/* Scrollable body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Large result banner */}
          <div className={`rounded-xl py-4 text-center ${cfg.bg}`}>
            <span className={`text-2xl font-extrabold tracking-wide ${cfg.text}`}>
              {t(cfg.display)}
            </span>
          </div>

          {/* Enemy name */}
          <p className="text-2xl font-bold text-gray-900 dark:text-gray-100 text-center">
            {combat.enemyName || '—'}
          </p>

          {/* Details */}
          <dl className="space-y-2 text-sm">
            <div className="flex gap-2">
              <dt className="font-medium text-gray-500 dark:text-gray-400 w-24 shrink-0">{t('history.detail_date')}</dt>
              <dd className="text-gray-800 dark:text-gray-200">{formatDetailDate(combat.timestamp, i18n.language)}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="font-medium text-gray-500 dark:text-gray-400 w-24 shrink-0">{t('history.detail_mystling')}</dt>
              <dd className="text-gray-800 dark:text-gray-200">{combat.playerMystling}</dd>
            </div>
            <div className="flex gap-2">
              <dt className="font-medium text-gray-500 dark:text-gray-400 w-24 shrink-0">{t('history.detail_scenario')}</dt>
              <dd className="text-gray-800 dark:text-gray-200">#{combat.scenario}</dd>
            </div>
          </dl>

          {/* Notes section */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-500 dark:text-gray-400">{t('history.detail_notes')}</span>
              {!isEditingNotes && (
                <button
                  onClick={() => setIsEditingNotes(true)}
                  className="text-xs text-primary hover:underline font-medium"
                >
                  {t('history.edit_notes')}
                </button>
              )}
              {isEditingNotes && (
                <div className="flex gap-2">
                  <button
                    onClick={handleSaveNotes}
                    className="text-xs bg-primary text-white px-2.5 py-1 rounded-md font-medium hover:bg-primary-hover transition-colors"
                  >
                    {t('history.save_notes')}
                  </button>
                  <button
                    onClick={handleCancelNotes}
                    className="text-xs border border-gray-300 dark:border-white/20 dark:text-gray-200 dark:hover:bg-white/10 px-2.5 py-1 rounded-md font-medium hover:bg-gray-50 transition-colors"
                  >
                    {t('common.cancel')}
                  </button>
                </div>
              )}
            </div>

            {isEditingNotes ? (
              <div>
                <textarea
                  value={notesValue}
                  onChange={(e) => setNotesValue(e.target.value.slice(0, MAX_NOTES))}
                  rows={4}
                  autoFocus
                  className="w-full border border-gray-300 dark:border-white/20 dark:bg-dark-bg dark:text-gray-100 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary resize-none"
                />
                <div className="flex justify-end mt-1">
                  <span className={`text-xs ${notesValue.length >= MAX_NOTES - 50 ? 'text-red-500' : 'text-gray-400 dark:text-gray-500'}`}>
                    {notesValue.length}/{MAX_NOTES}
                  </span>
                </div>
              </div>
            ) : (
              <div className="bg-gray-50 dark:bg-dark-bg rounded-lg px-3 py-2 text-sm text-gray-700 dark:text-gray-300 min-h-[60px] max-h-[140px] overflow-y-auto whitespace-pre-wrap">
                {combat.notes || <span className="text-gray-400 dark:text-gray-500 italic">—</span>}
              </div>
            )}
          </div>

          {/* Delete confirmation inline */}
          {showDeleteConfirm && (
            <div className="rounded-lg border border-red-200 dark:border-red-800 bg-red-50 dark:bg-red-900/20 p-4 space-y-3">
              <p className="text-sm text-red-800 dark:text-red-300 font-medium text-center">
                {t('history.delete_record_confirm')}
              </p>
              <div className="flex gap-2">
                <button
                  onClick={() => setShowDeleteConfirm(false)}
                  className="flex-1 px-3 py-2 border border-gray-300 dark:border-white/20 text-gray-700 dark:text-gray-200 hover:bg-white dark:hover:bg-white/10 rounded-lg text-sm font-medium transition-colors"
                >
                  {t('common.cancel')}
                </button>
                <button
                  onClick={handleDelete}
                  className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg text-sm font-medium hover:bg-red-700 transition-colors"
                >
                  {t('common.delete')}
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex gap-3 px-6 py-4 border-t border-gray-200 dark:border-white/10 shrink-0">
          {!showDeleteConfirm && (
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="px-4 py-2 text-sm font-medium text-red-600 border border-red-300 rounded-lg hover:bg-red-50 transition-colors"
            >
              {t('history.delete_record')}
            </button>
          )}
          <button
            onClick={onClose}
            aria-label={t('history.combat_details') + ' — ' + t('common.close')}
            className="ml-auto px-4 py-2 text-sm font-medium bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-200 rounded-lg hover:bg-gray-200 dark:hover:bg-white/20 transition-colors"
          >
            {t('common.close')}
          </button>
        </div>
      </div>
    </div>
  );
}
