# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Dragon Eclipse Companion is a web-based companion app for the Dragon Eclipse board game that **enhances gameplay through digital tracking without replacing any physical components**. It's a React + TypeScript offline-first application with persistent state management.

**Key Objectives:**
- Reduce setup time between scenarios by 50%
- Eliminate tracking errors through automated validation
- Provide clear visual feedback of game state
- Maintain complete game history for reference
- Support offline-first gameplay experience

**Tech Stack:**
- React 18 + TypeScript
- Vite 5 (dev server + build)
- TailwindCSS 3 (styling)
- Zustand 4 (state management)
- react-i18next 13 (internationalization)
- Vitest + React Testing Library (testing)

**Implementation Status:**
The project follows 26 user stories organized in 4 phases. Currently completed: Foundation phase (US-001 to US-008), covering project setup, storage, i18n, game state management, and exploration tree structure.

## Development Commands

**Starting development:**
```bash
npm run dev          # Start dev server at http://localhost:3000
```

**Testing:**
```bash
npm test             # Run all tests once
npm run test:watch   # Run tests in watch mode
npm run test:coverage # Generate coverage report

# Run specific test file:
npm test -- src/components/common/__tests__/Toast.test.tsx

# Run tests matching a pattern:
npm test -- --run -t "should rotate arrow"
```

**Code quality:**
```bash
npm run lint         # Check for linting errors
npm run lint:fix     # Auto-fix linting errors
npm run typecheck    # Run TypeScript type checking
```

**Building:**
```bash
npm run build        # Production build
npm run preview      # Preview production build
```

## Architecture

### State Management (Zustand)

The application uses a single Zustand store (`src/stores/gameStore.ts`) with automatic persistence to localStorage via the `persist` middleware.

**State structure** is divided into 6 domain slices:
- `exploration` - Tree structure of script nodes (game exploration)
- `mystlings` - Character roster and active party
- `battle` - Combat state and setup
- `resources` - Silver, essence, tokens, statuses
- `history` - Combat history log
- `inventory` - Items and equipment

**Key pattern:** The store is split into state + actions. Actions are methods that modify state via `set()` and read via `get()`.

**Example:**
```typescript
const addScriptNode = useGameStore((state) => state.addScriptNode);
const tree = useGameStore((state) => state.exploration.tree);
```

### Exploration Tree Structure

The exploration tree (`ExplorationState`) represents the game's branching script navigation:
- Each `ScriptNode` has a unique UUID `id` and a game script ID (e.g., "A15", "B32")
- Nodes form a tree via `parentId` and `children` array
- The tree is stored flat in an array, relationships via IDs
- Maximum 100 characters for notes per node
- Latest/leaf nodes are highlighted with border + background color
- Auto-scroll to latest node on load
- Layout: horizontal (desktop), vertical (mobile)

**Finding leaf nodes:**
```typescript
const leafNodes = nodes.filter(n => n.children.length === 0);
const latestNode = leafNodes.sort((a, b) => b.timestamp - a.timestamp)[0];
```

### Enemy Deck Algorithm (Battle System)

The battle system uses a sophisticated card deck algorithm with special ability triggers:

**Initialization (`startBattle`):**
1. Take `EnemyDeckConfig` (e.g., 2x Square, 2x Circle, 1x Triangle)
2. Create flat array: `[Square, Square, Circle, Circle, Triangle]`
3. Shuffle using Fisher-Yates algorithm
4. Assign 0-based position index to each card
5. Set `activeCardIndex = 0`, card[0].status = 'active', others = 'pending'

**Drawing Cards (`drawNextCard`):**
1. Set current card status = 'resolved'
2. Add index to `discardedIndices[]`
3. Increment `activeCardIndex`
4. Set next card status = 'active'
5. **Special ability check:** If `activeCardIndex === specialAbilitySlot - 1`, trigger alert

**Discard & Reset (`discardAndReset`):**
1. Set all cards status = 'resolved'
2. Wait 500ms for visual feedback
3. Reset `activeCardIndex = 0`
4. Set all cards status = 'pending' except card[0] = 'active'
5. Clear `discardedIndices = []`

**Fisher-Yates Shuffle:**
```typescript
function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}
```

### Storage Layer

Custom storage adapter pattern in `src/services/storage/`:
- `StorageAdapter` interface defines the contract
- `LocalStorageAdapter` implements localStorage persistence
- Singleton instance exported as `storageAdapter`
- Key: `dragon-eclipse-companion`

### Internationalization (i18n)

Configured in `src/services/i18n.ts`:
- Supports English (`en`) and Spanish (`es`)
- Translation files: `public/locales/{lang}/translation.json`
- Browser language detection with localStorage persistence
- Storage key: `dragon-eclipse:language`

**Usage in components:**
```typescript
const { t } = useTranslation();
return <h1>{t('exploration.add_script')}</h1>;
```

### Component Organization

Components are organized by domain:
```
src/components/
├── common/          # Reusable UI components (Toast, ConfirmDialog, LanguageSelector)
├── layout/          # App shell (Header, TabNavigation, Layout)
├── tabs/            # Top-level tab containers
├── exploration/     # Exploration tree components
├── mystlings/       # Character management
├── battle/          # Combat interface
├── resources/       # Resource tracking
├── history/         # Combat history
└── inventory/       # Items and equipment
```

**Path aliases:** Use `@/` to import from `src/`:
```typescript
import { useGameStore } from '@/stores';
import type { GameState } from '@/types';
```

### Styling

- TailwindCSS for utility classes
- CSS variables defined in `src/index.css` (`:root`)
- Custom animations defined as `@keyframes` in `index.css`
- Primary color: `bg-primary` (blue)
- Minimum touch target: `min-h-[44px] min-w-[44px]` for accessibility

**Custom animations:**
- `toast-in` / `toast-out` - Toast notifications
- `tooltip-in` / `tooltip-out` - Tooltips

### Testing Patterns

**Test file location:** Co-located with components in `__tests__/` subdirectories.

**Important patterns:**

1. **Always wrap components in I18nextProvider:**
```typescript
import { I18nextProvider } from 'react-i18next';
import i18n from '@/services/i18n';

const renderWithI18n = (component: React.ReactElement) => {
  return render(<I18nextProvider i18n={i18n}>{component}</I18nextProvider>);
};
```

2. **SVG className access:**
```typescript
// ❌ Wrong - SVG className is SVGAnimatedString
expect(svg?.className).toContain('rotate-180');

// ✅ Correct - Use classList
expect(svg?.classList.contains('rotate-180')).toBe(true);
```

3. **Input validation with trim:**
When validating user input, always use `.trim()` on the value before regex checks:
```typescript
if (!/^[A-Z]\d+$/.test(scriptId.trim())) {
  // validation error
}
```

4. **Date formatting edge cases:**
The `formatDate` utility handles invalid dates by returning 'Invalid Date' string instead of throwing.

### Validation Rules

All input fields have specific validation constraints:

| Field | Min | Max | Pattern | Required | Type |
|-------|-----|-----|---------|----------|------|
| Mystling Name | 1 char | 50 chars | Text | Yes | string |
| Mystling Health | 1 | 99 | Number | Yes | number |
| Elemental Crystals | 0 | 10 | Number | Yes | number |
| Silver (Persistent) | 0 | 10 | Number | Yes | number |
| Essence | 0 | 6 | Number | Yes | number |
| Script ID | - | - | `/^[A-Z]\d+$/` | Yes | string |
| Script Notes | 1 char | 100 chars | Text | No | string |
| Enemy Name | 0 | 50 chars | Text | No | string |
| Battle Health | 1 | 99 | Number | Yes | number |
| Special Ability Slot | 1 | 5 | Number | Yes | number |
| Card Quantity | 1 | 20 | Number | Yes | number |
| Item Name | 1 char | 50 chars | Text | Yes | string |
| Item Description | 0 | 200 chars | Text | No | string |
| Status Name | 1 char | 50 chars | Text | Yes | string |
| Status Max Parts | 1 | 999 | Number | No (default 1) | number |
| Notes (General) | 0 | 5000 chars | Text | No | string |
| Combat Notes | 0 | 500 chars | Text | No | string |

### Form Patterns

**Script ID validation:**
- Must match pattern: Letter (A-Z) followed by digits (e.g., "A15", "B32")
- Auto-convert to uppercase on input
- Regex: `/^[A-Z]\d+$/`
- Always use `.trim()` before validation

**Counter components:**
- Use for numeric resources (health, crystals, silver, essence)
- Support step (+1/-1) and large steps (±5)
- Show progress bar for health (with color thresholds)
- Min/max bounds enforced
- Minimum touch target: 44px × 44px

**Character limits:**
- Display character counter for text inputs
- Disable input when limit reached
- Visual feedback approaching limit

### Type Safety

- All types defined in `src/types/`
- Domain-specific type files (e.g., `exploration.ts`, `mystlings.ts`)
- Main `GameState` interface in `types/game.ts` composes all domain states
- Use `import type` for type-only imports

## Common Patterns

**Creating new tab sections:**
1. Add type to `TabId` in `types/navigation.ts`
2. Create tab component in `components/tabs/`
3. Add to `TabContent.tsx` switch statement
4. Add translation keys to both locale files (en + es)

**Adding new game actions:**
1. Define action in `GameActions` interface in `gameStore.ts`
2. Implement action in store create function
3. Update `lastModified` timestamp when mutating state
4. Add corresponding tests in `stores/__tests__/`

**Date/Number formatting:**
Use utilities from `src/utils/formatters.ts` that respect current locale:
- `formatDate()` / `formatDateShort()` / `formatDateTime()`
- `formatNumber()` / `formatCurrency()` / `formatPercent()`
- `formatRelativeTime()`

## Visual Design Patterns

**Color thresholds (health bars):**
- High (green): > 66% of max
- Medium (yellow): 34-66% of max
- Low (red): < 34% of max

**Card status indicators:**
- **Pending**: Gray background, gray symbol
- **Active**: Blue background, white symbol, pulsing border
- **Resolved**: Dark gray, crossed-out symbol

**Special ability alert:**
- Large yellow/orange alert above deck
- "⚠️ SPECIAL ABILITY TRIGGERS!" text
- Pulsing animation
- Button changes to "Trigger Special Ability"

**Empty states:**
- Friendly message with action prompt
- Example: "No exploration yet. Add your first script!"

## Reference Documentation

**External docs:**
- User Stories: `/Users/alejandro/projects/ralph/user-stories/`
- PRD Sections: `/Users/alejandro/projects/ralph/prd-sections/`
- Implementation order in `prd-sections/14-implementation-order-dependencies.md`

**Implementation checklist for each feature:**
- All acceptance criteria met
- Unit tests written and passing
- Integration with store works
- i18n keys in both languages
- Responsive design (mobile/tablet/desktop)
- Accessible (keyboard navigation, ARIA labels)
- No console errors/warnings
- Follows ESLint rules
- TypeScript types correct
