import { useState } from 'react';

interface TokenCounterProps {
  label: string;
  icon: string;
  value: number;
  onChange: (value: number) => void;
  onDelete?: () => void;
  steps?: number[]; // ordered list of steps, e.g. [-5, -1, 1, 5]
}

export default function TokenCounter({
  label,
  icon,
  value,
  onChange,
  onDelete,
  steps = [-1, 1, 5],
}: TokenCounterProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [inputValue, setInputValue] = useState('');

  const handleStep = (step: number) => {
    onChange(Math.max(0, value + step));
  };

  const handleDisplayClick = () => {
    setInputValue(String(value));
    setIsEditing(true);
  };

  const handleInputSubmit = () => {
    const parsed = parseInt(inputValue, 10);
    if (!isNaN(parsed)) {
      onChange(Math.max(0, parsed));
    }
    setIsEditing(false);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') handleInputSubmit();
    if (e.key === 'Escape') setIsEditing(false);
  };

  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Label */}
      <span className="flex-1 font-medium text-sm text-gray-700 min-w-[120px]">
        {icon} {label}
      </span>

      {/* Steps + Value */}
      <div className="flex items-center gap-1 shrink-0">
        {steps.map((step) => (
          <button
            key={step}
            onClick={() => handleStep(step)}
            disabled={value + step < 0}
            className="min-w-[40px] min-h-[40px] px-2 py-1 text-sm bg-gray-200 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed rounded font-mono font-bold transition-colors"
            aria-label={
              step > 0
                ? `Increase ${label} by ${step}`
                : `Decrease ${label} by ${Math.abs(step)}`
            }
          >
            {step > 0 ? `+${step}` : step}
          </button>
        ))}

        {/* Value display / direct edit */}
        {isEditing ? (
          <input
            type="number"
            value={inputValue}
            onChange={(e) => setInputValue(e.target.value)}
            onBlur={handleInputSubmit}
            onKeyDown={handleInputKeyDown}
            min={0}
            autoFocus
            className="w-16 text-center text-lg font-bold border-2 border-primary rounded focus:outline-none px-1 py-1"
            aria-label={`${label} value`}
          />
        ) : (
          <button
            onClick={handleDisplayClick}
            className="w-16 text-center text-lg font-bold bg-gray-100 hover:bg-gray-200 rounded py-1 transition-colors"
            aria-label={`${label}: ${value}. Click to edit`}
          >
            {value}
          </button>
        )}
      </div>

      {/* Delete button (custom tokens only) */}
      {onDelete && (
        <button
          onClick={onDelete}
          className="text-gray-400 hover:text-red-500 transition-colors min-w-[32px] min-h-[32px] flex items-center justify-center"
          aria-label={`Delete ${label}`}
        >
          🗑️
        </button>
      )}
    </div>
  );
}
