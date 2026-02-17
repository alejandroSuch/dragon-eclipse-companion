import { useState, useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import type { Mystling, MystlingElement } from '@/types';

interface MystlingFormModalProps {
  isOpen: boolean;
  mystling?: Mystling;
  onSave: (data: Omit<Mystling, 'id'>) => void;
  onClose: () => void;
}

const ELEMENT_ICONS: Record<MystlingElement, string> = {
  fire: '🔥',
  water: '💧',
  earth: '🌍',
  air: '🌬️',
  dark: '🌑',
  light: '☀️',
};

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
      className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg p-6 max-w-md w-full shadow-xl"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-labelledby="mystling-form-title"
      >
        <h2 id="mystling-form-title" className="text-xl font-bold mb-4">
          {mystling ? t('mystlings.edit_mystling') : t('mystlings.add_mystling')}
        </h2>

        <div className="space-y-4">
          {/* Name Field */}
          <div>
            <label
              htmlFor="name"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              {t('mystlings.name')} <span className="text-red-500">*</span>
            </label>
            <input
              id="name"
              type="text"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) {
                  setErrors({ ...errors, name: undefined });
                }
              }}
              maxLength={50}
              className={`
                w-full px-3 py-2 border rounded-md
                ${errors.name ? 'border-red-500' : 'border-gray-300'}
                focus:outline-none focus:ring-2 focus:ring-primary
              `}
              aria-invalid={!!errors.name}
              aria-describedby={errors.name ? 'name-error' : undefined}
            />
            {errors.name && (
              <p id="name-error" className="text-red-500 text-sm mt-1">
                {errors.name}
              </p>
            )}
            <p className="text-sm text-gray-500 mt-1">
              {name.length}/50
            </p>
          </div>

          {/* Max Health Field */}
          <div>
            <label
              htmlFor="maxHealth"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              {t('mystlings.max_health')} <span className="text-red-500">*</span>
            </label>
            <input
              id="maxHealth"
              type="number"
              value={maxHealth}
              onChange={(e) => {
                const value = parseInt(e.target.value, 10);
                if (!isNaN(value)) {
                  setMaxHealth(value);
                  if (errors.maxHealth) {
                    setErrors({ ...errors, maxHealth: undefined });
                  }
                }
              }}
              min={1}
              max={99}
              className={`
                w-full px-3 py-2 border rounded-md
                ${errors.maxHealth ? 'border-red-500' : 'border-gray-300'}
                focus:outline-none focus:ring-2 focus:ring-primary
              `}
              aria-invalid={!!errors.maxHealth}
              aria-describedby={errors.maxHealth ? 'maxHealth-error' : undefined}
            />
            {errors.maxHealth && (
              <p id="maxHealth-error" className="text-red-500 text-sm mt-1">
                {errors.maxHealth}
              </p>
            )}
            <p className="text-sm text-gray-500 mt-1">1-99</p>
          </div>

          {/* Element Dropdown */}
          <div>
            <label
              htmlFor="element"
              className="block text-sm font-medium text-gray-700 mb-1"
            >
              {t('mystlings.element')} <span className="text-red-500">*</span>
            </label>
            <select
              id="element"
              value={element}
              onChange={(e) => setElement(e.target.value as MystlingElement)}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary"
            >
              {Object.entries(ELEMENT_ICONS).map(([key, icon]) => (
                <option key={key} value={key}>
                  {icon} {t(`mystlings.elements.${key}`)}
                </option>
              ))}
            </select>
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
