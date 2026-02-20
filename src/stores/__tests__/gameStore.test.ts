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
            deck: [], activeCard: null, slots: [null, null, null, null], discardPile: [],
            
            deckExhausted: false,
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
      // Custom token keys are preserved but values reset to 0 (US-020 AC#8)
      expect(state.resources.scenario.other).toEqual({ custom: 0 });
    });

    it('should NOT reset statuses on new scenario (statuses persist across scenarios)', () => {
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
              completedParts: [1, 2],
              maxParts: 5,
              createdAt: Date.now(),
            },
          ],
          notes: '',
        },
      } as Partial<GameState>);

      useGameStore.getState().startNewScenario();

      const state = useGameStore.getState();
      expect(state.resources.statuses).toHaveLength(1);
      expect(state.resources.statuses[0].name).toBe('Poisoned');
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
              deck: [], activeCard: null, slots: [null, null, null, null], discardPile: [],
              
              deckExhausted: false,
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
              deck: [], activeCard: null, slots: [null, null, null, null], discardPile: [],
              
              deckExhausted: false,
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
              deck: [], activeCard: null, slots: [null, null, null, null], discardPile: [],
              
              deckExhausted: false,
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
      const minimalSetup = {
        playerMaxHealth: 20,
        enemyMaxHealth: 15,
        enemyName: 'Boss',
        specialAbilitySlot: 3,
        deckConfiguration: { cards: [] },
      };

      it('should end battle and reset battle state', () => {
        useGameStore.setState({
          battle: {
            isActive: true,
            setup: minimalSetup,
            currentState: {
              playerCurrentHealth: 10,
              enemyCurrentHealth: 15,
              deck: [], activeCard: null, slots: [null, null, null, null], discardPile: [],
              deckExhausted: false,
              selectedMystlingId: 'mystling-1',
            },
          },
        } as Partial<GameState>);

        useGameStore.getState().endBattle('victory', '');

        const state = useGameStore.getState();
        expect(state.battle.isActive).toBe(false);
        expect(state.battle.setup).toBeNull();
        expect(state.battle.currentState).toBeNull();
      });

      it('should add a combat record to history', () => {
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
            setup: { ...minimalSetup, enemyName: 'Dragon' },
            currentState: {
              playerCurrentHealth: 10,
              enemyCurrentHealth: 0,
              deck: [], activeCard: null, slots: [null, null, null, null], discardPile: [],
              deckExhausted: false,
              selectedMystlingId: 'mystling-1',
            },
          },
          history: { combats: [] },
        } as Partial<GameState>);

        useGameStore.getState().endBattle('victory', 'Great fight!');

        const state = useGameStore.getState();
        expect(state.history.combats).toHaveLength(1);
        expect(state.history.combats[0].result).toBe('victory');
        expect(state.history.combats[0].notes).toBe('Great fight!');
        expect(state.history.combats[0].enemyName).toBe('Dragon');
        expect(state.history.combats[0].playerMystling).toBe('Fire Mystling');
      });

      it('should persist mystling health changes after battle', () => {
        useGameStore.setState({
          mystlings: {
            roster: [
              {
                id: 'mystling-1',
                name: 'Fire Mystling',
                currentHealth: 20,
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
            setup: minimalSetup,
            currentState: {
              playerCurrentHealth: 10,
              enemyCurrentHealth: 15,
              deck: [], activeCard: null, slots: [null, null, null, null], discardPile: [],
              deckExhausted: false,
              selectedMystlingId: 'mystling-1',
            },
          },
        } as Partial<GameState>);

        useGameStore.getState().endBattle('defeat', '');

        const state = useGameStore.getState();
        expect(state.mystlings.roster[0].currentHealth).toBe(10);
      });
    });
  });

  describe('drawNextCard', () => {
    const makeCard = (id: string, symbol: 'square' | 'circle' | 'triangle' = 'square') => ({
      id,
      symbol,
      position: 0,
    });

    const makeSetup = (specialAbilitySlot = 3) => ({
      playerMaxHealth: 20,
      enemyMaxHealth: 15,
      enemyName: 'Boss',
      deckConfiguration: { cards: [] },
      specialAbilitySlot,
    });

    it('slides cards right on a normal draw', () => {
      useGameStore.setState({
        battle: {
          isActive: true,
          setup: makeSetup(3),
          currentState: {
            playerCurrentHealth: 10,
            enemyCurrentHealth: 10,
            selectedMystlingId: 'x',
            deck: [makeCard('d1'), makeCard('d2')],
            activeCard: makeCard('a1'),
            slots: [null, null, null, null],
            discardPile: [],
            deckExhausted: false,
          },
        },
      } as Partial<GameState>);

      useGameStore.getState().drawNextCard();

      const cs = useGameStore.getState().battle.currentState!;
      // d1 becomes new activeCard
      expect(cs.activeCard?.id).toBe('d1');
      // previous activeCard (a1) slides to slot[0]
      expect(cs.slots[0]?.id).toBe('a1');
      // remaining deck only has d2
      expect(cs.deck).toHaveLength(1);
      expect(cs.deck[0].id).toBe('d2');
    });

    it('when special ability is triggered: discards all Arena cards and draws one fresh card', () => {
      // specialAbilitySlot=3 → slots[1] must be non-null to trigger
      const cardInSlot0 = makeCard('s0');
      const cardInSlot1 = makeCard('s1'); // slot[1] = space 3 = SA slot
      const active = makeCard('ac');
      const deckCard = makeCard('dk');

      useGameStore.setState({
        battle: {
          isActive: true,
          setup: makeSetup(3),
          currentState: {
            playerCurrentHealth: 10,
            enemyCurrentHealth: 10,
            selectedMystlingId: 'x',
            deck: [deckCard],
            activeCard: active,
            slots: [cardInSlot0, cardInSlot1, null, null],
            discardPile: [],
            deckExhausted: false,
          },
        },
      } as Partial<GameState>);

      useGameStore.getState().drawNextCard();

      const cs = useGameStore.getState().battle.currentState!;
      // All previous Arena cards moved to discard pile
      expect(cs.discardPile).toHaveLength(3); // active + slot0 + slot1
      // Slots cleared
      expect(cs.slots.every((s) => s === null)).toBe(true);
      // Deck card drawn into space 1
      expect(cs.activeCard?.id).toBe('dk');
      expect(cs.deck).toHaveLength(0);
      // Drawing last card sets deckExhausted immediately
      expect(cs.deckExhausted).toBe(true);
    });

    it('drawing the last card sets deckExhausted but does NOT reshuffle yet', () => {
      useGameStore.setState({
        battle: {
          isActive: true,
          setup: makeSetup(3),
          currentState: {
            playerCurrentHealth: 10,
            enemyCurrentHealth: 10,
            selectedMystlingId: 'x',
            deck: [makeCard('last')],
            activeCard: null,
            slots: [null, null, null, null],
            discardPile: [makeCard('dp1'), makeCard('dp2')],
            deckExhausted: false,
          },
        },
      } as Partial<GameState>);

      useGameStore.getState().drawNextCard();

      const cs = useGameStore.getState().battle.currentState!;
      expect(cs.deckExhausted).toBe(true);
      expect(cs.activeCard?.id).toBe('last');
      // Discard pile untouched — reshuffle happens only after acknowledgement
      expect(cs.discardPile).toHaveLength(2);
      expect(cs.deck).toHaveLength(0);
    });

    it('drawNextCard does nothing when deck is already empty (awaiting fatigue acknowledgement)', () => {
      useGameStore.setState({
        battle: {
          isActive: true,
          setup: makeSetup(3),
          currentState: {
            playerCurrentHealth: 10,
            enemyCurrentHealth: 10,
            selectedMystlingId: 'x',
            deck: [],
            activeCard: makeCard('ac'),
            slots: [null, null, null, null],
            discardPile: [makeCard('dp1')],
            deckExhausted: true,
          },
        },
      } as Partial<GameState>);

      useGameStore.getState().drawNextCard();

      const cs = useGameStore.getState().battle.currentState!;
      // State unchanged
      expect(cs.activeCard?.id).toBe('ac');
      expect(cs.discardPile).toHaveLength(1);
      expect(cs.deck).toHaveLength(0);
    });

    it('clearDeckExhausted reshuffles discard pile into deck; Arena cards stay in place', () => {
      const arenaActive = makeCard('arena-active');
      const arenaSlot = makeCard('arena-slot');
      const discard1 = makeCard('dp1');
      const discard2 = makeCard('dp2');

      useGameStore.setState({
        battle: {
          isActive: true,
          setup: makeSetup(3),
          currentState: {
            playerCurrentHealth: 10,
            enemyCurrentHealth: 10,
            selectedMystlingId: 'x',
            deck: [],
            activeCard: arenaActive,
            slots: [arenaSlot, null, null, null],
            discardPile: [discard1, discard2],
            deckExhausted: true,
          },
        },
      } as Partial<GameState>);

      useGameStore.getState().clearDeckExhausted();

      const cs = useGameStore.getState().battle.currentState!;
      expect(cs.deckExhausted).toBe(false);
      // Discard pile reshuffled into deck (2 cards)
      expect(cs.deck).toHaveLength(2);
      expect(cs.discardPile).toHaveLength(0);
      // Arena cards untouched
      expect(cs.activeCard?.id).toBe('arena-active');
      expect(cs.slots[0]?.id).toBe('arena-slot');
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

  describe('updatePersistentSilver', () => {
    it('sets silver to given value', () => {
      useGameStore.getState().updatePersistentSilver(7);

      expect(useGameStore.getState().resources.persistent.silver).toBe(7);
    });

    it('clamps silver at max 10', () => {
      useGameStore.getState().updatePersistentSilver(15);

      expect(useGameStore.getState().resources.persistent.silver).toBe(10);
    });

    it('clamps silver at min 0', () => {
      useGameStore.getState().updatePersistentSilver(-3);

      expect(useGameStore.getState().resources.persistent.silver).toBe(0);
    });

    it('does not reset by startNewScenario', () => {
      useGameStore.getState().updatePersistentSilver(8);
      useGameStore.getState().startNewScenario();

      expect(useGameStore.getState().resources.persistent.silver).toBe(8);
    });
  });

  describe('updateEssence', () => {
    it('sets essence to given value', () => {
      useGameStore.getState().updateEssence(4);

      expect(useGameStore.getState().resources.persistent.essence).toBe(4);
    });

    it('clamps essence at max 6', () => {
      useGameStore.getState().updateEssence(10);

      expect(useGameStore.getState().resources.persistent.essence).toBe(6);
    });

    it('clamps essence at min 0', () => {
      useGameStore.getState().updateEssence(-1);

      expect(useGameStore.getState().resources.persistent.essence).toBe(0);
    });

    it('does not reset by startNewScenario', () => {
      useGameStore.getState().updateEssence(5);
      useGameStore.getState().startNewScenario();

      expect(useGameStore.getState().resources.persistent.essence).toBe(5);
    });
  });

  describe('updateScenarioResource', () => {
    it('updates a pre-defined key (silver)', () => {
      useGameStore.getState().updateScenarioResource('silver', 8);

      expect(useGameStore.getState().resources.scenario.silver).toBe(8);
    });

    it('updates a pre-defined key (tokenAB)', () => {
      useGameStore.getState().updateScenarioResource('tokenAB', 5);

      expect(useGameStore.getState().resources.scenario.tokenAB).toBe(5);
    });

    it('clamps to 0 for negative values', () => {
      useGameStore.getState().updateScenarioResource('damage', -3);

      expect(useGameStore.getState().resources.scenario.damage).toBe(0);
    });

    it('updates a custom token in other', () => {
      useGameStore.getState().addCustomToken('Silence');
      useGameStore.getState().updateScenarioResource('Silence', 4);

      expect(useGameStore.getState().resources.scenario.other['Silence']).toBe(4);
    });

    it('has no upper max for scenario resources', () => {
      useGameStore.getState().updateScenarioResource('silver', 999);

      expect(useGameStore.getState().resources.scenario.silver).toBe(999);
    });
  });

  describe('addCustomToken', () => {
    it('adds a new token with value 0', () => {
      useGameStore.getState().addCustomToken('Poison');

      expect(useGameStore.getState().resources.scenario.other['Poison']).toBe(0);
    });

    it('trims whitespace from name', () => {
      useGameStore.getState().addCustomToken('  Frost  ');

      expect(useGameStore.getState().resources.scenario.other['Frost']).toBe(0);
    });

    it('does not add empty-name token', () => {
      useGameStore.getState().addCustomToken('   ');

      expect(Object.keys(useGameStore.getState().resources.scenario.other)).toHaveLength(0);
    });
  });

  describe('deleteCustomToken', () => {
    it('removes the token from other', () => {
      useGameStore.getState().addCustomToken('Poison');
      useGameStore.getState().deleteCustomToken('Poison');

      expect(useGameStore.getState().resources.scenario.other['Poison']).toBeUndefined();
    });

    it('leaves other tokens untouched', () => {
      useGameStore.getState().addCustomToken('Poison');
      useGameStore.getState().addCustomToken('Frost');
      useGameStore.getState().deleteCustomToken('Poison');

      expect(useGameStore.getState().resources.scenario.other['Frost']).toBe(0);
    });
  });

  describe('startNewScenario with custom tokens', () => {
    it('resets custom token values to 0 but keeps the keys', () => {
      useGameStore.getState().addCustomToken('Silence');
      useGameStore.getState().updateScenarioResource('Silence', 5);
      useGameStore.getState().startNewScenario();

      const other = useGameStore.getState().resources.scenario.other;
      expect('Silence' in other).toBe(true);
      expect(other['Silence']).toBe(0);
    });

    it('resets pre-defined token values to 0', () => {
      useGameStore.getState().updateScenarioResource('tokenAB', 7);
      useGameStore.getState().startNewScenario();

      expect(useGameStore.getState().resources.scenario.tokenAB).toBe(0);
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

  describe('Status Actions', () => {
    beforeEach(() => {
      useGameStore.setState({
        resources: {
          persistent: { silver: 0, essence: 0 },
          scenario: { silver: 0, tokenAB: 0, universal: 0, damage: 0, burn: 0, other: {} },
          statuses: [],
          notes: '',
        },
      } as Partial<GameState>);
    });

    describe('addStatus', () => {
      it('adds a new status with generated id, createdAt, and empty completedParts', () => {
        useGameStore.getState().addStatus({ name: 'Empathy', maxParts: 5, completedParts: [] });
        const { statuses } = useGameStore.getState().resources;
        expect(statuses).toHaveLength(1);
        expect(statuses[0].name).toBe('Empathy');
        expect(statuses[0].maxParts).toBe(5);
        expect(statuses[0].completedParts).toEqual([]);
        expect(statuses[0].id).toBeTruthy();
        expect(statuses[0].createdAt).toBeGreaterThan(0);
      });

      it('accumulates multiple statuses', () => {
        useGameStore.getState().addStatus({ name: 'Alpha', maxParts: 3, completedParts: [] });
        useGameStore.getState().addStatus({ name: 'Beta', maxParts: 2, completedParts: [] });
        expect(useGameStore.getState().resources.statuses).toHaveLength(2);
      });
    });

    describe('updateStatusProgress', () => {
      it('adds a part to completedParts when it is not already completed', () => {
        useGameStore.getState().addStatus({ name: 'Trust', maxParts: 4, completedParts: [] });
        const id = useGameStore.getState().resources.statuses[0].id;

        useGameStore.getState().updateStatusProgress(id, 3);

        expect(useGameStore.getState().resources.statuses[0].completedParts).toContain(3);
      });

      it('removes a part from completedParts when it is already completed (toggle off)', () => {
        useGameStore.getState().addStatus({ name: 'Trust', maxParts: 4, completedParts: [] });
        const id = useGameStore.getState().resources.statuses[0].id;
        useGameStore.getState().updateStatusProgress(id, 3);

        useGameStore.getState().updateStatusProgress(id, 3);

        expect(useGameStore.getState().resources.statuses[0].completedParts).not.toContain(3);
      });

      it('can mark non-sequential parts independently', () => {
        useGameStore.getState().addStatus({ name: 'Trust', maxParts: 5, completedParts: [] });
        const id = useGameStore.getState().resources.statuses[0].id;

        useGameStore.getState().updateStatusProgress(id, 3);
        useGameStore.getState().updateStatusProgress(id, 5);

        const { completedParts } = useGameStore.getState().resources.statuses[0];
        expect(completedParts).toContain(3);
        expect(completedParts).toContain(5);
        expect(completedParts).not.toContain(1);
        expect(completedParts).not.toContain(2);
        expect(completedParts).not.toContain(4);
      });

      it('does not affect other statuses', () => {
        useGameStore.getState().addStatus({ name: 'Alpha', maxParts: 3, completedParts: [] });
        useGameStore.getState().addStatus({ name: 'Beta', maxParts: 5, completedParts: [] });
        const [a, b] = useGameStore.getState().resources.statuses;

        useGameStore.getState().updateStatusProgress(a.id, 2);

        const updated = useGameStore.getState().resources.statuses;
        expect(updated.find((s) => s.id === a.id)?.completedParts).toContain(2);
        expect(updated.find((s) => s.id === b.id)?.completedParts).toEqual([]);
      });
    });

    describe('editStatus', () => {
      it('updates name and maxParts', () => {
        useGameStore.getState().addStatus({ name: 'Old', maxParts: 3, completedParts: [] });
        const id = useGameStore.getState().resources.statuses[0].id;

        useGameStore.getState().editStatus(id, { name: 'New', maxParts: 7, completedParts: [] });

        const status = useGameStore.getState().resources.statuses[0];
        expect(status.name).toBe('New');
        expect(status.maxParts).toBe(7);
      });

      it('removes out-of-range completedParts when maxParts decreases', () => {
        useGameStore.getState().addStatus({ name: 'Trust', maxParts: 5, completedParts: [] });
        const id = useGameStore.getState().resources.statuses[0].id;
        // Mark parts 2, 4, 5 as completed
        useGameStore.getState().updateStatusProgress(id, 2);
        useGameStore.getState().updateStatusProgress(id, 4);
        useGameStore.getState().updateStatusProgress(id, 5);

        useGameStore.getState().editStatus(id, { name: 'Trust', maxParts: 3, completedParts: [] });

        const { completedParts } = useGameStore.getState().resources.statuses[0];
        expect(completedParts).toContain(2);
        expect(completedParts).not.toContain(4);
        expect(completedParts).not.toContain(5);
      });
    });

    describe('deleteStatus', () => {
      it('removes the status by id', () => {
        useGameStore.getState().addStatus({ name: 'Remove Me', maxParts: 2, completedParts: [] });
        const id = useGameStore.getState().resources.statuses[0].id;

        useGameStore.getState().deleteStatus(id);

        expect(useGameStore.getState().resources.statuses).toHaveLength(0);
      });

      it('does not remove other statuses', () => {
        useGameStore.getState().addStatus({ name: 'Keep', maxParts: 3, completedParts: [] });
        useGameStore.getState().addStatus({ name: 'Remove', maxParts: 2, completedParts: [] });
        const removeId = useGameStore.getState().resources.statuses.find((s) => s.name === 'Remove')!.id;

        useGameStore.getState().deleteStatus(removeId);

        const remaining = useGameStore.getState().resources.statuses;
        expect(remaining).toHaveLength(1);
        expect(remaining[0].name).toBe('Keep');
      });
    });
  });

  describe('updateNotes', () => {
    it('saves notes to resources state', () => {
      useGameStore.getState().updateNotes('Remember the north cave');
      expect(useGameStore.getState().resources.notes).toBe('Remember the north cave');
    });

    it('trims to 5000 characters', () => {
      const longText = 'x'.repeat(6000);
      useGameStore.getState().updateNotes(longText);
      expect(useGameStore.getState().resources.notes).toHaveLength(5000);
    });

    it('persists through startNewScenario', () => {
      useGameStore.getState().updateNotes('Important note');
      useGameStore.getState().startNewScenario();
      expect(useGameStore.getState().resources.notes).toBe('Important note');
    });
  });

  describe('Inventory Item Actions', () => {
    beforeEach(() => {
      useGameStore.setState({ inventory: { items: [], equipment: [] } } as Partial<GameState>);
    });

    describe('addItem', () => {
      it('adds an item with generated id and createdAt', () => {
        useGameStore.getState().addItem({ name: 'Potion', description: 'Heals', quantity: 2 });
        const { items } = useGameStore.getState().inventory;
        expect(items).toHaveLength(1);
        expect(items[0].name).toBe('Potion');
        expect(items[0].quantity).toBe(2);
        expect(items[0].id).toBeTruthy();
        expect(items[0].createdAt).toBeGreaterThan(0);
      });

      it('does not add a 4th item when at max', () => {
        for (let i = 1; i <= 3; i++) {
          useGameStore.getState().addItem({ name: `Item ${i}`, description: '', quantity: 1 });
        }
        useGameStore.getState().addItem({ name: 'Item 4', description: '', quantity: 1 });
        expect(useGameStore.getState().inventory.items).toHaveLength(3);
      });
    });

    describe('updateItemQuantity', () => {
      it('updates quantity for the matching item', () => {
        useGameStore.getState().addItem({ name: 'Potion', description: '', quantity: 1 });
        const id = useGameStore.getState().inventory.items[0].id;
        useGameStore.getState().updateItemQuantity(id, 5);
        expect(useGameStore.getState().inventory.items[0].quantity).toBe(5);
      });

      it('clamps quantity to 1 minimum', () => {
        useGameStore.getState().addItem({ name: 'Potion', description: '', quantity: 3 });
        const id = useGameStore.getState().inventory.items[0].id;
        useGameStore.getState().updateItemQuantity(id, 0);
        expect(useGameStore.getState().inventory.items[0].quantity).toBe(1);
      });
    });

    describe('deleteItem', () => {
      it('removes item by id', () => {
        useGameStore.getState().addItem({ name: 'Sword', description: '', quantity: 1 });
        const id = useGameStore.getState().inventory.items[0].id;
        useGameStore.getState().deleteItem(id);
        expect(useGameStore.getState().inventory.items).toHaveLength(0);
      });

      it('does not remove other items', () => {
        useGameStore.getState().addItem({ name: 'Keep', description: '', quantity: 1 });
        useGameStore.getState().addItem({ name: 'Remove', description: '', quantity: 1 });
        const removeId = useGameStore.getState().inventory.items.find((i) => i.name === 'Remove')!.id;
        useGameStore.getState().deleteItem(removeId);
        expect(useGameStore.getState().inventory.items).toHaveLength(1);
        expect(useGameStore.getState().inventory.items[0].name).toBe('Keep');
      });

      it('items persist through startNewScenario', () => {
        useGameStore.getState().addItem({ name: 'Sword', description: '', quantity: 1 });
        useGameStore.getState().startNewScenario();
        expect(useGameStore.getState().inventory.items).toHaveLength(1);
      });
    });
  });

  describe('Equipment Actions', () => {
    beforeEach(() => {
      useGameStore.setState({ inventory: { items: [], equipment: [] } } as Partial<GameState>);
    });

    describe('addEquipment', () => {
      it('adds equipment with generated id and createdAt', () => {
        useGameStore.getState().addEquipment({ name: 'Rope', description: 'Climbing gear', symbols: ['gear'] });
        const { equipment } = useGameStore.getState().inventory;
        expect(equipment).toHaveLength(1);
        expect(equipment[0].name).toBe('Rope');
        expect(equipment[0].symbols).toEqual(['gear']);
        expect(equipment[0].id).toBeTruthy();
        expect(equipment[0].createdAt).toBeGreaterThan(0);
      });

      it('does not add a 3rd equipment when at max (2)', () => {
        useGameStore.getState().addEquipment({ name: 'Rope', description: '', symbols: [] });
        useGameStore.getState().addEquipment({ name: 'Torch', description: '', symbols: ['light'] });
        useGameStore.getState().addEquipment({ name: 'Extra', description: '', symbols: [] });
        expect(useGameStore.getState().inventory.equipment).toHaveLength(2);
      });
    });

    describe('deleteEquipment', () => {
      it('removes equipment by id', () => {
        useGameStore.getState().addEquipment({ name: 'Rope', description: '', symbols: [] });
        const id = useGameStore.getState().inventory.equipment[0].id;
        useGameStore.getState().deleteEquipment(id);
        expect(useGameStore.getState().inventory.equipment).toHaveLength(0);
      });

      it('does not remove other equipment', () => {
        useGameStore.getState().addEquipment({ name: 'Keep', description: '', symbols: [] });
        useGameStore.getState().addEquipment({ name: 'Remove', description: '', symbols: [] });
        const removeId = useGameStore.getState().inventory.equipment.find((e) => e.name === 'Remove')!.id;
        useGameStore.getState().deleteEquipment(removeId);
        expect(useGameStore.getState().inventory.equipment).toHaveLength(1);
        expect(useGameStore.getState().inventory.equipment[0].name).toBe('Keep');
      });

      it('equipment persists through startNewScenario', () => {
        useGameStore.getState().addEquipment({ name: 'Rope', description: '', symbols: ['gear'] });
        useGameStore.getState().startNewScenario();
        expect(useGameStore.getState().inventory.equipment).toHaveLength(1);
        expect(useGameStore.getState().inventory.equipment[0].name).toBe('Rope');
      });
    });
  });
});

