export interface BattleState {
  isActive: boolean;
  setup: BattleSetup | null;
  currentState: BattleCombatState | null;
}

export interface BattleSetup {
  playerMaxHealth: number;
  enemyMaxHealth: number;
  enemyName: string;
  enemyElement?: import('./mystlings').MystlingElement;
  deckConfiguration: EnemyDeckConfig;
  specialAbilitySlot: number; // 1-5
}

export interface EnemyDeckConfig {
  cards: EnemyCardConfig[];
}

export interface EnemyCardConfig {
  id: string; // UUID
  symbol: EnemyCardSymbol;
  quantity: number;
}

export type EnemyCardSymbol = 'square' | 'circle' | 'triangle';

export interface BattleCombatState {
  playerCurrentHealth: number;
  enemyCurrentHealth: number;
  enemyDeck: EnemyCard[];
  activeCardIndex: number; // 0-based
  discardedIndices: number[];
  selectedMystlingId: string; // ID of mystling in battle
}

export interface EnemyCard {
  id: string; // References EnemyCardConfig.id
  symbol: EnemyCardSymbol;
  position: number;
  status: CardStatus;
}

export type CardStatus = 'pending' | 'active' | 'resolved';

