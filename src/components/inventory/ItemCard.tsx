import type { InventoryItem } from '@/types';

interface ItemCardProps {
  item: InventoryItem;
  onUpdateQuantity: (quantity: number) => void;
  onDelete: () => void;
}

export default function ItemCard({ item, onUpdateQuantity, onDelete }: ItemCardProps) {
  const { name, description, quantity } = item;

  const handleDecrease = () => {
    if (quantity <= 1) {
      onDelete();
    } else {
      onUpdateQuantity(quantity - 1);
    }
  };

  return (
    <div className="relative bg-gray-50 rounded-xl p-4 pb-8 flex flex-col gap-3 border border-gray-200">
      {/* Name */}
      <p className="font-bold text-gray-900 leading-tight">{name}</p>

      {/* Description */}
      {description && (
        <p className="text-sm text-gray-500 leading-snug">{description}</p>
      )}

      {/* Quantity controls — full width stepper */}
      <div className="flex items-center mt-auto">
        <button
          onClick={handleDecrease}
          className="h-9 w-10 rounded-l-lg border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors font-bold text-lg leading-none shrink-0"
          aria-label={`Decrease ${name} quantity`}
        >
          −
        </button>
        <span className="flex-1 text-center font-semibold text-gray-900 border-t border-b border-gray-300 h-9 flex items-center justify-center text-sm">
          {quantity}
        </span>
        <button
          onClick={() => onUpdateQuantity(quantity + 1)}
          className="h-9 w-10 rounded-r-lg border border-gray-300 flex items-center justify-center text-gray-600 hover:bg-gray-100 transition-colors font-bold text-lg leading-none shrink-0"
          aria-label={`Increase ${name} quantity`}
        >
          +
        </button>
      </div>

      {/* Delete button (bottom-right corner) */}
      <button
        onClick={onDelete}
        className="absolute -bottom-2 -right-2 bg-red-500 text-white rounded-full w-8 h-8 flex items-center justify-center hover:bg-red-600 transition-all shadow-md"
        aria-label={`Delete ${name}`}
        title={`Delete ${name}`}
      >
        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
          <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
        </svg>
      </button>
    </div>
  );
}
