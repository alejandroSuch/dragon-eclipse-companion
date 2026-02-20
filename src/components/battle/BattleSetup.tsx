import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { v4 as uuidv4 } from 'uuid';
import type { Mystling, BattleSetup as BattleSetupType, EnemyCardConfig, MystlingElement } from '@/types';
import { ELEMENT_EMOJIS } from '@/utils/elements';
import EnemyDeckConfigComponent from './EnemyDeckConfig';

interface BattleSetupProps {
  mystlings: Mystling[];
  onStartBattle: (setup: BattleSetupType, selectedMystlingId: string) => void;
  isCollapsed?: boolean;
  currentSetup?: BattleSetupType | null;
  onEdit?: () => void;
}

interface ErrorState {
  playerMaxHealth?: string;
  enemyName?: string;
  enemyMaxHealth?: string;
  specialAbilitySlot?: string;
}

export default function BattleSetup({
  mystlings,
  onStartBattle,
  isCollapsed = false,
  currentSetup = null,
  onEdit,
}: BattleSetupProps) {
  const { t } = useTranslation();
  const activeMystlings = mystlings.filter((m) => m.isActive);

  // Form state
  const [selectedMystlingId, setSelectedMystlingId] = useState<string>(
    activeMystlings[0]?.id || ''
  );
  const [playerMaxHealth, setPlayerMaxHealth] = useState<number>(
    activeMystlings[0]?.maxHealth || 1
  );
  const [enemyName, setEnemyName] = useState<string>('');
  const [enemyElement, setEnemyElement] = useState<MystlingElement | ''>('');
  const [enemyMaxHealth, setEnemyMaxHealth] = useState<number>(1);
  const [specialAbilitySlot, setSpecialAbilitySlot] = useState<number>(3);
  const [cards, setCards] = useState<EnemyCardConfig[]>([
    { id: uuidv4(), symbol: 'square', quantity: 2 },
    { id: uuidv4(), symbol: 'circle', quantity: 2 },
    { id: uuidv4(), symbol: 'triangle', quantity: 1 },
  ]);

  // Validation state
  const [errors, setErrors] = useState<ErrorState>({});
  const [hasAttemptedSubmit, setHasAttemptedSubmit] = useState(false);

  const hasActiveMystlings = activeMystlings.length > 0;

  // Auto-fill player health when mystling changes
  useEffect(() => {
    if (selectedMystlingId) {
      const mystling = mystlings.find((m) => m.id === selectedMystlingId);
      if (mystling) {
        setPlayerMaxHealth(mystling.maxHealth);
      }
    }
  }, [selectedMystlingId, mystlings]);

  // Validation function
  const validate = useCallback((): boolean => {
    const newErrors: ErrorState = {};

    if (isNaN(playerMaxHealth) || playerMaxHealth < 1 || playerMaxHealth > 99) {
      newErrors.playerMaxHealth = t('validation.min_max_range', { min: 1, max: 99 });
    }

    if (enemyName.length > 50) {
      newErrors.enemyName = t('validation.max_length', { max: 50 });
    }

    if (isNaN(enemyMaxHealth)) {
      newErrors.enemyMaxHealth = t('validation.required');
    } else if (enemyMaxHealth < 1 || enemyMaxHealth > 99) {
      newErrors.enemyMaxHealth = t('validation.min_max_range', { min: 1, max: 99 });
    }

    if (isNaN(specialAbilitySlot)) {
      newErrors.specialAbilitySlot = t('validation.required');
    } else if (specialAbilitySlot < 1 || specialAbilitySlot > 5) {
      newErrors.specialAbilitySlot = t('validation.min_max_range', { min: 1, max: 5 });
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [playerMaxHealth, enemyName, enemyMaxHealth, specialAbilitySlot, t]);

  // Real-time validation after first submit attempt
  useEffect(() => {
    if (hasAttemptedSubmit) {
      validate();
    }
  }, [hasAttemptedSubmit, validate]);

  const handleStartBattle = () => {
    setHasAttemptedSubmit(true);

    if (!validate() || !selectedMystlingId) {
      return;
    }

    const setup: BattleSetupType = {
      playerMaxHealth,
      enemyMaxHealth,
      enemyName: enemyName.trim(),
      enemyElement: enemyElement || undefined,
      specialAbilitySlot,
      deckConfiguration: { cards },
    };

    onStartBattle(setup, selectedMystlingId);
  };

  // Empty state - no active mystlings
  if (!hasActiveMystlings) {
    return (
      <div className="flex items-center justify-center h-full min-h-[400px] text-center p-8">
        <div className="max-w-md">
          <div className="text-6xl mb-4">⚔️</div>
          <p className="text-lg text-gray-600 mb-2">
            {t('battle.no_active_mystlings_message')}
          </p>
          <p className="text-sm text-gray-500">
            {t('battle.no_active_mystlings_hint')}
          </p>
        </div>
      </div>
    );
  }

  // Collapsed summary view
  if (isCollapsed && currentSetup) {
    return (
      <div className="bg-white rounded-lg shadow-md p-4 mb-4">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-medium text-gray-700">
              {t('battle.battle_configuration')}
            </h3>
            <p className="text-sm text-gray-600">
              {currentSetup.enemyName || t('battle.enemy_name')} • {t('battle.enemy_health')}:{' '}
              {currentSetup.enemyMaxHealth} • {t('battle.special_ability_slot')}:{' '}
              {currentSetup.specialAbilitySlot}
            </p>
          </div>
          {onEdit && (
            <button
              onClick={onEdit}
              className="text-primary hover:underline text-sm font-medium"
            >
              {t('battle.edit_setup')}
            </button>
          )}
        </div>
      </div>
    );
  }

  // Expanded form view
  return (
    <div className="p-4 md:p-6 max-w-2xl mx-auto">
      <h2 className="text-2xl font-bold mb-6">{t('battle.battle_setup')}</h2>

      <div className="bg-white rounded-lg shadow-md p-6 space-y-6">
        {/* Mystling Selector */}
        <div className="space-y-2">
          <label
            htmlFor="mystling-select"
            className="block text-sm font-medium text-gray-700"
          >
            {t('battle.select_mystling')} <span className="text-red-500">*</span>
          </label>
          <select
            id="mystling-select"
            value={selectedMystlingId}
            onChange={(e) => setSelectedMystlingId(e.target.value)}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
          >
            {activeMystlings.map((mystling) => (
              <option key={mystling.id} value={mystling.id}>
                {mystling.name} ({t(`mystlings.elements.${mystling.element}`)}) -{' '}
                {mystling.currentHealth}/{mystling.maxHealth}
              </option>
            ))}
          </select>
        </div>

        {/* Player Max Health */}
        <div className="space-y-2">
          <label
            htmlFor="player-health"
            className="block text-sm font-medium text-gray-700"
          >
            {t('battle.player_max_health')} <span className="text-red-500">*</span>
          </label>
          <input
            id="player-health"
            type="number"
            min={1}
            max={99}
            value={playerMaxHealth}
            onChange={(e) => {
              const value = parseInt(e.target.value);
              setPlayerMaxHealth(isNaN(value) ? 1 : value);
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${
              errors.playerMaxHealth ? 'border-red-500' : 'border-gray-300'
            }`}
            aria-invalid={!!errors.playerMaxHealth}
            aria-describedby={errors.playerMaxHealth ? 'player-health-error' : undefined}
          />
          {errors.playerMaxHealth && (
            <p id="player-health-error" className="text-sm text-red-500">
              {errors.playerMaxHealth}
            </p>
          )}
        </div>

        {/* Enemy Name */}
        <div className="space-y-2">
          <label htmlFor="enemy-name" className="block text-sm font-medium text-gray-700">
            {t('battle.enemy_name')}
          </label>
          <input
            id="enemy-name"
            type="text"
            maxLength={50}
            value={enemyName}
            onChange={(e) => setEnemyName(e.target.value)}
            placeholder={t('battle.enemy_name_placeholder')}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${
              errors.enemyName ? 'border-red-500' : 'border-gray-300'
            }`}
            aria-invalid={!!errors.enemyName}
            aria-describedby={errors.enemyName ? 'enemy-name-error' : undefined}
          />
          <div className="flex justify-between items-center">
            {errors.enemyName && (
              <p id="enemy-name-error" className="text-sm text-red-500">
                {errors.enemyName}
              </p>
            )}
            <p
              className={`text-xs ${
                enemyName.length > 45 ? 'text-orange-500' : 'text-gray-500'
              } ml-auto`}
            >
              {enemyName.length}/50
            </p>
          </div>
        </div>

        {/* Enemy Element */}
        <div className="space-y-2">
          <label htmlFor="enemy-element" className="block text-sm font-medium text-gray-700">
            {t('battle.enemy_element')}
          </label>
          <select
            id="enemy-element"
            value={enemyElement}
            onChange={(e) => setEnemyElement(e.target.value as MystlingElement | '')}
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary"
          >
            <option value="">—</option>
            {(Object.keys(ELEMENT_EMOJIS) as MystlingElement[]).map((el) => (
              <option key={el} value={el}>
                {ELEMENT_EMOJIS[el]} {t(`mystlings.elements.${el}`)}
              </option>
            ))}
          </select>
        </div>

        {/* Enemy Max Health */}
        <div className="space-y-2">
          <label
            htmlFor="enemy-health"
            className="block text-sm font-medium text-gray-700"
          >
            {t('battle.enemy_max_health')} <span className="text-red-500">*</span>
          </label>
          <input
            id="enemy-health"
            type="number"
            min={1}
            max={99}
            value={enemyMaxHealth}
            onChange={(e) => {
              const value = parseInt(e.target.value);
              setEnemyMaxHealth(isNaN(value) ? 1 : value);
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${
              errors.enemyMaxHealth ? 'border-red-500' : 'border-gray-300'
            }`}
            aria-invalid={!!errors.enemyMaxHealth}
            aria-describedby={errors.enemyMaxHealth ? 'enemy-health-error' : undefined}
          />
          {errors.enemyMaxHealth && (
            <p id="enemy-health-error" className="text-sm text-red-500">
              {errors.enemyMaxHealth}
            </p>
          )}
        </div>

        {/* Special Ability Slot */}
        <div className="space-y-2">
          <label
            htmlFor="special-ability"
            className="block text-sm font-medium text-gray-700"
          >
            {t('battle.special_ability_slot')} <span className="text-red-500">*</span>
          </label>
          <input
            id="special-ability"
            type="number"
            min={1}
            max={5}
            value={specialAbilitySlot}
            onChange={(e) => {
              const value = parseInt(e.target.value);
              setSpecialAbilitySlot(isNaN(value) ? 1 : value);
            }}
            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary ${
              errors.specialAbilitySlot ? 'border-red-500' : 'border-gray-300'
            }`}
            aria-invalid={!!errors.specialAbilitySlot}
            aria-describedby={errors.specialAbilitySlot ? 'special-ability-error' : undefined}
          />
          {errors.specialAbilitySlot && (
            <p id="special-ability-error" className="text-sm text-red-500">
              {errors.specialAbilitySlot}
            </p>
          )}
          <p className="text-sm text-gray-500">{t('battle.special_ability_help')}</p>
        </div>

        {/* Deck Configuration */}
        <div className="border-t pt-4 space-y-3">
          <h3 className="font-medium text-gray-700">
            {t('battle.configure_enemy_deck')}
          </h3>
          <EnemyDeckConfigComponent
            cards={cards}
            onChange={setCards}
          />
        </div>

        {/* Start Button */}
        <button
          onClick={handleStartBattle}
          className="w-full px-6 py-3 bg-primary text-white rounded-lg font-medium hover:bg-primary-dark transition-colors min-h-[44px]"
        >
          {t('battle.start_battle')}
        </button>
      </div>
    </div>
  );
}
