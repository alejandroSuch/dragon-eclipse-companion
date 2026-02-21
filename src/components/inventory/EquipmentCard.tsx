import type { InventoryEquipment } from '@/types';
import SymbolIcon from './SymbolIcon';
import { TrashIcon } from '@/components/common/icons';
import { btnIconDelete, cardSurface } from '@/utils/classes';

interface EquipmentCardProps {
  equipment: InventoryEquipment;
  onDelete: () => void;
}

export default function EquipmentCard({ equipment, onDelete }: EquipmentCardProps) {
  const { name, description, symbols } = equipment;

  return (
    <div className={`relative ${cardSurface} p-4 flex flex-col gap-3`}>
      {/* Delete button — top-right inside card */}
      <button
        onClick={onDelete}
        className={`absolute top-3 right-3 ${btnIconDelete}`}
        aria-label={`Delete ${name}`}
        title={`Delete ${name}`}
      >
        <TrashIcon />
      </button>

      {/* Name */}
      <p className="font-bold text-gray-900 dark:text-gray-100 leading-tight pr-8">{name}</p>

      {/* Description */}
      {description && (
        <p className="text-sm text-gray-500 dark:text-gray-400 leading-snug">{description}</p>
      )}

      {/* Symbols */}
      {symbols.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-auto">
          {symbols.map((symbol) => (
            <SymbolIcon key={symbol} symbol={symbol} size="lg" />
          ))}
        </div>
      )}
    </div>
  );
}
