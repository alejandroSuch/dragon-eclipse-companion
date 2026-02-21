import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface AddScriptModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (scriptId: string, decision: string) => void;
}

export default function AddScriptModal({ isOpen, onClose, onSave }: AddScriptModalProps) {
  const { t } = useTranslation();
  const [scriptId, setScriptId] = useState('');
  const [notes, setNotes] = useState('');
  const [errors, setErrors] = useState<{
    scriptId?: string;
  }>({});
  const [hasAttemptedSave, setHasAttemptedSave] = useState(false);

  // Reset form when modal opens
  useEffect(() => {
    if (isOpen) {
      setScriptId('');
      setNotes('');
      setErrors({});
      setHasAttemptedSave(false);
    }
  }, [isOpen]);

  // Handle ESC key
  useEffect(() => {
    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener('keydown', handleEscape);
    }

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
  }, [isOpen, onClose]);

  const validate = () => {
    const newErrors: typeof errors = {};

    if (!scriptId.trim()) {
      newErrors.scriptId = t('validation.required');
    } else if (!/^[A-Z]\d+$/.test(scriptId.trim())) {
      newErrors.scriptId = t('validation.script_id_pattern');
    }

    // Notes are optional, no validation needed

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    setHasAttemptedSave(true);
    if (validate()) {
      onSave(scriptId.trim(), notes.trim());
      onClose();
    }
  };

  const characterCount = notes.length;
  const maxLength = 100;

  // Validate in real-time to enable/disable Save button
  const isScriptIdValid = scriptId.trim() !== '' && /^[A-Z]\d+$/.test(scriptId.trim());
  const isValid = isScriptIdValid;

  // Show validation error if user has typed something invalid
  const showScriptIdError = scriptId.trim() !== '' && !isScriptIdValid;

  // Show validation errors in real-time after first save attempt OR if user typed something invalid
  useEffect(() => {
    if (hasAttemptedSave || showScriptIdError) {
      validate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scriptId, hasAttemptedSave]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/50 dark:bg-black/70 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-dark-surface rounded-lg p-6 max-w-md w-full shadow-xl border dark:border-white/10"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="add-script-title"
        aria-describedby="add-script-description"
      >
        <h2 id="add-script-title" className="text-xl font-bold mb-4 dark:text-gray-100">
          {t('exploration.add_script')}
        </h2>

        <div className="space-y-4">
          {/* Script ID Field */}
          <div>
            <label
              htmlFor="scriptId"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {t('exploration.script_id')} <span className="text-red-500">*</span>
            </label>
            <input
              id="scriptId"
              type="text"
              value={scriptId}
              onChange={(e) => {
                setScriptId(e.target.value.toUpperCase());
                // Clear error when user types
                if (errors.scriptId) {
                  setErrors({ ...errors, scriptId: undefined });
                }
              }}
              placeholder="e.g., A15, B32"
              className={`
                w-full px-3 py-2 border rounded-md dark:bg-dark-bg dark:text-gray-100
                ${errors.scriptId ? 'border-red-500' : 'border-gray-300 dark:border-white/20'}
                focus:outline-none focus:ring-2 focus:ring-primary
              `}
              aria-invalid={!!errors.scriptId}
              aria-describedby={errors.scriptId ? 'scriptId-error' : undefined}
            />
            {errors.scriptId && (
              <p id="scriptId-error" className="text-red-500 text-sm mt-1">
                {errors.scriptId}
              </p>
            )}
          </div>

          {/* Notes Field (Optional) */}
          <div>
            <label
              htmlFor="notes"
              className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1"
            >
              {t('exploration.notes')}
            </label>
            <textarea
              id="notes"
              value={notes}
              onChange={(e) => {
                const value = e.target.value;
                if (value.length <= maxLength) {
                  setNotes(value);
                }
              }}
              placeholder={t('exploration.add_notes_placeholder')}
              rows={3}
              className="w-full px-3 py-2 border border-gray-300 dark:border-white/20 dark:bg-dark-bg dark:text-gray-100 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
              aria-describedby="notes-counter"
            />
            <div className="flex justify-between items-center mt-1">
              <span className="text-sm text-gray-500 dark:text-gray-400">
                {characterCount}/{maxLength}
              </span>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 justify-end mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 dark:border-white/20 dark:text-gray-200 dark:hover:bg-white/10 rounded hover:bg-gray-100 transition-all min-h-[44px] min-w-[44px]"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={handleSave}
            className={`
              px-4 py-2 rounded transition-all min-h-[44px] min-w-[44px]
              ${isValid
                ? 'bg-primary text-white hover:bg-primary-hover cursor-pointer'
                : 'bg-gray-300 text-gray-500 cursor-pointer'
              }
            `}
          >
            {t('common.save')}
          </button>
        </div>
      </div>
    </div>
  );
}
