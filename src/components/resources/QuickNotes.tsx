import { useState, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useDebounce } from '@/hooks';

const MAX_LENGTH = 5000;
const NEAR_LIMIT = 4900;

interface QuickNotesProps {
  notes: string;
  onChange: (notes: string) => void;
}

export default function QuickNotes({ notes, onChange }: QuickNotesProps) {
  const { t } = useTranslation();
  const [localNotes, setLocalNotes] = useState(notes);
  const [saveState, setSaveState] = useState<'idle' | 'saving' | 'saved'>('idle');
  const debouncedNotes = useDebounce(localNotes, 2000);

  const onChangeRef = useRef(onChange);
  useEffect(() => { onChangeRef.current = onChange; });
  const lastSavedRef = useRef(notes);

  // Sync when external value changes (e.g. game reset)
  useEffect(() => {
    setLocalNotes(notes);
    lastSavedRef.current = notes;
  }, [notes]);

  useEffect(() => {
    if (debouncedNotes === lastSavedRef.current) return;
    lastSavedRef.current = debouncedNotes;
    setSaveState('saving');
    onChangeRef.current(debouncedNotes);
    const timer = setTimeout(() => setSaveState('saved'), 500);
    return () => clearTimeout(timer);
  }, [debouncedNotes]);

  const nearLimit = localNotes.length >= NEAR_LIMIT;

  return (
    <div className="border-2 border-teal-400 dark:border-teal-600/60 rounded-xl p-5 space-y-3 bg-white dark:bg-dark-surface/50 transition-colors">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="text-lg" aria-hidden="true">📝</span>
          <h3 className="font-semibold text-teal-600 dark:text-teal-400 text-base">
            {t('resources.quick_notes')}
          </h3>
        </div>
        {saveState !== 'idle' && (
          <span
            className={`text-xs font-medium transition-colors ${
              saveState === 'saving' ? 'text-gray-400 dark:text-gray-500' : 'text-green-600 dark:text-neon-green'
            }`}
            aria-live="polite"
          >
            {saveState === 'saving' ? t('resources.saving') : t('resources.saved')}
          </span>
        )}
      </div>

      {/* Textarea */}
      <textarea
        value={localNotes}
        onChange={(e) => setLocalNotes(e.target.value.slice(0, MAX_LENGTH))}
        placeholder={t('resources.quick_notes_placeholder')}
        maxLength={MAX_LENGTH}
        rows={6}
        className="w-full border border-gray-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-teal-400 dark:focus:ring-teal-500 resize-y min-h-[150px] bg-white dark:bg-dark-bg text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600 transition-colors"
        aria-label={t('resources.quick_notes')}
      />

      {/* Character counter */}
      <div className="flex justify-end">
        <span className={`text-xs ${nearLimit ? 'text-red-500 font-medium' : 'text-gray-400 dark:text-gray-500'}`}>
          {localNotes.length} / {MAX_LENGTH}
        </span>
      </div>
    </div>
  );
}
