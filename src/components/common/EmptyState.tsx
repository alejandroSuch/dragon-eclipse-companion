interface EmptyStateProps {
  icon: string;
  title: string;
  hint?: string;
  className?: string;
}

export default function EmptyState({ icon, title, hint, className = 'min-h-[400px]' }: EmptyStateProps) {
  return (
    <div className={`flex items-center justify-center text-center p-8 ${className}`}>
      <div className="max-w-sm">
        <div className="text-6xl mb-4">{icon}</div>
        <p className="text-lg text-gray-600 dark:text-gray-400 mb-2">{title}</p>
        {hint && <p className="text-sm text-gray-500 dark:text-gray-500">{hint}</p>}
      </div>
    </div>
  );
}
