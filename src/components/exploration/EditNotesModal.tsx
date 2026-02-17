import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

interface EditNotesModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSave: (notes: string) => void;
  scriptId: string;
  currentNotes: string;
}

export default function EditNotesModal({
  isOpen,
  onClose,
  onSave,
  scriptId,
  currentNotes,
}: EditNotesModalProps) {
  const { t } = useTranslation();
  const [notes, setNotes] = useState(currentNotes);

  // Update notes when modal opens with new data
  useEffect(() => {
    if (isOpen) {
      setNotes(currentNotes);
    }
  }, [isOpen, currentNotes]);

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

  const handleSave = () => {
    onSave(notes.trim());
    onClose();
  };

  const characterCount = notes.length;
  const maxLength = 100;

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="edit-notes-title"
        aria-describedby="edit-notes-description"
      >
        <h2 id="edit-notes-title" className="text-xl font-bold mb-4">
          {t('exploration.edit_script')} {scriptId}
        </h2>

        {/* Script ID (read-only) */}
        <div className="mb-4">
          <label className="block text-sm font-medium text-gray-700 mb-1">
            {t('exploration.script_id')}
          </label>
          <div className="px-3 py-2 bg-gray-100 border border-gray-300 rounded-md text-gray-600">
            {scriptId}
          </div>
        </div>

        {/* Notes Field */}
        <div>
          <label
            htmlFor="edit-notes"
            className="block text-sm font-medium text-gray-700 mb-1"
          >
            {t('exploration.notes')}
          </label>
          <textarea
            id="edit-notes"
            value={notes}
            onChange={(e) => {
              const value = e.target.value;
              if (value.length <= maxLength) {
                setNotes(value);
              }
            }}
            placeholder={t('exploration.add_notes_placeholder')}
            rows={3}
            className="w-full px-3 py-2 border border-gray-300 rounded-md resize-none focus:outline-none focus:ring-2 focus:ring-primary"
            aria-describedby="edit-notes-counter"
            autoFocus
          />
          <div className="flex justify-between items-center mt-1">
            <span className="text-sm text-gray-500">
              {characterCount}/{maxLength}
            </span>
          </div>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 justify-end mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 rounded hover:bg-gray-100 transition-all min-h-[44px] min-w-[44px]"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={handleSave}
            className="px-4 py-2 bg-primary text-white rounded hover:bg-primary-hover transition-all min-h-[44px] min-w-[44px]"
          >
            {t('common.save')}
          </button>
        </div>
      </div>
    </div>
  );
}

