import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { GameState, Mystling, ScriptNode, BattleSetup } from '@/types';
import { storageAdapter } from '@/services/storage';

// Initial state
const initialState: GameState = {
  meta: {
    version: '1.1.0',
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

  // Exploration
  addScriptNode: (scriptId: string, notes: string, parentId?: string) => void;
  updateScriptNode: (nodeId: string, notes: string) => void;
  deleteScriptNode: (nodeId: string) => void;

  // Mystlings
  addMystling: (mystling: Omit<Mystling, 'id'>) => void;
  updateMystling: (id: string, updates: Partial<Mystling>) => void;
  deleteMystling: (id: string) => void;
  toggleMystlingActive: (id: string) => void;
  updateMystlingHealth: (id: string, health: number) => void;
  updateMystlingCrystals: (id: string, crystals: number) => void;

  // Battle
  startBattle: (setup: BattleSetup, selectedMystlingId: string) => void;
  updateBattlePlayerHealth: (health: number) => void;
  updateBattleEnemyHealth: (health: number) => void;
  endBattle: () => void;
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

      // Exploration
      addScriptNode: (scriptId: string, notes: string, parentId?: string) => {
        const state = get();
        const newNode: ScriptNode = {
          id: uuidv4(),
          scriptId,
          notes: notes.substring(0, 100),
          timestamp: Date.now(),
          parentId: parentId || null,
          children: [],
        };

        // Update parent's children array if parentId exists
        const updatedTree = parentId
          ? state.exploration.tree.map((node) =>
              node.id === parentId
                ? { ...node, children: [...node.children, newNode.id] }
                : node
            )
          : state.exploration.tree;

        set({
          exploration: {
            tree: [...updatedTree, newNode],
          },
        });
      },

      updateScriptNode: (nodeId: string, notes: string) => {
        const state = get();

        set({
          exploration: {
            tree: state.exploration.tree.map((node) =>
              node.id === nodeId
                ? { ...node, notes: notes.substring(0, 100) }
                : node
            ),
          },
        });
      },

      deleteScriptNode: (nodeId: string) => {
        const state = get();

        // Filter out the node to delete
        const updatedTree = state.exploration.tree.filter((node) => node.id !== nodeId);

        // Update parent's children array to remove reference to deleted node
        const finalTree = updatedTree.map((node) => ({
          ...node,
          children: node.children.filter((childId) => childId !== nodeId),
        }));

        set({
          exploration: {
            tree: finalTree,
          },
        });
      },

      // Mystlings
      addMystling: (mystling) => {
        const state = get();
        const newMystling: Mystling = {
          ...mystling,
          id: uuidv4(),
        };
        set({
          mystlings: {
            ...state.mystlings,
            roster: [...state.mystlings.roster, newMystling],
          },
          meta: {
            ...state.meta,
            lastModified: Date.now(),
          },
        });
      },

      updateMystling: (id, updates) => {
        const state = get();
        set({
          mystlings: {
            ...state.mystlings,
            roster: state.mystlings.roster.map((m) =>
              m.id === id ? { ...m, ...updates } : m
            ),
          },
          meta: {
            ...state.meta,
            lastModified: Date.now(),
          },
        });
      },

      deleteMystling: (id) => {
        const state = get();
        const mystling = state.mystlings.roster.find((m) => m.id === id);
        if (mystling?.isActive) {
          throw new Error('Cannot delete active mystlings');
        }
        set({
          mystlings: {
            ...state.mystlings,
            roster: state.mystlings.roster.filter((m) => m.id !== id),
          },
          meta: {
            ...state.meta,
            lastModified: Date.now(),
          },
        });
      },

      toggleMystlingActive: (id) => {
        const state = get();
        const mystling = state.mystlings.roster.find((m) => m.id === id);
        if (!mystling) return;

        const activeMystlings = state.mystlings.roster.filter((m) => m.isActive);
        const currentActiveCount = activeMystlings.length;

        // If activating a mystling
        if (!mystling.isActive) {
          // Check maximum count
          if (currentActiveCount >= 2) {
            throw new Error('Maximum 2 mystlings can be active');
          }

          // Check for duplicate elements
          const hasSameElement = activeMystlings.some(
            (m) => m.element === mystling.element
          );
          if (hasSameElement) {
            throw new Error('Cannot select mystlings with the same element');
          }
        }

        get().updateMystling(id, { isActive: !mystling.isActive });
      },

      updateMystlingHealth: (id, health) => {
        const state = get();
        const mystling = state.mystlings.roster.find((m) => m.id === id);
        if (!mystling) return;

        const clampedHealth = Math.max(
          0,
          Math.min(health, mystling.maxHealth)
        );
        get().updateMystling(id, { currentHealth: clampedHealth });
      },

      updateMystlingCrystals: (id, crystals) => {
        const clampedCrystals = Math.max(0, Math.min(crystals, 10));
        get().updateMystling(id, { elementalCrystals: clampedCrystals });
      },

      // Battle
      startBattle: (setup, selectedMystlingId) => {
        const state = get();
        const mystling = state.mystlings.roster.find((m) => m.id === selectedMystlingId);
        if (!mystling) return;

        set({
          battle: {
            isActive: true,
            setup,
            currentState: {
              playerCurrentHealth: setup.playerMaxHealth,
              enemyCurrentHealth: setup.enemyMaxHealth,
              enemyDeck: [],
              activeCardIndex: 0,
              discardedIndices: [],
              selectedMystlingId,
            },
          },
          meta: {
            ...state.meta,
            lastModified: Date.now(),
          },
        });
      },

      updateBattlePlayerHealth: (health) => {
        const state = get();
        if (!state.battle.currentState) return;

        const { selectedMystlingId } = state.battle.currentState;
        const mystling = state.mystlings.roster.find((m) => m.id === selectedMystlingId);
        if (!mystling) return;

        const clampedHealth = Math.max(0, Math.min(health, mystling.maxHealth));

        // Update both battle state and mystling health
        set({
          battle: {
            ...state.battle,
            currentState: {
              ...state.battle.currentState,
              playerCurrentHealth: clampedHealth,
            },
          },
        });

        get().updateMystlingHealth(selectedMystlingId, clampedHealth);
      },

      updateBattleEnemyHealth: (health) => {
        const state = get();
        if (!state.battle.currentState || !state.battle.setup) return;
        const clampedHealth = Math.max(0, Math.min(health, state.battle.setup.enemyMaxHealth));
        set({
          battle: {
            ...state.battle,
            currentState: {
              ...state.battle.currentState,
              enemyCurrentHealth: clampedHealth,
            },
          },
        });
      },

      endBattle: () => {
        const state = get();
        set({
          battle: {
            isActive: false,
            setup: null,
            currentState: null,
          },
          meta: {
            ...state.meta,
            lastModified: Date.now(),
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

