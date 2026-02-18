import { useTranslation } from 'react-i18next';
import type { MystlingElement } from '@/types';

interface ElementFilterProps {
  selectedElements: MystlingElement[];
  onFilterChange: (elements: MystlingElement[]) => void;
}

const ELEMENT_ICONS: Record<MystlingElement, string> = {
  fire: '🔥',
  water: '💧',
  earth: '🌍',
  air: '🌬️',
  dark: '🌑',
  light: '☀️',
};

const ALL_ELEMENTS: MystlingElement[] = ['fire', 'water', 'earth', 'air', 'dark', 'light'];

export default function ElementFilter({ selectedElements, onFilterChange }: ElementFilterProps) {
  const { t } = useTranslation();

  const isAllSelected = selectedElements.length === 0 || selectedElements.length === ALL_ELEMENTS.length;

  const handleAllClick = () => {
    onFilterChange([]);
  };

  const handleElementClick = (element: MystlingElement) => {
    if (selectedElements.includes(element)) {
      // Remove element
      const newSelection = selectedElements.filter((e) => e !== element);
      onFilterChange(newSelection);
    } else {
      // Add element
      onFilterChange([...selectedElements, element]);
    }
  };

  return (
    <div className="flex flex-wrap gap-2 items-center">
      <span className="text-sm font-medium text-gray-700 mr-1">
        {t('mystlings.filter_by_element')}:
      </span>

      {/* All button */}
      <button
        onClick={handleAllClick}
        className={`
          px-3 py-1 rounded-full text-sm font-medium transition-all duration-200
          ${isAllSelected
            ? 'bg-primary text-white shadow-md'
            : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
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
                ? 'bg-primary text-white shadow-md'
                : isAllSelected
                ? 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                : 'bg-gray-200 text-gray-500 hover:bg-gray-300'
              }
            `}
          >
            <span>{ELEMENT_ICONS[element]}</span>
            <span>{t(`mystlings.elements.${element}`)}</span>
          </button>
        );
      })}
    </div>
  );
}
