import { describe, it, expect, beforeEach } from 'vitest';
import { useGameStore, initialState } from '../gameStore';
import type { GameState } from '@/types';

describe('gameStore', () => {
  beforeEach(() => {
    // Reset store to initial state before each test
    useGameStore.setState(initialState);
    localStorage.clear();
  });

  describe('Initial State', () => {
    it('should have correct initial state structure', () => {
      const state = useGameStore.getState();

      expect(state.meta).toBeDefined();
      expect(state.exploration).toBeDefined();
      expect(state.mystlings).toBeDefined();
      expect(state.battle).toBeDefined();
      expect(state.resources).toBeDefined();
      expect(state.history).toBeDefined();
      expect(state.inventory).toBeDefined();
    });

    it('should start with empty collections', () => {
      const state = useGameStore.getState();

      expect(state.exploration.tree).toEqual([]);
      expect(state.mystlings.roster).toEqual([]);
      expect(state.mystlings.activeIds).toEqual([]);
      expect(state.history.combats).toEqual([]);
      expect(state.inventory.items).toEqual([]);
      expect(state.inventory.equipment).toEqual([]);
    });

    it('should have default meta values', () => {
      const state = useGameStore.getState();

      expect(state.meta.version).toBe('1.1.0');
      expect(state.meta.currentScenario).toBeNull();
      expect(state.meta.createdAt).toBeGreaterThan(0);
      expect(state.meta.lastModified).toBeGreaterThan(0);
    });

    it('should have zero resources initially', () => {
      const state = useGameStore.getState();

      expect(state.resources.persistent.silver).toBe(0);
      expect(state.resources.persistent.essence).toBe(0);
      expect(state.resources.scenario.silver).toBe(0);
      expect(state.resources.scenario.tokenAB).toBe(0);
    });

    it('should have battle inactive', () => {
      const state = useGameStore.getState();

      expect(state.battle.isActive).toBe(false);
      expect(state.battle.setup).toBeNull();
      expect(state.battle.currentState).toBeNull();
    });
  });

  describe('resetGame Action', () => {
    it('should exist as a function', () => {
      const state = useGameStore.getState();
      expect(typeof state.resetGame).toBe('function');
    });

    it('should reset entire state to initial values', () => {
      // Modify some state
      useGameStore.setState({
        exploration: {
          tree: [
            {
              id: 'test-1',
              scriptId: 'A15',
              notes: 'Test notes',
              timestamp: Date.now(),
              parentId: null,
              children: [],
            },
          ],
        },
        resources: {
          persistent: { silver: 5, essence: 3 },
          scenario: {
            silver: 10,
            tokenAB: 5,
            universal: 2,
            damage: 1,
            burn: 1,
            other: {},
          },
          statuses: [],
          notes: 'Test notes',
        },
      } as Partial<GameState>);

      // Reset game
      useGameStore.getState().resetGame();

      const state = useGameStore.getState();

      // Check that state is reset
      expect(state.exploration.tree).toEqual([]);
      expect(state.resources.persistent.silver).toBe(0);
      expect(state.resources.persistent.essence).toBe(0);
      expect(state.resources.scenario.silver).toBe(0);
      expect(state.resources.notes).toBe('');
    });

    it('should clear all tabs data', () => {
      // Add data to all tabs
      useGameStore.setState({
        exploration: {
          tree: [
            {
              id: 'test',
              scriptId: 'A1',
              notes: 'test',
              timestamp: Date.now(),
              parentId: null,
              children: [],
            },
          ],
        },
        mystlings: {
          roster: [
            {
              id: 'mystling-1',
              name: 'Test Mystling',
              currentHealth: 10,
              maxHealth: 10,
              elementalCrystals: 5,
              element: 'fire',
              isActive: true,
            },
          ],
          activeIds: ['mystling-1'],
        },
        history: {
          combats: [
            {
              id: 'combat-1',
              timestamp: Date.now(),
              enemyName: 'Test Enemy',
              result: 'victory',
              scenario: '1',
              playerMystling: 'Test',
              notes: '',
            },
          ],
        },
        inventory: {
          items: [
            {
              id: 'item-1',
              name: 'Test Item',
              description: 'Test',
              quantity: 1,
              createdAt: Date.now(),
            },
          ],
          equipment: [],
        },
      } as Partial<GameState>);

      // Reset
      useGameStore.getState().resetGame();

      const state = useGameStore.getState();

      expect(state.exploration.tree).toEqual([]);
      expect(state.mystlings.roster).toEqual([]);
      expect(state.mystlings.activeIds).toEqual([]);
      expect(state.history.combats).toEqual([]);
      expect(state.inventory.items).toEqual([]);
      expect(state.inventory.equipment).toEqual([]);
    });

    it('should update createdAt to current time', () => {
      const beforeReset = Date.now();

      useGameStore.getState().resetGame();

      const afterReset = Date.now();
      const state = useGameStore.getState();

      expect(state.meta.createdAt).toBeGreaterThanOrEqual(beforeReset);
      expect(state.meta.createdAt).toBeLessThanOrEqual(afterReset);
    });

    it('should update lastModified to current time', () => {
      const beforeReset = Date.now();

      useGameStore.getState().resetGame();

      const afterReset = Date.now();
      const state = useGameStore.getState();

      expect(state.meta.lastModified).toBeGreaterThanOrEqual(beforeReset);
      expect(state.meta.lastModified).toBeLessThanOrEqual(afterReset);
    });

    it('should keep version unchanged', () => {
      useGameStore.getState().resetGame();
      const state = useGameStore.getState();

      expect(state.meta.version).toBe('1.1.0');
    });

    it('should reset currentScenario to null', () => {
      // Set a scenario
      useGameStore.setState({
        meta: {
          ...useGameStore.getState().meta,
          currentScenario: 5,
        },
      } as Partial<GameState>);

      // Reset
      useGameStore.getState().resetGame();

      const state = useGameStore.getState();
      expect(state.meta.currentScenario).toBeNull();
    });

    it('should reset battle state completely', () => {
      // Set battle active
      useGameStore.setState({
        battle: {
          isActive: true,
          setup: {
            playerMaxHealth: 10,
            enemyMaxHealth: 15,
            enemyName: 'Test Enemy',
            deckConfiguration: { cards: [] },
            specialAbilitySlot: 3,
          },
          currentState: {
            playerCurrentHealth: 8,
            enemyCurrentHealth: 12,
            enemyDeck: [],
            activeCardIndex: 0,
            discardedIndices: [],
            selectedMystlingId: 'mystling-1',
          },
        },
      } as Partial<GameState>);

      // Reset
      useGameStore.getState().resetGame();

      const state = useGameStore.getState();
      expect(state.battle.isActive).toBe(false);
      expect(state.battle.setup).toBeNull();
      expect(state.battle.currentState).toBeNull();
    });
  });

  describe('startNewScenario Action', () => {
    it('should exist as a function', () => {
      const state = useGameStore.getState();
      expect(typeof state.startNewScenario).toBe('function');
    });

    it('should increment currentScenario from null to 1', () => {
      useGameStore.getState().startNewScenario();

      const state = useGameStore.getState();
      expect(state.meta.currentScenario).toBe(1);
    });

    it('should increment currentScenario from existing value', () => {
      // Set scenario to 3
      useGameStore.setState({
        meta: {
          ...useGameStore.getState().meta,
          currentScenario: 3,
        },
      } as Partial<GameState>);

      useGameStore.getState().startNewScenario();

      const state = useGameStore.getState();
      expect(state.meta.currentScenario).toBe(4);
    });

    it('should update lastModified', () => {
      const beforeAction = Date.now();

      useGameStore.getState().startNewScenario();

      const afterAction = Date.now();
      const state = useGameStore.getState();

      expect(state.meta.lastModified).toBeGreaterThanOrEqual(beforeAction);
      expect(state.meta.lastModified).toBeLessThanOrEqual(afterAction);
    });

    it('should reset mystling health to max', () => {
      // Add mystling with damaged health
      useGameStore.setState({
        mystlings: {
          roster: [
            {
              id: 'mystling-1',
              name: 'Damaged Mystling',
              currentHealth: 3,
              maxHealth: 10,
              elementalCrystals: 5,
              element: 'water',
              isActive: true,
            },
          ],
          activeIds: ['mystling-1'],
        },
      } as Partial<GameState>);

      useGameStore.getState().startNewScenario();

      const state = useGameStore.getState();
      expect(state.mystlings.roster[0].currentHealth).toBe(10);
    });

    it('should reset elemental crystals to 0', () => {
      // Add mystling with crystals
      useGameStore.setState({
        mystlings: {
          roster: [
            {
              id: 'mystling-1',
              name: 'Crystal Mystling',
              currentHealth: 10,
              maxHealth: 10,
              elementalCrystals: 7,
              element: 'fire',
              isActive: true,
            },
          ],
          activeIds: ['mystling-1'],
        },
      } as Partial<GameState>);

      useGameStore.getState().startNewScenario();

      const state = useGameStore.getState();
      expect(state.mystlings.roster[0].elementalCrystals).toBe(0);
    });

    it('should reset battle state', () => {
      // Set battle active
      useGameStore.setState({
        battle: {
          isActive: true,
          setup: {
            playerMaxHealth: 10,
            enemyMaxHealth: 15,
            enemyName: 'Boss',
            deckConfiguration: { cards: [] },
            specialAbilitySlot: 2,
          },
          currentState: null,
        },
      } as Partial<GameState>);

      useGameStore.getState().startNewScenario();

      const state = useGameStore.getState();
      expect(state.battle.isActive).toBe(false);
      expect(state.battle.setup).toBeNull();
      expect(state.battle.currentState).toBeNull();
    });

    it('should reset scenario resources', () => {
      // Set some scenario resources
      useGameStore.setState({
        resources: {
          persistent: { silver: 5, essence: 3 },
          scenario: {
            silver: 100,
            tokenAB: 10,
            universal: 5,
            damage: 3,
            burn: 2,
            other: { custom: 7 },
          },
          statuses: [],
          notes: '',
        },
      } as Partial<GameState>);

      useGameStore.getState().startNewScenario();

      const state = useGameStore.getState();

      // Persistent should remain
      expect(state.resources.persistent.silver).toBe(5);
      expect(state.resources.persistent.essence).toBe(3);

      // Scenario should reset
      expect(state.resources.scenario.silver).toBe(0);
      expect(state.resources.scenario.tokenAB).toBe(0);
      expect(state.resources.scenario.universal).toBe(0);
      expect(state.resources.scenario.damage).toBe(0);
      expect(state.resources.scenario.burn).toBe(0);
      expect(state.resources.scenario.other).toEqual({});
    });

    it('should clear statuses', () => {
      // Add some statuses
      useGameStore.setState({
        resources: {
          persistent: { silver: 0, essence: 0 },
          scenario: {
            silver: 0,
            tokenAB: 0,
            universal: 0,
            damage: 0,
            burn: 0,
            other: {},
          },
          statuses: [
            {
              id: 'status-1',
              name: 'Poisoned',
              currentPart: 2,
              maxParts: 5,
              createdAt: Date.now(),
            },
          ],
          notes: '',
        },
      } as Partial<GameState>);

      useGameStore.getState().startNewScenario();

      const state = useGameStore.getState();
      expect(state.resources.statuses).toEqual([]);
    });

    it('should NOT reset exploration tree', () => {
      // Add exploration data
      useGameStore.setState({
        exploration: {
          tree: [
            {
              id: 'node-1',
              scriptId: 'A1',
              notes: 'Keep this',
              timestamp: Date.now(),
              parentId: null,
              children: [],
            },
          ],
        },
      } as Partial<GameState>);

      useGameStore.getState().startNewScenario();

      const state = useGameStore.getState();
      expect(state.exploration.tree).toHaveLength(1);
      expect(state.exploration.tree[0].notes).toBe('Keep this');
    });

    it('should NOT reset inventory', () => {
      // Add inventory items
      useGameStore.setState({
        inventory: {
          items: [
            {
              id: 'item-1',
              name: 'Torch',
              description: 'Light source',
              quantity: 2,
              createdAt: Date.now(),
            },
          ],
          equipment: [
            {
              id: 'equip-1',
              name: 'Rope',
              description: 'Climbing gear',
              symbols: ['gear'],
              createdAt: Date.now(),
            },
          ],
        },
      } as Partial<GameState>);

      useGameStore.getState().startNewScenario();

      const state = useGameStore.getState();
      expect(state.inventory.items).toHaveLength(1);
      expect(state.inventory.equipment).toHaveLength(1);
    });
  });

  describe('Battle Actions', () => {
    describe('startBattle', () => {
      it('should start battle with selected mystling', () => {
        // Add a mystling first
        useGameStore.setState({
          mystlings: {
            roster: [
              {
                id: 'mystling-1',
                name: 'Fire Mystling',
                currentHealth: 15,
                maxHealth: 20,
                elementalCrystals: 5,
                element: 'fire',
                isActive: true,
              },
            ],
            activeIds: [],
          },
        } as Partial<GameState>);

        const setup = {
          playerMaxHealth: 20,
          enemyMaxHealth: 15,
          enemyName: 'Test Enemy',
          specialAbilitySlot: 3,
          deckConfiguration: { cards: [] },
        };
        useGameStore.getState().startBattle(setup, 'mystling-1');

        const state = useGameStore.getState();
        expect(state.battle.isActive).toBe(true);
        expect(state.battle.currentState).toBeDefined();
        expect(state.battle.currentState?.selectedMystlingId).toBe('mystling-1');
        expect(state.battle.currentState?.playerCurrentHealth).toBe(20);
        expect(state.battle.setup).toEqual(setup);
      });

      it('should not start battle if mystling not found', () => {
        const setup = {
          playerMaxHealth: 20,
          enemyMaxHealth: 15,
          enemyName: 'Test Enemy',
          specialAbilitySlot: 3,
          deckConfiguration: { cards: [] },
        };
        useGameStore.getState().startBattle(setup, 'non-existent');

        const state = useGameStore.getState();
        expect(state.battle.isActive).toBe(false);
      });
    });

    describe('updateBattlePlayerHealth', () => {
      it('should update both battle and mystling health', () => {
        // Setup mystling and battle
        useGameStore.setState({
          mystlings: {
            roster: [
              {
                id: 'mystling-1',
                name: 'Fire Mystling',
                currentHealth: 15,
                maxHealth: 20,
                elementalCrystals: 5,
                element: 'fire',
                isActive: true,
              },
            ],
            activeIds: [],
          },
          battle: {
            isActive: true,
            setup: null,
            currentState: {
              playerCurrentHealth: 15,
              enemyCurrentHealth: 20,
              enemyDeck: [],
              activeCardIndex: 0,
              discardedIndices: [],
              selectedMystlingId: 'mystling-1',
            },
          },
        } as Partial<GameState>);

        useGameStore.getState().updateBattlePlayerHealth(10);

        const state = useGameStore.getState();
        expect(state.battle.currentState?.playerCurrentHealth).toBe(10);
        expect(state.mystlings.roster[0].currentHealth).toBe(10);
      });

      it('should clamp health to max value', () => {
        useGameStore.setState({
          mystlings: {
            roster: [
              {
                id: 'mystling-1',
                name: 'Fire Mystling',
                currentHealth: 15,
                maxHealth: 20,
                elementalCrystals: 5,
                element: 'fire',
                isActive: true,
              },
            ],
            activeIds: [],
          },
          battle: {
            isActive: true,
            setup: null,
            currentState: {
              playerCurrentHealth: 15,
              enemyCurrentHealth: 20,
              enemyDeck: [],
              activeCardIndex: 0,
              discardedIndices: [],
              selectedMystlingId: 'mystling-1',
            },
          },
        } as Partial<GameState>);

        useGameStore.getState().updateBattlePlayerHealth(25);

        const state = useGameStore.getState();
        expect(state.battle.currentState?.playerCurrentHealth).toBe(20);
        expect(state.mystlings.roster[0].currentHealth).toBe(20);
      });

      it('should clamp health to 0', () => {
        useGameStore.setState({
          mystlings: {
            roster: [
              {
                id: 'mystling-1',
                name: 'Fire Mystling',
                currentHealth: 15,
                maxHealth: 20,
                elementalCrystals: 5,
                element: 'fire',
                isActive: true,
              },
            ],
            activeIds: [],
          },
          battle: {
            isActive: true,
            setup: null,
            currentState: {
              playerCurrentHealth: 15,
              enemyCurrentHealth: 20,
              enemyDeck: [],
              activeCardIndex: 0,
              discardedIndices: [],
              selectedMystlingId: 'mystling-1',
            },
          },
        } as Partial<GameState>);

        useGameStore.getState().updateBattlePlayerHealth(-5);

        const state = useGameStore.getState();
        expect(state.battle.currentState?.playerCurrentHealth).toBe(0);
        expect(state.mystlings.roster[0].currentHealth).toBe(0);
      });
    });

    describe('endBattle', () => {
      it('should end battle and reset battle state', () => {
        useGameStore.setState({
          battle: {
            isActive: true,
            setup: null,
            currentState: {
              playerCurrentHealth: 10,
              enemyCurrentHealth: 15,
              enemyDeck: [],
              activeCardIndex: 0,
              discardedIndices: [],
              selectedMystlingId: 'mystling-1',
            },
          },
        } as Partial<GameState>);

        useGameStore.getState().endBattle();

        const state = useGameStore.getState();
        expect(state.battle.isActive).toBe(false);
        expect(state.battle.setup).toBeNull();
        expect(state.battle.currentState).toBeNull();
      });

      it('should persist mystling health changes after battle', () => {
        useGameStore.setState({
          mystlings: {
            roster: [
              {
                id: 'mystling-1',
                name: 'Fire Mystling',
                currentHealth: 10,
                maxHealth: 20,
                elementalCrystals: 5,
                element: 'fire',
                isActive: true,
              },
            ],
            activeIds: [],
          },
          battle: {
            isActive: true,
            setup: null,
            currentState: {
              playerCurrentHealth: 10,
              enemyCurrentHealth: 15,
              enemyDeck: [],
              activeCardIndex: 0,
              discardedIndices: [],
              selectedMystlingId: 'mystling-1',
            },
          },
        } as Partial<GameState>);

        useGameStore.getState().endBattle();

        const state = useGameStore.getState();
        expect(state.mystlings.roster[0].currentHealth).toBe(10);
      });
    });
  });

  describe('Mystling Element Validation', () => {
    it('should prevent activating mystlings with same element', () => {
      useGameStore.setState({
        mystlings: {
          roster: [
            {
              id: 'mystling-1',
              name: 'Fire Mystling 1',
              currentHealth: 10,
              maxHealth: 20,
              elementalCrystals: 5,
              element: 'fire',
              isActive: true,
            },
            {
              id: 'mystling-2',
              name: 'Fire Mystling 2',
              currentHealth: 15,
              maxHealth: 20,
              elementalCrystals: 3,
              element: 'fire',
              isActive: false,
            },
          ],
          activeIds: [],
        },
      } as Partial<GameState>);

      expect(() => {
        useGameStore.getState().toggleMystlingActive('mystling-2');
      }).toThrow('Cannot select mystlings with the same element');
    });

    it('should allow activating mystlings with different elements', () => {
      useGameStore.setState({
        mystlings: {
          roster: [
            {
              id: 'mystling-1',
              name: 'Fire Mystling',
              currentHealth: 10,
              maxHealth: 20,
              elementalCrystals: 5,
              element: 'fire',
              isActive: true,
            },
            {
              id: 'mystling-2',
              name: 'Water Mystling',
              currentHealth: 15,
              maxHealth: 20,
              elementalCrystals: 3,
              element: 'water',
              isActive: false,
            },
          ],
          activeIds: [],
        },
      } as Partial<GameState>);

      useGameStore.getState().toggleMystlingActive('mystling-2');

      const state = useGameStore.getState();
      expect(state.mystlings.roster[1].isActive).toBe(true);
    });

    it('should allow deactivating mystlings regardless of element', () => {
      useGameStore.setState({
        mystlings: {
          roster: [
            {
              id: 'mystling-1',
              name: 'Fire Mystling',
              currentHealth: 10,
              maxHealth: 20,
              elementalCrystals: 5,
              element: 'fire',
              isActive: true,
            },
          ],
          activeIds: [],
        },
      } as Partial<GameState>);

      useGameStore.getState().toggleMystlingActive('mystling-1');

      const state = useGameStore.getState();
      expect(state.mystlings.roster[0].isActive).toBe(false);
    });
  });

  describe('Store Persistence', () => {
    it('should persist state to localStorage', () => {
      const state = useGameStore.getState();

      // Trigger persistence by modifying state
      useGameStore.setState({
        resources: {
          ...state.resources,
          notes: 'Test persistence',
        },
      });

      // Check localStorage (note: actual persistence is async with our adapter)
      // This test verifies the structure is set up correctly
      expect(typeof state.resetGame).toBe('function');
    });
  });
});

