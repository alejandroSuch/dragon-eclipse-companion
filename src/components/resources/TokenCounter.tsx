import { TrashIcon } from '@/components/common/icons';
import { btnIconDelete } from '@/utils/classes';
import Stepper from '@/components/common/Stepper';

interface TokenCounterProps {
  label: string;
  icon: string;
  value: number;
  onChange: (value: number) => void;
  onDelete?: () => void;
  extraSteps?: number[];
}

export default function TokenCounter({
  label,
  icon,
  value,
  onChange,
  onDelete,
  extraSteps,
}: TokenCounterProps) {
  return (
    <div className="flex items-center gap-2 flex-wrap">
      {/* Label */}
      <span className="flex-1 font-medium text-sm text-gray-700 dark:text-gray-300 min-w-[120px]">
        {icon} {label}
      </span>

      {/* Connected stepper */}
      <Stepper
        value={value}
        onChange={onChange}
        label={label}
        min={0}
        editable={true}
        extraSteps={extraSteps}
      />

      {/* Delete button (custom tokens only) */}
      {onDelete && (
        <button
          onClick={onDelete}
          className={btnIconDelete}
          aria-label={`Delete ${label}`}
          title={`Delete ${label}`}
        >
          <TrashIcon />
        </button>
      )}
    </div>
  );
}
