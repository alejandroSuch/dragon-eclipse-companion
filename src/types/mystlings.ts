export interface MystlingsState {
  roster: Mystling[];
  activeIds: string[]; // Max 2
}

export interface Mystling {
  id: string; // UUID
  name: string;
  currentHealth: number;
  maxHealth: number;
  elementalCrystals: number; // 0-10
  element: MystlingElement;
  isActive: boolean;
}

export type MystlingElement = 'fire' | 'water' | 'earth' | 'air' | 'dark' | 'light';

