import type { InventoryItem } from '@/types';
import { TrashIcon } from '@/components/common/icons';
import { btnIconDelete, cardSurface } from '@/utils/classes';
import Stepper from '@/components/common/Stepper';

interface ItemCardProps {
  item: InventoryItem;
  onUpdateQuantity: (quantity: number) => void;
  onDelete: () => void;
}

export default function ItemCard({ item, onUpdateQuantity, onDelete }: ItemCardProps) {
  const { name, description, quantity } = item;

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

      {/* Quantity stepper */}
      <div className="mt-auto">
        <Stepper
          value={quantity}
          onChange={(v) => { if (v < 1) onDelete(); else onUpdateQuantity(v); }}
          label={name}
          min={0}
          decreaseAriaLabel={`Decrease ${name} quantity`}
          increaseAriaLabel={`Increase ${name} quantity`}
          className="w-full"
        />
      </div>
    </div>
  );
}
