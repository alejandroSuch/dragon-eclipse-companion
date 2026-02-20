export interface ResourcesState {
  persistent: PersistentResources;
  scenario: ScenarioResources;
  statuses: Status[];
  notes: string;
}

export interface PersistentResources {
  silver: number; // max 10
  essence: number; // max 6
}

export interface ScenarioResources {
  silver: number; // unlimited
  tokenAB: number;
  universal: number;
  damage: number;
  burn: number;
  other: Record<string, number>;
}

export interface Status {
  id: string; // UUID
  name: string;
  completedParts: number[]; // 1-based indices of individually completed parts
  maxParts: number;
  createdAt: number;
}

