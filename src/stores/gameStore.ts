import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { GameState, Mystling, ScriptNode } from '@/types';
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

