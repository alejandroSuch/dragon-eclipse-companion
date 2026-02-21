import { useState } from 'react';

interface FABProps {
  onClick: () => void;
  label: string;
}

export default function FAB({ onClick, label }: FABProps) {
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const [isTooltipExiting, setIsTooltipExiting] = useState(false);

  const handleTooltipEnter = () => {
    setIsTooltipExiting(false);
    setIsTooltipVisible(true);
  };

  const handleTooltipLeave = () => {
    setIsTooltipExiting(true);
    setTimeout(() => {
      setIsTooltipVisible(false);
      setIsTooltipExiting(false);
    }, 300);
  };

  return (
    <button
      onClick={onClick}
      onMouseEnter={handleTooltipEnter}
      onMouseLeave={handleTooltipLeave}
      className="fixed bottom-6 right-6 z-10 w-14 h-14 bg-primary dark:bg-neon-cyan/90 text-white dark:text-dark-bg rounded-full shadow-lg hover:shadow-xl hover:bg-primary-hover dark:hover:bg-neon-cyan transition-all flex items-center justify-center group"
      aria-label={label}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        className="h-6 w-6 group-hover:rotate-90 transition-transform duration-300"
        fill="none"
        viewBox="0 0 24 24"
        stroke="currentColor"
        strokeWidth={2}
      >
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
      </svg>

      {isTooltipVisible && (
        <span
          style={{
            animation: isTooltipExiting
              ? 'tooltip-out 0.3s ease-in forwards'
              : 'tooltip-in 0.3s ease-out forwards',
          }}
          className="absolute right-full mr-3 px-3 py-2 bg-gray-800 dark:bg-dark-surface dark:border dark:border-white/20 text-white text-sm rounded whitespace-nowrap pointer-events-none"
        >
          {label}
        </span>
      )}
    </button>
  );
}
