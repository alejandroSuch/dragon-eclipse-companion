import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { GameState, Mystling, ScriptNode, BattleSetup, EnemyCard, CombatResult, CombatRecord, Status, InventoryItem, InventoryEquipment } from '@/types';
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

  // Resources
  updatePersistentSilver: (amount: number) => void;
  updateEssence: (amount: number) => void;
  updateScenarioResource: (key: string, value: number) => void;
  addCustomToken: (name: string) => void;
  deleteCustomToken: (name: string) => void;
  addStatus: (status: Omit<Status, 'id' | 'createdAt'>) => void;
  updateStatusProgress: (id: string, part: number) => void;
  editStatus: (id: string, data: Omit<Status, 'id' | 'createdAt'>) => void;
  deleteStatus: (id: string) => void;
  updateNotes: (notes: string) => void;

  // Inventory
  addItem: (item: Omit<InventoryItem, 'id' | 'createdAt'>) => void;
  updateItemQuantity: (id: string, quantity: number) => void;
  deleteItem: (id: string) => void;
  addEquipment: (equipment: Omit<InventoryEquipment, 'id' | 'createdAt'>) => void;
  deleteEquipment: (id: string) => void;

  // History
  updateCombatNotes: (id: string, notes: string) => void;
  deleteCombatRecord: (id: string) => void;

  // Battle
  startBattle: (setup: BattleSetup, selectedMystlingId: string) => void;
  updateBattlePlayerHealth: (health: number) => void;
  updateBattleEnemyHealth: (health: number) => void;
  drawNextCard: () => void;
  clearDeckExhausted: () => void;
  endBattle: (result: CombatResult, notes: string) => void;

  // Data transfer
  importGameData: (imported: GameState) => void;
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
              // Keep custom token keys but reset values to 0
              other: Object.fromEntries(
                Object.keys(state.resources.scenario.other).map((k) => [k, 0])
              ),
            },
            // Statuses persist through scenario resets (US-021 AC#7)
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

      // Resources
      updatePersistentSilver: (amount) => {
        const clamped = Math.max(0, Math.min(amount, 10));
        const state = get();
        set({
          resources: {
            ...state.resources,
            persistent: { ...state.resources.persistent, silver: clamped },
          },
        });
      },

      updateEssence: (amount) => {
        const clamped = Math.max(0, Math.min(amount, 6));
        const state = get();
        set({
          resources: {
            ...state.resources,
            persistent: { ...state.resources.persistent, essence: clamped },
          },
        });
      },

      updateScenarioResource: (key, value) => {
        const state = get();
        const clamped = Math.max(0, value);
        const scenario = state.resources.scenario;

        if (key in scenario && key !== 'other') {
          set({
            resources: {
              ...state.resources,
              scenario: { ...scenario, [key]: clamped },
            },
          });
        } else {
          set({
            resources: {
              ...state.resources,
              scenario: {
                ...scenario,
                other: { ...scenario.other, [key]: clamped },
              },
            },
          });
        }
      },

      addCustomToken: (name) => {
        const state = get();
        const trimmed = name.trim();
        if (!trimmed) return;
        set({
          resources: {
            ...state.resources,
            scenario: {
              ...state.resources.scenario,
              other: { ...state.resources.scenario.other, [trimmed]: 0 },
            },
          },
        });
      },

      deleteCustomToken: (name) => {
        const state = get();
        const rest = Object.fromEntries(
          Object.entries(state.resources.scenario.other).filter(([k]) => k !== name)
        );
        set({
          resources: {
            ...state.resources,
            scenario: { ...state.resources.scenario, other: rest },
          },
        });
      },

      addStatus: (status) => {
        const state = get();
        const newStatus: Status = {
          ...status,
          completedParts: [],
          id: uuidv4(),
          createdAt: Date.now(),
        };
        set({
          resources: {
            ...state.resources,
            statuses: [...state.resources.statuses, newStatus],
          },
        });
      },

      updateStatusProgress: (id, part) => {
        const state = get();
        set({
          resources: {
            ...state.resources,
            statuses: state.resources.statuses.map((s) => {
              if (s.id !== id) return s;
              const completed = s.completedParts.includes(part)
                ? s.completedParts.filter((p) => p !== part)
                : [...s.completedParts, part];
              return { ...s, completedParts: completed };
            }),
          },
        });
      },

      editStatus: (id, data) => {
        const state = get();
        set({
          resources: {
            ...state.resources,
            statuses: state.resources.statuses.map((s) =>
              s.id === id
                ? {
                    ...s,
                    name: data.name,
                    maxParts: data.maxParts,
                    // Remove parts that exceed new maxParts
                    completedParts: s.completedParts.filter((p) => p <= data.maxParts),
                  }
                : s
            ),
          },
        });
      },

      deleteStatus: (id) => {
        const state = get();
        set({
          resources: {
            ...state.resources,
            statuses: state.resources.statuses.filter((s) => s.id !== id),
          },
        });
      },

      updateNotes: (notes) => {
        const state = get();
        set({
          resources: {
            ...state.resources,
            notes: notes.substring(0, 5000),
          },
        });
      },

      // Inventory
      addItem: (item) => {
        const state = get();
        if (state.inventory.items.length >= 3) return;
        const newItem: InventoryItem = {
          ...item,
          id: uuidv4(),
          createdAt: Date.now(),
        };
        set({ inventory: { ...state.inventory, items: [...state.inventory.items, newItem] } });
      },

      updateItemQuantity: (id, quantity) => {
        const state = get();
        set({
          inventory: {
            ...state.inventory,
            items: state.inventory.items.map((i) => (i.id === id ? { ...i, quantity: Math.max(1, quantity) } : i)),
          },
        });
      },

      deleteItem: (id) => {
        const state = get();
        set({ inventory: { ...state.inventory, items: state.inventory.items.filter((i) => i.id !== id) } });
      },

      addEquipment: (equipment) => {
        const state = get();
        if (state.inventory.equipment.length >= 2) return;
        const newEquipment: InventoryEquipment = {
          ...equipment,
          id: uuidv4(),
          createdAt: Date.now(),
        };
        set({ inventory: { ...state.inventory, equipment: [...state.inventory.equipment, newEquipment] } });
      },

      deleteEquipment: (id) => {
        const state = get();
        set({ inventory: { ...state.inventory, equipment: state.inventory.equipment.filter((e) => e.id !== id) } });
      },

      // History
      updateCombatNotes: (id, notes) => {
        const state = get();
        set({
          history: {
            combats: state.history.combats.map((c) =>
              c.id === id ? { ...c, notes: notes.substring(0, 500) } : c
            ),
          },
        });
      },

      deleteCombatRecord: (id) => {
        const state = get();
        set({
          history: {
            combats: state.history.combats.filter((c) => c.id !== id),
          },
        });
      },

      // Battle
      startBattle: (setup, selectedMystlingId) => {
        const state = get();
        const mystling = state.mystlings.roster.find((m) => m.id === selectedMystlingId);
        if (!mystling) return;

        // Build flat deck from configuration
        const rawCards: EnemyCard[] = [];
        setup.deckConfiguration.cards.forEach((cardConfig) => {
          for (let i = 0; i < cardConfig.quantity; i++) {
            rawCards.push({
              id: uuidv4(),
              symbol: cardConfig.symbol,
              position: rawCards.length,
            });
          }
        });

        // Fisher-Yates shuffle
        const shuffled = [...rawCards];
        for (let i = shuffled.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }

        set({
          battle: {
            isActive: true,
            setup,
            currentState: {
              playerCurrentHealth: setup.playerMaxHealth,
              enemyCurrentHealth: setup.enemyMaxHealth,
              selectedMystlingId,
              deck: shuffled,
              activeCard: null,
              slots: [null, null, null, null],
              discardPile: [],
              deckExhausted: false,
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

      drawNextCard: () => {
        const state = get();
        if (!state.battle.currentState || !state.battle.setup) return;

        const cs = state.battle.currentState;

        // Deck exhausted and waiting for fatigue acknowledgement — block until resolved
        if (cs.deck.length === 0) return;

        const { specialAbilitySlot } = state.battle.setup;

        // Detect whether the special ability is currently triggered
        const specialAbilityTriggered =
          specialAbilitySlot === 1
            ? cs.activeCard !== null
            : (cs.slots[specialAbilitySlot - 2] ?? null) !== null;

        let deck = [...cs.deck];
        const discardPile = [...cs.discardPile];
        let activeCard: EnemyCard | null = cs.activeCard;
        let slots: (EnemyCard | null)[] = [...cs.slots];

        if (specialAbilityTriggered) {
          // Discard all Arena cards (space 1 + spaces 2-5) as per the SA game mechanic
          if (activeCard) discardPile.push(activeCard);
          discardPile.push(...slots.filter((s): s is EnemyCard => s !== null));
          slots = [null, null, null, null];
          activeCard = null;
        } else {
          // Normal draw: slide spaces right — space5→discard, …, activeCard→space2
          if (slots[3] !== null) discardPile.push(slots[3]!);
          slots = [activeCard, slots[0], slots[1], slots[2]];
        }

        // Draw top card from deck into space 1
        activeCard = deck[0];
        deck = deck.slice(1);

        // Deck ran out on this draw → flag for immediate fatigue resolution
        // The reshuffle will happen only after the player acknowledges (clearDeckExhausted)
        const deckExhausted = deck.length === 0;

        set({
          battle: {
            ...state.battle,
            currentState: {
              ...state.battle.currentState,
              deck,
              activeCard,
              slots,
              discardPile,
              deckExhausted,
            },
          },
        });
      },

      clearDeckExhausted: () => {
        const state = get();
        if (!state.battle.currentState) return;

        const cs = state.battle.currentState;

        // Reshuffle only the discard pile into a new deck.
        // Cards in the Arena (activeCard + slots) remain where they are per the rules.
        const newDeck = [...cs.discardPile];
        for (let i = newDeck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
        }

        set({
          battle: {
            ...state.battle,
            currentState: {
              ...cs,
              deck: newDeck,
              discardPile: [],
              deckExhausted: false,
            },
          },
        });
      },

      endBattle: (result, notes) => {
        const state = get();
        if (!state.battle.setup || !state.battle.currentState) return;

        const { selectedMystlingId } = state.battle.currentState;
        const activeMystling = state.mystlings.roster.find((m) => m.id === selectedMystlingId);

        const combatRecord: CombatRecord = {
          id: uuidv4(),
          timestamp: Date.now(),
          enemyName: state.battle.setup.enemyName || 'Unknown',
          result,
          scenario: String(state.meta.currentScenario || 0),
          playerMystling: activeMystling?.name || 'Unknown',
          notes,
        };

        // Update mystling health to current battle health before clearing state
        if (activeMystling) {
          get().updateMystlingHealth(
            activeMystling.id,
            state.battle.currentState.playerCurrentHealth
          );
        }

        set({
          battle: {
            isActive: false,
            setup: null,
            currentState: null,
          },
          history: {
            combats: [...state.history.combats, combatRecord],
          },
          meta: {
            ...state.meta,
            lastModified: Date.now(),
          },
        });
      },

      importGameData: (imported: GameState) => {
        set({
          meta: imported.meta,
          exploration: imported.exploration,
          mystlings: imported.mystlings,
          battle: imported.battle,
          resources: imported.resources,
          history: imported.history,
          inventory: imported.inventory,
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

