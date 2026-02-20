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
  selectedMystlingId: string;

  // Enemy attack deck — modelled as separate areas matching the physical game
  deck: EnemyCard[];            // face-down draw pile (deck[0] = top card)
  activeCard: EnemyCard | null; // face-up card currently in space 1 (being resolved)
  slots: (EnemyCard | null)[];  // face-down cards in spaces 2-5 (length 4; slots[0]=space2 … slots[3]=space5)
  discardPile: EnemyCard[];     // cards removed from space 5 overflow + after special ability
  deckExhausted: boolean;       // true when deck ran out this draw → user must take fatigue
}

export interface EnemyCard {
  id: string;
  symbol: EnemyCardSymbol;
  position: number; // original position in the shuffled deck (for reference)
}
