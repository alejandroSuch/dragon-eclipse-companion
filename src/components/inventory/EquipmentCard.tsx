import type { InventoryEquipment } from '@/types';
import SymbolIcon from './SymbolIcon';

interface EquipmentCardProps {
  equipment: InventoryEquipment;
  onDelete: () => void;
}

export default function EquipmentCard({ equipment, onDelete }: EquipmentCardProps) {
  const { name, description, symbols } = equipment;

  return (
    <div className="relative bg-gray-50 rounded-xl p-4 pb-8 flex flex-col gap-3 border border-gray-200">
      {/* Name */}
      <p className="font-bold text-gray-900 leading-tight">{name}</p>

      {/* Description */}
      {description && (
        <p className="text-sm text-gray-500 leading-snug">{description}</p>
      )}

      {/* Symbols */}
      {symbols.length > 0 && (
        <div className="flex flex-wrap gap-2 mt-auto">
          {symbols.map((symbol) => (
            <SymbolIcon key={symbol} symbol={symbol} size="lg" />
          ))}
        </div>
      )}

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
