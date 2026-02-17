export interface InventoryState {
  items: InventoryItem[];
  equipment: InventoryEquipment[];
}

export interface InventoryItem {
  id: string; // UUID
  name: string;
  description: string;
  quantity: number;
  createdAt: number;
}

export interface InventoryEquipment {
  id: string; // UUID
  name: string;
  description: string;
  symbols: EquipmentSymbol[];
  createdAt: number;
}

export type EquipmentSymbol = 'light' | 'food' | 'gear' | 'tools';

