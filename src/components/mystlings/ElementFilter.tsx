import { useTranslation } from 'react-i18next';
import type { MystlingElement } from '@/types';
import { ELEMENT_EMOJIS } from '@/utils/elements';

interface ElementFilterProps {
  selectedElements: MystlingElement[];
  onFilterChange: (elements: MystlingElement[]) => void;
}

const ALL_ELEMENTS: MystlingElement[] = ['fire', 'water', 'earth', 'air', 'dark', 'light'];

export default function ElementFilter({ selectedElements, onFilterChange }: ElementFilterProps) {
  const { t } = useTranslation();

  const isAllSelected = selectedElements.length === 0 || selectedElements.length === ALL_ELEMENTS.length;

  const handleAllClick = () => {
    onFilterChange([]);
  };

  const handleElementClick = (element: MystlingElement) => {
    if (selectedElements.includes(element)) {
      const newSelection = selectedElements.filter((e) => e !== element);
      onFilterChange(newSelection);
    } else {
      onFilterChange([...selectedElements, element]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <span className="text-sm font-medium text-gray-700 dark:text-gray-300 mr-1">
        {t('mystlings.filter_by_element')}:
      </span>

      {/* All button */}
      <button
        onClick={handleAllClick}
        className={`
          px-3 py-1 rounded-full text-sm font-medium transition-all duration-200
          ${isAllSelected
            ? 'bg-primary dark:bg-neon-cyan dark:text-dark-bg text-white shadow-md'
            : 'bg-gray-200 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-white/20'
          }
        `}
      >
        {t('mystlings.all_elements')}
      </button>

      {/* Element buttons */}
      {ALL_ELEMENTS.map((element) => {
        const isSelected = selectedElements.includes(element);
        const shouldHighlight = !isAllSelected && isSelected;

        return (
          <button
            key={element}
            onClick={() => handleElementClick(element)}
            className={`
              px-3 py-1 rounded-full text-sm font-medium transition-all duration-200
              flex items-center gap-1.5
              ${shouldHighlight
                ? 'bg-primary dark:bg-neon-cyan dark:text-dark-bg text-white shadow-md'
                : isAllSelected
                ? 'bg-gray-100 dark:bg-white/10 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-white/20'
                : 'bg-gray-200 dark:bg-white/5 text-gray-500 dark:text-gray-500 hover:bg-gray-300 dark:hover:bg-white/15'
              }
            `}
          >
            <span>{ELEMENT_EMOJIS[element]}</span>
            <span>{t(`mystlings.elements.${element}`)}</span>
          </button>
        );
      })}
    </div>
  );
}
