type Variant = 'default' | 'featured' | 'highlight' | 'muted';

const TITLE_CLASS: Record<Variant, string> = {
  default:   'font-semibold text-gray-700 dark:text-gray-200 text-base',
  featured:  'font-semibold text-primary dark:text-neon-cyan text-base',
  highlight: 'font-semibold text-violet-600 dark:text-neon-purple text-base',
  muted:     'font-semibold text-gray-600 dark:text-gray-400 text-base',
};

interface ActionProps {
  label: string;
  onClick: () => void;
  disabled?: boolean;
}

interface SectionHeaderProps {
  icon?: string;
  title: string;
  variant?: Variant;
  action?: ActionProps;
  children?: React.ReactNode;
}

export default function SectionHeader({
  icon,
  title,
  variant = 'default',
  action,
  children,
}: SectionHeaderProps) {
  const hasRight = action != null || children != null;

  return (
    <div className={`flex items-center ${hasRight ? 'justify-between' : 'gap-2'}`}>
      <div className="flex items-center gap-2">
        {icon && <span className="text-lg" aria-hidden="true">{icon}</span>}
        <h3 className={TITLE_CLASS[variant]}>{title}</h3>
      </div>
      {hasRight && (
        <div className="flex items-center gap-2">
          {children}
          {action && (
            <button
              onClick={action.onClick}
              disabled={action.disabled}
              className="px-3 py-2 bg-primary dark:bg-neon-cyan/20 dark:border dark:border-neon-cyan/40 dark:text-neon-cyan text-white rounded-lg text-sm font-medium hover:bg-primary-dark dark:hover:bg-neon-cyan/30 transition-colors min-h-[40px] disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {action.label}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
