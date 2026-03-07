import { useState } from 'react';

interface StepperProps {
  value: number;
  onChange: (value: number) => void;
  label: string;
  min?: number;
  max?: number;
  step?: number;
  extraSteps?: number[];
  editable?: boolean;
  displayText?: string;
  displayAriaLabel?: string;
  disabled?: boolean;
  decreaseAriaLabel?: string;
  increaseAriaLabel?: string;
  className?: string;
}

const segBtn = [
  'h-9 flex items-center justify-center font-bold text-sm transition-colors',
  'border-r border-gray-300 dark:border-white/20',
  'text-gray-600 dark:text-gray-300',
  'hover:bg-gray-100 dark:hover:bg-white/10',
  'disabled:opacity-40 disabled:cursor-not-allowed',
].join(' ');

export default function Stepper({
  value,
  onChange,
  label,
  min = 0,
  max,
  step = 1,
  extraSteps,
  editable = false,
  displayText,
  displayAriaLabel,
  disabled = false,
  decreaseAriaLabel,
  increaseAriaLabel,
  className = '',
}: StepperProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const clamp = (v: number) => {
    let result = v;
    if (result < min) result = min;
    if (max !== undefined && result > max) result = max;
    return result;
  };

  const handleChange = (delta: number) => {
    if (disabled) return;
    onChange(clamp(value + delta));
  };

  const handleDisplayClick = () => {
    if (disabled || !editable) return;
    setInputValue(String(value));
    setIsEditing(true);
  };

  const handleInputSubmit = () => {
    const parsed = parseInt(inputValue, 10);
    if (!isNaN(parsed)) onChange(clamp(parsed));
    setIsEditing(false);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleInputSubmit();
    if (e.key === 'Escape') setIsEditing(false);
  };

  const atMin = value <= min;
  const atMax = max !== undefined && value >= max;
  const largeDecreaseStep = extraSteps?.[0];
  const largeIncreaseStep = extraSteps?.[1];

  return (
    <div
      className={`flex border border-gray-300 dark:border-white/20 rounded-lg overflow-hidden ${className}`}
      onClick={(e) => e.stopPropagation()}
    >
      {/* Large decrease */}
      {largeDecreaseStep !== undefined && (
        <button
          onClick={() => handleChange(largeDecreaseStep)}
          disabled={disabled || atMin}
          className={`${segBtn} w-12`}
          aria-label={`Decrease ${label} by ${Math.abs(largeDecreaseStep)}`}
        >
          {largeDecreaseStep}
        </button>
      )}

      {/* Decrease */}
      <button
        onClick={() => handleChange(-step)}
        disabled={disabled || atMin}
        className={`${segBtn} w-10`}
        aria-label={decreaseAriaLabel ?? `Decrease ${label} by ${step}`}
      >
        -{step}
      </button>

      {/* Value display / editable input */}
      {editable && isEditing ? (
        <input
          type="number"
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onBlur={handleInputSubmit}
          onKeyDown={handleInputKeyDown}
          min={min}
          max={max}
          autoFocus
          className="flex-1 min-w-[3rem] h-9 text-center text-sm font-bold border-r border-gray-300 dark:border-white/20 focus:outline-none focus:ring-2 focus:ring-inset focus:ring-primary dark:focus:ring-neon-cyan bg-white dark:bg-dark-surface text-gray-900 dark:text-gray-100"
          aria-label={`${label} value`}
        />
      ) : editable ? (
        <button
          onClick={handleDisplayClick}
          disabled={disabled}
          className="flex-1 min-w-[3rem] h-9 text-sm font-semibold border-r border-gray-300 dark:border-white/20 bg-white dark:bg-dark-surface text-gray-900 dark:text-gray-100 hover:bg-gray-50 dark:hover:bg-white/5 disabled:cursor-default transition-colors"
          aria-label={displayAriaLabel ?? `${label}: ${displayText ?? value}. Click to edit`}
        >
          {displayText ?? value}
        </button>
      ) : (
        <span
          className="flex-1 min-w-[3rem] h-9 text-sm font-semibold border-r border-gray-300 dark:border-white/20 bg-white dark:bg-dark-surface text-gray-900 dark:text-gray-100 flex items-center justify-center"
          aria-label={displayAriaLabel}
        >
          {displayText ?? value}
        </span>
      )}

      {/* Increase */}
      <button
        onClick={() => handleChange(step)}
        disabled={disabled || atMax}
        className={`${segBtn} ${largeIncreaseStep !== undefined ? '' : '!border-r-0'} w-10`}
        aria-label={increaseAriaLabel ?? `Increase ${label} by ${step}`}
      >
        +{step}
      </button>

      {/* Large increase */}
      {largeIncreaseStep !== undefined && (
        <button
          onClick={() => handleChange(largeIncreaseStep)}
          disabled={disabled || atMax}
          className={`${segBtn} w-12 !border-r-0`}
          aria-label={`Increase ${label} by ${largeIncreaseStep}`}
        >
          +{largeIncreaseStep}
        </button>
      )}
    </div>
  );
}
