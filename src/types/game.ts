import type { ExplorationState } from './exploration';
import type { MystlingsState } from './mystlings';
import type { BattleState } from './battle';
import type { ResourcesState } from './resources';
import type { HistoryState } from './history';
import type { InventoryState } from './inventory';

export interface GameState {
  meta: GameMetadata;
  exploration: ExplorationState;
  mystlings: MystlingsState;
  battle: BattleState;
  resources: ResourcesState;
  history: HistoryState;
  inventory: InventoryState;
}

export interface GameMetadata {
  version: string;
  createdAt: number;
  lastModified: number;
  currentScenario: number | null;
}

