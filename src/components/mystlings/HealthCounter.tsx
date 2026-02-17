import { useState } from 'react';
import { useTranslation } from 'react-i18next';

interface HealthCounterProps {
  label: string;
  current: number;
  max: number;
  onChange: (value: number) => void;
  showProgressBar?: boolean;
  largeSteps?: number[];
  disabled?: boolean;
  progressBarColor?: string; // Fixed color for progress bar (overrides health colors)
}

export default function HealthCounter({
  label,
  current,
  max,
  onChange,
  showProgressBar = true,
  largeSteps = [-5, 5],
  disabled = false,
  progressBarColor,
}: HealthCounterProps) {
  const { t } = useTranslation();
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState(current.toString());

  const handleChange = (delta: number) => {
    if (disabled) return;
    const newValue = Math.max(0, Math.min(current + delta, max));
    onChange(newValue);
  };

  const getHealthColor = (): string => {
    // Use fixed color if provided
    if (progressBarColor) return progressBarColor;

    // Otherwise use health-based colors
    const percentage = (current / max) * 100;
    if (percentage > 60) return 'bg-green-600';
    if (percentage >= 30) return 'bg-yellow-500';
    return 'bg-red-600';
  };

  const handleDisplayClick = () => {
    if (disabled) return;
    setIsEditing(true);
    setInputValue(current.toString());
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setInputValue(e.target.value);
  };

  const handleInputSubmit = () => {
    const value = parseInt(inputValue, 10);
    if (!isNaN(value)) {
      const clampedValue = Math.max(0, Math.min(value, max));
      onChange(clampedValue);
      setIsEditing(false);
    } else {
      // Invalid input, revert to current value
      setInputValue(current.toString());
      setIsEditing(false);
    }
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      handleInputSubmit();
    } else if (e.key === 'Escape') {
      setInputValue(current.toString());
      setIsEditing(false);
    }
  };

  const handleInputBlur = () => {
    handleInputSubmit();
  };

  const percentage = (current / max) * 100;

  return (
    <div className="space-y-2">
      {/* Label */}
      <div className="flex justify-between items-center text-sm">
        <span className="text-gray-700 font-medium">{label}:</span>
      </div>

      {/* Buttons and Display */}
      <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
        {/* Large decrement button */}
        {largeSteps[0] && (
          <button
            onClick={() => handleChange(largeSteps[0])}
            disabled={disabled || current === 0}
            className="min-w-[44px] min-h-[44px] px-3 py-2 bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed rounded font-bold transition-colors"
            aria-label={`Decrease ${label} by ${Math.abs(largeSteps[0])}`}
          >
            {largeSteps[0]}
          </button>
        )}

        {/* Small decrement button */}
        <button
          onClick={() => handleChange(-1)}
          disabled={disabled || current === 0}
          className="min-w-[44px] min-h-[44px] px-3 py-2 bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed rounded font-bold transition-colors"
          aria-label={`Decrease ${label} by 1`}
        >
          -1
        </button>

        {/* Display / Input */}
        {isEditing ? (
          <input
            type="number"
            value={inputValue}
            onChange={handleInputChange}
            onKeyDown={handleInputKeyDown}
            onBlur={handleInputBlur}
            min={0}
            max={max}
            autoFocus
            className="flex-1 text-center text-xl font-bold px-3 py-2 border-2 border-primary rounded focus:outline-none focus:ring-2 focus:ring-primary"
            aria-label={`${label} value`}
          />
        ) : (
          <button
            onClick={handleDisplayClick}
            disabled={disabled}
            className="flex-1 text-xl font-bold px-3 py-2 bg-gray-100 hover:bg-gray-200 disabled:cursor-not-allowed rounded transition-colors"
            aria-label={`${label}: ${current} of ${max}. Click to edit`}
          >
            {current} / {max}
          </button>
        )}

        {/* Small increment button */}
        <button
          onClick={() => handleChange(1)}
          disabled={disabled || current === max}
          className="min-w-[44px] min-h-[44px] px-3 py-2 bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed rounded font-bold transition-colors"
          aria-label={`Increase ${label} by 1`}
        >
          +1
        </button>

        {/* Large increment button */}
        {largeSteps[1] && (
          <button
            onClick={() => handleChange(largeSteps[1])}
            disabled={disabled || current === max}
            className="min-w-[44px] min-h-[44px] px-3 py-2 bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed rounded font-bold transition-colors"
            aria-label={`Increase ${label} by ${largeSteps[1]}`}
          >
            +{largeSteps[1]}
          </button>
        )}
      </div>

      {/* Progress Bar */}
      {showProgressBar && (
        <div className="space-y-1">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`${getHealthColor()} h-2 rounded-full transition-all duration-300`}
              style={{ width: `${percentage}%` }}
              role="progressbar"
              aria-valuenow={current}
              aria-valuemin={0}
              aria-valuemax={max}
              aria-label={`${label} at ${Math.round(percentage)}%`}
            />
          </div>
          <div className="text-xs text-gray-500 text-right">
            {Math.round(percentage)}%
          </div>
        </div>
      )}
    </div>
  );
}
