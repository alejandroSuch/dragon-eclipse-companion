import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { Mystling, MystlingElement } from '@/types';
import { ELEMENT_EMOJIS } from '@/utils/elements';
import FormField from '@/components/common/FormField';
import { ChevronDownIcon } from '@/components/common/icons';
import { selectInput } from '@/utils/classes';

interface MystlingFormModalProps {
  isOpen: boolean;
  mystling?: Mystling;
  onSave: (data: Omit<Mystling, 'id'>) => void;
  onClose: () => void;
}

export default function MystlingFormModal({
  isOpen,
  mystling,
  onSave,
  onClose,
}: MystlingFormModalProps) {
  const { t } = useTranslation();
  const [name, setName] = useState('');
  const [maxHealth, setMaxHealth] = useState(20);
  const [element, setElement] = useState<MystlingElement>('fire');
  const [errors, setErrors] = useState<{ name?: string; maxHealth?: string }>({});
  const [hasAttemptedSave, setHasAttemptedSave] = useState(false);

  // Reset form when modal opens/closes or mystling changes
  useEffect(() => {
    if (isOpen) {
      if (mystling) {
        setName(mystling.name);
        setMaxHealth(mystling.maxHealth);
        setElement(mystling.element);
      } else {
        setName('');
        setMaxHealth(20);
        setElement('fire');
      }
      setErrors({});
      setHasAttemptedSave(false);
    }
  }, [isOpen, mystling]);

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

    if (!name.trim()) {
      newErrors.name = t('validation.required');
    } else if (name.length > 50) {
      newErrors.name = t('validation.max_length', { max: 50 });
    }

    if (maxHealth < 1) {
      newErrors.maxHealth = t('validation.min_value', { min: 1 });
    } else if (maxHealth > 99) {
      newErrors.maxHealth = t('validation.max_value', { max: 99 });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    setHasAttemptedSave(true);
    if (validate()) {
      onSave({
        name: name.trim(),
        maxHealth,
        currentHealth: mystling?.currentHealth ?? maxHealth,
        elementalCrystals: mystling?.elementalCrystals ?? 0,
        element,
        isActive: mystling?.isActive ?? false,
      });
      onClose();
    }
  };

  // Validate in real-time to enable/disable Save button
  const isNameValid = name.trim() !== '' && name.length <= 50;
  const isHealthValid = maxHealth >= 1 && maxHealth <= 99;
  const isValid = isNameValid && isHealthValid;

  // Show validation errors if user has typed something invalid
  const showNameError = name.trim() !== '' && !isNameValid;
  const showHealthError = maxHealth < 1 || maxHealth > 99;

  // Show validation errors in real-time after first save attempt OR if user typed something invalid
  useEffect(() => {
    if (hasAttemptedSave || showNameError || showHealthError) {
      validate();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [name, maxHealth, hasAttemptedSave]);

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 bg-black/60 dark:bg-black/75 backdrop-blur-sm flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white dark:bg-dark-surface rounded-lg p-6 max-w-md w-full shadow-xl dark:border dark:border-white/10"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="mystling-form-title"
      >
        <h2 id="mystling-form-title" className="text-xl font-bold mb-4 text-gray-900 dark:text-gray-100">
          {mystling ? t('mystlings.edit_mystling') : t('mystlings.add_mystling')}
        </h2>

        <div className="space-y-4">
          {/* Name Field */}
          <FormField
            id="name"
            label={t('mystlings.name')}
            required
            type="text"
            value={name}
            onChange={(value) => {
              setName(value);
              if (errors.name) {
                setErrors({ ...errors, name: undefined });
              }
            }}
            maxLength={50}
            error={errors.name}
            showCharCount
          />

          {/* Max Health Field */}
          <FormField
            id="maxHealth"
            label={t('mystlings.max_health')}
            required
            type="number"
            value={maxHealth}
            onChange={(value) => {
              const parsed = parseInt(value, 10);
              if (!isNaN(parsed)) {
                setMaxHealth(parsed);
                if (errors.maxHealth) {
                  setErrors({ ...errors, maxHealth: undefined });
                }
              }
            }}
            min={1}
            max={99}
            error={errors.maxHealth}
            helpText="1-99"
          />

          {/* Element Dropdown */}
          <FormField id="element" label={t('mystlings.element')} required>
            <div className="relative">
              <select
                id="element"
                value={element}
                onChange={(e) => setElement(e.target.value as MystlingElement)}
                className={selectInput}
              >
                {Object.entries(ELEMENT_EMOJIS).map(([key, icon]) => (
                  <option key={key} value={key}>
                    {icon} {t(`mystlings.elements.${key}`)}
                  </option>
                ))}
              </select>
              <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400" />
            </div>
          </FormField>
        </div>

        {/* Buttons */}
        <div className="flex gap-3 justify-end mt-6">
          <button
            onClick={onClose}
            className="px-4 py-2 border border-gray-300 dark:border-white/20 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-100 dark:hover:bg-white/10 transition-all min-h-[44px] min-w-[44px]"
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
