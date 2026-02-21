import { useState, useEffect, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import { v4 as uuidv4 } from 'uuid';
import type { Mystling, BattleSetup as BattleSetupType, EnemyCardConfig, MystlingElement } from '@/types';
import { ELEMENT_EMOJIS } from '@/utils/elements';
import EnemyDeckConfigComponent from './EnemyDeckConfig';
import EmptyState from '@/components/common/EmptyState';
import FormField from '@/components/common/FormField';
import { ChevronDownIcon } from '@/components/common/icons';
import { selectInput } from '@/utils/classes';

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
      <EmptyState
        icon="⚔️"
        title={t('battle.no_active_mystlings_message')}
        hint={t('battle.no_active_mystlings_hint')}
      />
    );
  }

  // Collapsed summary view
  if (isCollapsed && currentSetup) {
    return (
      <div className="bg-white dark:bg-dark-surface rounded-lg shadow-md dark:shadow-dark-bg/50 dark:border dark:border-white/10 p-4 mb-4 transition-colors">
        <div className="flex justify-between items-center">
          <div>
            <h3 className="font-medium text-gray-700 dark:text-gray-200">
              {t('battle.battle_configuration')}
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400">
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
      <h2 className="text-2xl font-bold mb-6 text-gray-900 dark:text-gray-100">{t('battle.battle_setup')}</h2>

      <div className="bg-white dark:bg-dark-surface rounded-lg shadow-md dark:shadow-dark-bg/50 dark:border dark:border-white/10 p-6 space-y-6 transition-colors">
        {/* Mystling Selector */}
        <FormField id="mystling-select" label={t('battle.select_mystling')} required>
          <div className="relative">
            <select
              id="mystling-select"
              value={selectedMystlingId}
              onChange={(e) => setSelectedMystlingId(e.target.value)}
              className={selectInput}
            >
              {activeMystlings.map((mystling) => (
                <option key={mystling.id} value={mystling.id}>
                  {mystling.name} ({t(`mystlings.elements.${mystling.element}`)}) -{' '}
                  {mystling.currentHealth}/{mystling.maxHealth}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400" />
          </div>
        </FormField>

        {/* Player Max Health */}
        <FormField
          id="player-health"
          label={t('battle.player_max_health')}
          required
          type="number"
          value={playerMaxHealth}
          onChange={(value) => {
            const parsed = parseInt(value);
            setPlayerMaxHealth(isNaN(parsed) ? 1 : parsed);
          }}
          min={1}
          max={99}
          error={errors.playerMaxHealth}
        />

        {/* Enemy Name */}
        <FormField
          id="enemy-name"
          label={t('battle.enemy_name')}
          type="text"
          value={enemyName}
          onChange={setEnemyName}
          placeholder={t('battle.enemy_name_placeholder')}
          maxLength={50}
          error={errors.enemyName}
          showCharCount
        />

        {/* Enemy Element */}
        <FormField id="enemy-element" label={t('battle.enemy_element')}>
          <div className="relative">
            <select
              id="enemy-element"
              value={enemyElement}
              onChange={(e) => setEnemyElement(e.target.value as MystlingElement | '')}
              className={selectInput}
            >
              <option value="">—</option>
              {(Object.keys(ELEMENT_EMOJIS) as MystlingElement[]).map((el) => (
                <option key={el} value={el}>
                  {ELEMENT_EMOJIS[el]} {t(`mystlings.elements.${el}`)}
                </option>
              ))}
            </select>
            <ChevronDownIcon className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 text-gray-500 dark:text-gray-400" />
          </div>
        </FormField>

        {/* Enemy Max Health */}
        <FormField
          id="enemy-health"
          label={t('battle.enemy_max_health')}
          required
          type="number"
          value={enemyMaxHealth}
          onChange={(value) => {
            const parsed = parseInt(value);
            setEnemyMaxHealth(isNaN(parsed) ? 1 : parsed);
          }}
          min={1}
          max={99}
          error={errors.enemyMaxHealth}
        />

        {/* Special Ability Slot */}
        <FormField
          id="special-ability"
          label={t('battle.special_ability_slot')}
          required
          type="number"
          value={specialAbilitySlot}
          onChange={(value) => {
            const parsed = parseInt(value);
            setSpecialAbilitySlot(isNaN(parsed) ? 1 : parsed);
          }}
          min={1}
          max={5}
          error={errors.specialAbilitySlot}
          helpText={t('battle.special_ability_help')}
        />

        {/* Deck Configuration */}
        <div className="border-t dark:border-white/10 pt-4 space-y-3">
          <h3 className="font-medium text-gray-700 dark:text-gray-200">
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
