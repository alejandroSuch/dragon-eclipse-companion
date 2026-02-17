export interface HistoryState {
  combats: CombatRecord[];
}

export interface CombatRecord {
  id: string; // UUID
  timestamp: number;
  enemyName: string;
  result: CombatResult;
  scenario: string;
  playerMystling: string;
  notes: string;
}

export type CombatResult = 'victory' | 'defeat' | 'tamed';

