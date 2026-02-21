import Stepper from '@/components/common/Stepper';

interface HealthCounterProps {
  label: string;
  current: number;
  max: number;
  onChange: (value: number) => void;
  showProgressBar?: boolean;
  largeSteps?: number[];
  disabled?: boolean;
  progressBarColor?: string;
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
  const getHealthColor = (): string => {
    if (progressBarColor) return progressBarColor;
    const pct = (current / max) * 100;
    if (pct > 60) return 'bg-green-600';
    if (pct >= 30) return 'bg-yellow-500';
    return 'bg-red-600';
  };

  const percentage = (current / max) * 100;

  return (
    <div className="space-y-2">
      <span className="text-sm text-gray-700 dark:text-gray-300 font-medium">{label}:</span>

      <Stepper
        value={current}
        onChange={onChange}
        label={label}
        min={0}
        max={max}
        extraSteps={largeSteps}
        editable={true}
        displayText={`${current} / ${max}`}
        displayAriaLabel={`${label}: ${current} of ${max}. Click to edit`}
        disabled={disabled}
      />

      {showProgressBar && (
        <div className="space-y-1">
          <div className="w-full bg-gray-200 dark:bg-white/10 rounded-full h-2">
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
          <div className="text-xs text-gray-500 dark:text-gray-400 text-right">
            {Math.round(percentage)}%
          </div>
        </div>
      )}
    </div>
  );
}
