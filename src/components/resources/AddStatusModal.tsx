import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { Status } from '@/types';

interface AddStatusModalProps {
  isOpen: boolean;
  status?: Status; // Pre-filled for edit mode
  onSave: (data: Omit<Status, 'id' | 'createdAt'>) => void;
  onClose: () => void;
}

export default function AddStatusModal({
  isOpen,
  status,
  onSave,
  onClose,
}: AddStatusModalProps) {
  const { t } = useTranslation();
  const isEdit = Boolean(status);

  const [name, setName] = useState('');
  const [maxParts, setMaxParts] = useState('1');
  const [nameError, setNameError] = useState('');

  // Sync form when modal opens or status changes
  useEffect(() => {
    if (isOpen) {
      setName(status?.name ?? '');
      setMaxParts(String(status?.maxParts ?? 1));
      setNameError('');
    }
  }, [isOpen, status]);

  if (!isOpen) return null;

  const parsedMax = parseInt(maxParts, 10);
  const validMax = !isNaN(parsedMax) && parsedMax >= 1;

  const handleSave = () => {
    const trimmedName = name.trim();
    if (!trimmedName) {
      setNameError(t('validation.required'));
      return;
    }
    onSave({
      name: trimmedName,
      maxParts: validMax ? parsedMax : 1,
      completedParts: status?.completedParts ?? [],
    });
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 dark:bg-black/70"
      role="dialog"
      aria-modal="true"
      aria-labelledby="status-modal-title"
      onKeyDown={handleKeyDown}
    >
      <div className="bg-white dark:bg-dark-surface border dark:border-white/10 rounded-xl shadow-2xl w-full max-w-sm mx-4 p-6 space-y-4">
        <h2 id="status-modal-title" className="text-lg font-bold text-gray-900 dark:text-gray-100">
          {isEdit ? t('resources.edit_status') : t('resources.add_status')}
        </h2>

        {/* Status Name */}
        <div>
          <label htmlFor="status-name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('resources.status_name')} *
          </label>
          <input
            id="status-name"
            type="text"
            value={name}
            onChange={(e) => {
              setName(e.target.value.slice(0, 50));
              setNameError('');
            }}
            placeholder={t('resources.status_name')}
            maxLength={50}
            autoFocus
            className={`w-full border rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-neon-cyan bg-white dark:bg-dark-bg text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600 ${
              nameError ? 'border-red-500 dark:border-red-500' : 'border-gray-300 dark:border-white/20'
            }`}
            aria-describedby={nameError ? 'name-error' : undefined}
          />
          <div className="flex justify-between mt-1">
            {nameError ? (
              <span id="name-error" className="text-xs text-red-600 dark:text-red-400">{nameError}</span>
            ) : (
              <span />
            )}
            <span className="text-xs text-gray-400 dark:text-gray-500">{name.length}/50</span>
          </div>
        </div>

        {/* Max Parts */}
        <div>
          <label htmlFor="status-max-parts" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
            {t('resources.max_parts')}
          </label>
          <input
            id="status-max-parts"
            type="number"
            value={maxParts}
            onChange={(e) => setMaxParts(e.target.value)}
            min={1}
            max={999}
            className="w-full border border-gray-300 dark:border-white/20 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-neon-cyan bg-white dark:bg-dark-bg text-gray-900 dark:text-gray-100"
          />
        </div>

        {/* Buttons */}
        <div className="flex gap-3 pt-1">
          <button
            onClick={onClose}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-white/20 rounded-lg font-medium text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-white/10 transition-colors min-h-[44px]"
          >
            {t('common.cancel')}
          </button>
          <button
            onClick={handleSave}
            className="flex-1 px-4 py-2 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors min-h-[44px]"
          >
            {t('common.save')}
          </button>
        </div>
      </div>
    </div>
  );
}
