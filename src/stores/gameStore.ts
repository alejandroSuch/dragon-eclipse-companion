import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { GameState, Mystling } from '@/types';
import { storageAdapter } from '@/services/storage';

// Initial state
const initialState: GameState = {
  meta: {
    version: '1.0.0',
    createdAt: Date.now(),
    lastModified: Date.now(),
    currentScenario: null,
  },
  exploration: {
    tree: [],
  },
  mystlings: {
    roster: [],
    activeIds: [],
  },
  battle: {
    isActive: false,
    setup: null,
    currentState: null,
  },
  resources: {
    persistent: {
      silver: 0,
      essence: 0,
    },
    scenario: {
      silver: 0,
      tokenAB: 0,
      universal: 0,
      damage: 0,
      burn: 0,
      other: {},
    },
    statuses: [],
    notes: '',
  },
  history: {
    combats: [],
  },
  inventory: {
    items: [],
    equipment: [],
  },
};

// Store actions interface
interface GameActions {
  // Game Management
  resetGame: () => void;
  startNewScenario: () => void;
}

// Create store with persistence
export const useGameStore = create<GameState & GameActions>()(
  persist(
    (set, get) => ({
      ...initialState,

      // Game Management
      resetGame: () => {
        set({
          ...initialState,
          meta: {
            ...initialState.meta,
            createdAt: Date.now(),
            lastModified: Date.now(),
          },
        });
      },

      startNewScenario: () => {
        const state = get();
        set({
          meta: {
            ...state.meta,
            lastModified: Date.now(),
            currentScenario: (state.meta.currentScenario || 0) + 1,
          },
          mystlings: {
            ...state.mystlings,
            roster: state.mystlings.roster.map((m: Mystling) => ({
              ...m,
              currentHealth: m.maxHealth,
              elementalCrystals: 0,
            })),
          },
          battle: {
            isActive: false,
            setup: null,
            currentState: null,
          },
          resources: {
            ...state.resources,
            scenario: {
              silver: 0,
              tokenAB: 0,
              universal: 0,
              damage: 0,
              burn: 0,
              other: {},
            },
            statuses: [],
          },
        });
      },
    }),
    {
      name: 'dragon-eclipse-game-state',
      storage: {
        getItem: async (name) => {
          const value = await storageAdapter.load<GameState & GameActions>(name);
          return value ? { state: value } : null;
        },
        setItem: async (name, value) => {
          await storageAdapter.save(name, value.state);
        },
        removeItem: async (name) => {
          await storageAdapter.delete(name);
        },
      },
    }
  )
);

// Export initial state for testing
export { initialState };

