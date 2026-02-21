interface FormFieldProps {
  id: string;
  label: string;
  type?: 'text' | 'number';
  value?: string | number;
  onChange?: (value: string) => void;
  error?: string;
  required?: boolean;
  placeholder?: string;
  min?: number;
  max?: number;
  maxLength?: number;
  helpText?: string;
  showCharCount?: boolean;
  children?: React.ReactNode;
  autoFocus?: boolean;
}

export default function FormField({
  id,
  label,
  type = 'text',
  value,
  onChange,
  error,
  required,
  placeholder,
  min,
  max,
  maxLength,
  helpText,
  showCharCount,
  children,
  autoFocus,
}: FormFieldProps) {
  const charCount = typeof value === 'string' ? value.length : 0;
  const isNearLimit = maxLength !== undefined && charCount > maxLength * 0.9;
  const showFooter = !!error || (showCharCount === true && maxLength !== undefined);

  return (
    <div>
      <label htmlFor={id} className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
        {label}
        {required && <span className="text-red-500 ml-1">*</span>}
      </label>
      {children ?? (
        <input
          id={id}
          type={type}
          value={value}
          onChange={(e) => onChange?.(e.target.value)}
          placeholder={placeholder}
          min={min}
          max={max}
          maxLength={maxLength}
          autoFocus={autoFocus}
          className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary dark:focus:ring-neon-cyan focus:border-primary dark:focus:border-neon-cyan bg-white dark:bg-dark-surface text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-600 transition-colors ${
            error
              ? 'border-red-500 dark:border-red-500'
              : 'border-gray-300 dark:border-white/20'
          }`}
          aria-invalid={!!error}
          aria-describedby={error ? `${id}-error` : undefined}
        />
      )}
      {showFooter && (
        <div className="flex items-center mt-1">
          {error && (
            <p id={`${id}-error`} className="text-sm text-red-500 flex-1">
              {error}
            </p>
          )}
          {showCharCount && maxLength !== undefined && (
            <p className={`text-xs ml-auto ${isNearLimit ? 'text-orange-500' : 'text-gray-500 dark:text-gray-500'}`}>
              {charCount}/{maxLength}
            </p>
          )}
        </div>
      )}
      {helpText && (
        <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">{helpText}</p>
      )}
    </div>
  );
}
