# Pickatier Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a client-only tier list app: pick 1 of 5 topics, pick a subtopic, drag text items from a bottom pool into S/A/B/C/D/E/F rows, add/edit/delete your own items and subtopics, print the finished board.

**Architecture:** React + Vite SPA with in-app state-based routing across 3 screens (Home → TopicScreen → TierBoard). Static seed data (5 topics/subtopics/items) is merged at runtime with a user-customization layer persisted to `localStorage`, keyed per topic. Drag-and-drop uses dnd-kit. Printing uses a `@media print` stylesheet plus `window.print()`.

**Tech Stack:** React 18, TypeScript, Vite, @dnd-kit/core, Vitest + React Testing Library.

**Spec:** `docs/superpowers/specs/2026-08-16-tier-list-app-design.md`

## Global Constraints

- Client-only: no backend, no network calls, no accounts.
- Items are text-only (no image upload/rendering).
- The 5 top-level topics are fixed; there is no UI to create a new topic.
- User customization (subtopics, items, edits, hidden items, tier placements) is layered on top of static seed data at runtime — never mutate the seed data module.
- Persistence is `localStorage`, keyed per `topicId`, with a schema `version` field so future seed-data shape changes don't collide with old saved state.
- Printing uses the browser's native print dialog (`window.print()` + `@media print`) — no export/image library.
- Every behavioral unit (storage, merge logic, hooks, interactive components) gets a Vitest + React Testing Library test written before its implementation.

---

### Task 1: Project scaffold

**Files:**
- Create: `package.json`
- Create: `tsconfig.json`
- Create: `vite.config.ts`
- Create: `test/setup.ts`
- Create: `index.html`
- Create: `src/main.tsx`
- Create: `src/App.tsx`
- Test: `src/App.test.tsx`

**Interfaces:**
- Produces: a default-exported `App` React component rendered into `#root`, used by no other task yet (Task 11 replaces its body and test).

- [ ] **Step 1: Create `package.json`**

```json
{
  "name": "pickatier",
  "private": true,
  "version": "0.1.0",
  "type": "module",
  "scripts": {
    "dev": "vite",
    "build": "vite build",
    "preview": "vite preview",
    "test": "vitest run",
    "test:watch": "vitest"
  },
  "dependencies": {
    "@dnd-kit/core": "^6.1.0",
    "react": "^18.3.1",
    "react-dom": "^18.3.1"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^6.4.8",
    "@testing-library/react": "^16.0.0",
    "@types/react": "^18.3.3",
    "@types/react-dom": "^18.3.0",
    "@vitejs/plugin-react": "^4.3.1",
    "jsdom": "^24.1.1",
    "typescript": "^5.5.4",
    "vite": "^5.4.0",
    "vitest": "^2.0.5"
  }
}
```

- [ ] **Step 2: Install dependencies**

Run: `npm install`
Expected: completes without errors; `node_modules/` and `package-lock.json` are created.

- [ ] **Step 3: Create `tsconfig.json`**

```json
{
  "compilerOptions": {
    "target": "ES2020",
    "useDefineForClassFields": true,
    "lib": ["ES2020", "DOM", "DOM.Iterable"],
    "module": "ESNext",
    "skipLibCheck": true,
    "moduleResolution": "bundler",
    "allowImportingTsExtensions": true,
    "resolveJsonModule": true,
    "isolatedModules": true,
    "noEmit": true,
    "jsx": "react-jsx",
    "strict": true
  },
  "include": ["src", "test"]
}
```

- [ ] **Step 4: Create `vite.config.ts`**

```ts
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    setupFiles: './test/setup.ts',
  },
});
```

- [ ] **Step 5: Create `test/setup.ts`**

```ts
import '@testing-library/jest-dom/vitest';
```

- [ ] **Step 6: Create `index.html`**

```html
<!doctype html>
<html lang="en">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>Pickatier</title>
  </head>
  <body>
    <div id="root"></div>
    <script type="module" src="/src/main.tsx"></script>
  </body>
</html>
```

- [ ] **Step 7: Write the failing test for `App`**

```tsx
// src/App.test.tsx
import { render, screen } from '@testing-library/react';
import { describe, expect, test } from 'vitest';
import App from './App';

describe('App', () => {
  test('renders the app heading', () => {
    render(<App />);
    expect(screen.getByRole('heading', { name: /pickatier/i })).toBeInTheDocument();
  });
});
```

- [ ] **Step 8: Run the test to verify it fails**

Run: `npm test -- src/App.test.tsx`
Expected: FAIL — `src/App.tsx` does not exist yet.

- [ ] **Step 9: Create `src/App.tsx`**

```tsx
export default function App() {
  return <h1>Pickatier</h1>;
}
```

- [ ] **Step 10: Create `src/main.tsx`**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

- [ ] **Step 11: Run the test to verify it passes**

Run: `npm test -- src/App.test.tsx`
Expected: PASS

- [ ] **Step 12: Commit**

```bash
git add package.json tsconfig.json vite.config.ts test/setup.ts index.html src/main.tsx src/App.tsx src/App.test.tsx
git commit -m "chore: scaffold Vite + React + TypeScript project"
```

---

### Task 2: Domain types and seed data

**Files:**
- Create: `src/data/types.ts`
- Create: `src/data/seedData.ts`
- Test: `src/data/seedData.test.ts`

**Interfaces:**
- Produces: `TierId`, `TIER_IDS`, `PlacementValue`, `Item`, `Subtopic`, `Topic`, `TopicUserState` types (consumed by every later task); `TOPICS: Topic[]` and `getTopic(topicId: string): Topic | undefined` (consumed by Tasks 5, 6, 7).

- [ ] **Step 1: Create `src/data/types.ts`**

```ts
export type TierId = 'S' | 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
export const TIER_IDS: TierId[] = ['S', 'A', 'B', 'C', 'D', 'E', 'F'];

export type PlacementValue = TierId | 'pool';

export interface Item {
  id: string;
  text: string;
}

export interface Subtopic {
  id: string;
  name: string;
}

export interface Topic {
  id: string;
  name: string;
  subtopics: Subtopic[];
  items: Record<string, Item[]>;
}

export interface TopicUserState {
  version: number;
  customSubtopics: Subtopic[];
  customItems: Record<string, Item[]>;
  editedItemText: Record<string, string>;
  hiddenItemIds: string[];
  placements: Record<string, Record<string, PlacementValue>>;
}
```

- [ ] **Step 2: Write the failing test for seed data shape**

```ts
// src/data/seedData.test.ts
import { describe, expect, test } from 'vitest';
import { TOPICS, getTopic } from './seedData';

describe('seed data', () => {
  test('has exactly 5 topics with the expected ids', () => {
    expect(TOPICS.map((t) => t.id).sort()).toEqual(
      ['food', 'movies', 'music', 'sports', 'video-games'].sort()
    );
  });

  test('every topic has at least one subtopic with at least one item', () => {
    for (const topic of TOPICS) {
      expect(topic.subtopics.length).toBeGreaterThan(0);
      for (const subtopic of topic.subtopics) {
        expect(topic.items[subtopic.id]?.length ?? 0).toBeGreaterThan(0);
      }
    }
  });

  test('getTopic finds a topic by id', () => {
    expect(getTopic('movies')?.name).toBe('Movies');
  });

  test('getTopic returns undefined for an unknown id', () => {
    expect(getTopic('not-a-topic')).toBeUndefined();
  });
});
```

- [ ] **Step 3: Run the test to verify it fails**

Run: `npm test -- src/data/seedData.test.ts`
Expected: FAIL — `src/data/seedData.ts` does not exist yet.

- [ ] **Step 4: Create `src/data/seedData.ts`**

```ts
import type { Topic } from './types';

export const TOPICS: Topic[] = [
  {
    id: 'movies',
    name: 'Movies',
    subtopics: [
      { id: 'movies-scifi', name: 'Sci-Fi' },
      { id: 'movies-comedy', name: 'Comedy' },
    ],
    items: {
      'movies-scifi': [
        { id: 'movies-scifi-1', text: 'Blade Runner' },
        { id: 'movies-scifi-2', text: 'The Matrix' },
        { id: 'movies-scifi-3', text: 'Interstellar' },
        { id: 'movies-scifi-4', text: 'Alien' },
        { id: 'movies-scifi-5', text: 'Arrival' },
      ],
      'movies-comedy': [
        { id: 'movies-comedy-1', text: 'Superbad' },
        { id: 'movies-comedy-2', text: 'Bridesmaids' },
        { id: 'movies-comedy-3', text: 'Anchorman' },
        { id: 'movies-comedy-4', text: 'Groundhog Day' },
        { id: 'movies-comedy-5', text: 'The Grand Budapest Hotel' },
      ],
    },
  },
  {
    id: 'video-games',
    name: 'Video Games',
    subtopics: [
      { id: 'video-games-rpgs', name: 'RPGs' },
      { id: 'video-games-shooters', name: 'Shooters' },
    ],
    items: {
      'video-games-rpgs': [
        { id: 'video-games-rpgs-1', text: 'The Witcher 3' },
        { id: 'video-games-rpgs-2', text: 'Elden Ring' },
        { id: 'video-games-rpgs-3', text: 'Persona 5' },
        { id: 'video-games-rpgs-4', text: "Baldur's Gate 3" },
        { id: 'video-games-rpgs-5', text: 'Chrono Trigger' },
      ],
      'video-games-shooters': [
        { id: 'video-games-shooters-1', text: 'Halo 3' },
        { id: 'video-games-shooters-2', text: 'Half-Life 2' },
        { id: 'video-games-shooters-3', text: 'Doom Eternal' },
        { id: 'video-games-shooters-4', text: 'Overwatch' },
        { id: 'video-games-shooters-5', text: 'Portal 2' },
      ],
    },
  },
  {
    id: 'music',
    name: 'Music',
    subtopics: [
      { id: 'music-rock-bands', name: 'Rock Bands' },
      { id: 'music-pop-artists', name: 'Pop Artists' },
    ],
    items: {
      'music-rock-bands': [
        { id: 'music-rock-bands-1', text: 'Led Zeppelin' },
        { id: 'music-rock-bands-2', text: 'Queen' },
        { id: 'music-rock-bands-3', text: 'Pink Floyd' },
        { id: 'music-rock-bands-4', text: 'Radiohead' },
        { id: 'music-rock-bands-5', text: 'Nirvana' },
      ],
      'music-pop-artists': [
        { id: 'music-pop-artists-1', text: 'Michael Jackson' },
        { id: 'music-pop-artists-2', text: 'Beyoncé' },
        { id: 'music-pop-artists-3', text: 'Taylor Swift' },
        { id: 'music-pop-artists-4', text: 'Prince' },
        { id: 'music-pop-artists-5', text: 'Madonna' },
      ],
    },
  },
  {
    id: 'food',
    name: 'Food',
    subtopics: [
      { id: 'food-fast-food', name: 'Fast Food Chains' },
      { id: 'food-desserts', name: 'Desserts' },
    ],
    items: {
      'food-fast-food': [
        { id: 'food-fast-food-1', text: 'In-N-Out' },
        { id: 'food-fast-food-2', text: 'Chick-fil-A' },
        { id: 'food-fast-food-3', text: 'Five Guys' },
        { id: 'food-fast-food-4', text: 'Shake Shack' },
        { id: 'food-fast-food-5', text: 'Whataburger' },
      ],
      'food-desserts': [
        { id: 'food-desserts-1', text: 'Tiramisu' },
        { id: 'food-desserts-2', text: 'Cheesecake' },
        { id: 'food-desserts-3', text: 'Baklava' },
        { id: 'food-desserts-4', text: 'Crème Brûlée' },
        { id: 'food-desserts-5', text: 'Churros' },
      ],
    },
  },
  {
    id: 'sports',
    name: 'Sports',
    subtopics: [
      { id: 'sports-team', name: 'Team Sports' },
      { id: 'sports-olympic', name: 'Olympic Sports' },
    ],
    items: {
      'sports-team': [
        { id: 'sports-team-1', text: 'Basketball' },
        { id: 'sports-team-2', text: 'Soccer' },
        { id: 'sports-team-3', text: 'Football' },
        { id: 'sports-team-4', text: 'Hockey' },
        { id: 'sports-team-5', text: 'Volleyball' },
      ],
      'sports-olympic': [
        { id: 'sports-olympic-1', text: 'Gymnastics' },
        { id: 'sports-olympic-2', text: 'Swimming' },
        { id: 'sports-olympic-3', text: 'Track & Field' },
        { id: 'sports-olympic-4', text: 'Diving' },
        { id: 'sports-olympic-5', text: 'Fencing' },
      ],
    },
  },
];

export function getTopic(topicId: string): Topic | undefined {
  return TOPICS.find((t) => t.id === topicId);
}
```

- [ ] **Step 5: Run the test to verify it passes**

Run: `npm test -- src/data/seedData.test.ts`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/data/types.ts src/data/seedData.ts src/data/seedData.test.ts
git commit -m "feat: add domain types and seed data for 5 topics"
```

---

### Task 3: localStorage persistence module

**Files:**
- Create: `src/storage/storage.ts`
- Test: `src/storage/storage.test.ts`

**Interfaces:**
- Consumes: `TopicUserState` from `src/data/types.ts` (Task 2).
- Produces: `emptyTopicUserState(): TopicUserState`, `loadTopicState(topicId: string): TopicUserState`, `saveTopicState(topicId: string, state: TopicUserState): void` (consumed by Task 5).

- [ ] **Step 1: Write the failing tests**

```ts
// src/storage/storage.test.ts
import { beforeEach, describe, expect, test } from 'vitest';
import { emptyTopicUserState, loadTopicState, saveTopicState } from './storage';

describe('storage', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('loadTopicState returns an empty state when nothing is saved', () => {
    expect(loadTopicState('movies')).toEqual(emptyTopicUserState());
  });

  test('round-trips a saved state', () => {
    const state = { ...emptyTopicUserState(), hiddenItemIds: ['item-1'] };
    saveTopicState('movies', state);
    expect(loadTopicState('movies')).toEqual(state);
  });

  test('discards a state with a mismatched version', () => {
    localStorage.setItem(
      'pickatier:v1:movies',
      JSON.stringify({ ...emptyTopicUserState(), version: 99 })
    );
    expect(loadTopicState('movies')).toEqual(emptyTopicUserState());
  });

  test('discards corrupt JSON', () => {
    localStorage.setItem('pickatier:v1:movies', '{not json');
    expect(loadTopicState('movies')).toEqual(emptyTopicUserState());
  });

  test('keys state separately per topic', () => {
    saveTopicState('movies', { ...emptyTopicUserState(), hiddenItemIds: ['a'] });
    saveTopicState('food', { ...emptyTopicUserState(), hiddenItemIds: ['b'] });
    expect(loadTopicState('movies').hiddenItemIds).toEqual(['a']);
    expect(loadTopicState('food').hiddenItemIds).toEqual(['b']);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- src/storage/storage.test.ts`
Expected: FAIL — `src/storage/storage.ts` does not exist yet.

- [ ] **Step 3: Create `src/storage/storage.ts`**

```ts
import type { TopicUserState } from '../data/types';

const STORAGE_VERSION = 1;

function storageKey(topicId: string): string {
  return `pickatier:v${STORAGE_VERSION}:${topicId}`;
}

export function emptyTopicUserState(): TopicUserState {
  return {
    version: STORAGE_VERSION,
    customSubtopics: [],
    customItems: {},
    editedItemText: {},
    hiddenItemIds: [],
    placements: {},
  };
}

export function loadTopicState(topicId: string): TopicUserState {
  const raw = localStorage.getItem(storageKey(topicId));
  if (!raw) return emptyTopicUserState();
  try {
    const parsed = JSON.parse(raw) as TopicUserState;
    if (parsed.version !== STORAGE_VERSION) return emptyTopicUserState();
    return parsed;
  } catch {
    return emptyTopicUserState();
  }
}

export function saveTopicState(topicId: string, state: TopicUserState): void {
  localStorage.setItem(storageKey(topicId), JSON.stringify(state));
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- src/storage/storage.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/storage/storage.ts src/storage/storage.test.ts
git commit -m "feat: add localStorage persistence for per-topic user state"
```

---

### Task 4: Merge logic

**Files:**
- Create: `src/data/merge.ts`
- Test: `src/data/merge.test.ts`

**Interfaces:**
- Consumes: `Item`, `Subtopic`, `Topic`, `TopicUserState`, `PlacementValue` from `src/data/types.ts` (Task 2).
- Produces: `getEffectiveSubtopics(topic, userState): Subtopic[]`, `getEffectiveItems(topic, subtopicId, userState): Item[]`, `getPlacement(userState, subtopicId, itemId): PlacementValue` (consumed by Task 5).

- [ ] **Step 1: Write the failing tests**

```ts
// src/data/merge.test.ts
import { describe, expect, test } from 'vitest';
import { getEffectiveItems, getEffectiveSubtopics, getPlacement } from './merge';
import type { Topic, TopicUserState } from './types';

const topic: Topic = {
  id: 'test-topic',
  name: 'Test Topic',
  subtopics: [{ id: 'sub-1', name: 'Sub One' }],
  items: {
    'sub-1': [
      { id: 'item-1', text: 'First' },
      { id: 'item-2', text: 'Second' },
    ],
  },
};

function emptyUserState(): TopicUserState {
  return {
    version: 1,
    customSubtopics: [],
    customItems: {},
    editedItemText: {},
    hiddenItemIds: [],
    placements: {},
  };
}

describe('getEffectiveSubtopics', () => {
  test('includes preset and custom subtopics', () => {
    const userState = {
      ...emptyUserState(),
      customSubtopics: [{ id: 'sub-2', name: 'Sub Two' }],
    };
    expect(getEffectiveSubtopics(topic, userState).map((s) => s.id)).toEqual([
      'sub-1',
      'sub-2',
    ]);
  });
});

describe('getEffectiveItems', () => {
  test('returns preset items unmodified by default', () => {
    expect(getEffectiveItems(topic, 'sub-1', emptyUserState())).toEqual([
      { id: 'item-1', text: 'First' },
      { id: 'item-2', text: 'Second' },
    ]);
  });

  test('applies edited text to a preset item', () => {
    const userState = { ...emptyUserState(), editedItemText: { 'item-1': 'Renamed' } };
    expect(getEffectiveItems(topic, 'sub-1', userState).find((i) => i.id === 'item-1')?.text).toBe(
      'Renamed'
    );
  });

  test('excludes hidden items', () => {
    const userState = { ...emptyUserState(), hiddenItemIds: ['item-1'] };
    expect(getEffectiveItems(topic, 'sub-1', userState).map((i) => i.id)).toEqual(['item-2']);
  });

  test('includes custom items appended after preset items', () => {
    const userState = {
      ...emptyUserState(),
      customItems: { 'sub-1': [{ id: 'item-3', text: 'Third' }] },
    };
    expect(getEffectiveItems(topic, 'sub-1', userState).map((i) => i.id)).toEqual([
      'item-1',
      'item-2',
      'item-3',
    ]);
  });
});

describe('getPlacement', () => {
  test('defaults to pool when unset', () => {
    expect(getPlacement(emptyUserState(), 'sub-1', 'item-1')).toBe('pool');
  });

  test('returns the stored placement', () => {
    const userState = {
      ...emptyUserState(),
      placements: { 'sub-1': { 'item-1': 'S' as const } },
    };
    expect(getPlacement(userState, 'sub-1', 'item-1')).toBe('S');
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- src/data/merge.test.ts`
Expected: FAIL — `src/data/merge.ts` does not exist yet.

- [ ] **Step 3: Create `src/data/merge.ts`**

```ts
import type { Item, PlacementValue, Subtopic, Topic, TopicUserState } from './types';

export function getEffectiveSubtopics(topic: Topic, userState: TopicUserState): Subtopic[] {
  return [...topic.subtopics, ...userState.customSubtopics];
}

export function getEffectiveItems(
  topic: Topic,
  subtopicId: string,
  userState: TopicUserState
): Item[] {
  const presetItems = topic.items[subtopicId] ?? [];
  const customItems = userState.customItems[subtopicId] ?? [];
  const combined = [...presetItems, ...customItems];
  return combined
    .filter((item) => !userState.hiddenItemIds.includes(item.id))
    .map((item) => ({
      ...item,
      text: userState.editedItemText[item.id] ?? item.text,
    }));
}

export function getPlacement(
  userState: TopicUserState,
  subtopicId: string,
  itemId: string
): PlacementValue {
  return userState.placements[subtopicId]?.[itemId] ?? 'pool';
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- src/data/merge.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/data/merge.ts src/data/merge.test.ts
git commit -m "feat: add seed/user-state merge logic"
```

---

### Task 5: `useTopicState` hook

**Files:**
- Create: `src/utils/generateId.ts`
- Test: `src/utils/generateId.test.ts`
- Create: `src/hooks/useTopicState.ts`
- Test: `src/hooks/useTopicState.test.ts`

**Interfaces:**
- Consumes: `getTopic` (Task 2), `getEffectiveSubtopics` / `getEffectiveItems` / `getPlacement` (Task 4), `loadTopicState` / `saveTopicState` (Task 3).
- Produces: `useTopicState(topicId: string)` returning `{ subtopics, addSubtopic(name), getItems(subtopicId), addItem(subtopicId, text), editItem(subtopicId, itemId, text), deleteItem(subtopicId, itemId), getPlacement(subtopicId, itemId), setPlacement(subtopicId, itemId, placement) }` — consumed by Tasks 7 and 10.

- [ ] **Step 1: Write the failing test for `generateId`**

```ts
// src/utils/generateId.test.ts
import { describe, expect, test } from 'vitest';
import { generateId } from './generateId';

describe('generateId', () => {
  test('produces unique ids across repeated calls', () => {
    const ids = new Set(Array.from({ length: 50 }, () => generateId()));
    expect(ids.size).toBe(50);
  });
});
```

- [ ] **Step 2: Run it to verify it fails**

Run: `npm test -- src/utils/generateId.test.ts`
Expected: FAIL — `src/utils/generateId.ts` does not exist yet.

- [ ] **Step 3: Create `src/utils/generateId.ts`**

```ts
let counter = 0;

export function generateId(): string {
  counter += 1;
  return `id-${Date.now().toString(36)}-${counter}-${Math.random().toString(36).slice(2, 8)}`;
}
```

- [ ] **Step 4: Run it to verify it passes**

Run: `npm test -- src/utils/generateId.test.ts`
Expected: PASS

- [ ] **Step 5: Write the failing tests for `useTopicState`**

```ts
// src/hooks/useTopicState.test.ts
import { act, renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import { useTopicState } from './useTopicState';

describe('useTopicState', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('lists preset subtopics for a topic', () => {
    const { result } = renderHook(() => useTopicState('movies'));
    expect(result.current.subtopics.map((s) => s.id)).toContain('movies-scifi');
  });

  test('adding a subtopic makes it appear in subtopics', () => {
    const { result } = renderHook(() => useTopicState('movies'));
    act(() => result.current.addSubtopic('Musicals'));
    expect(result.current.subtopics.map((s) => s.name)).toContain('Musicals');
  });

  test('new items default to the pool', () => {
    const { result } = renderHook(() => useTopicState('movies'));
    expect(result.current.getPlacement('movies-scifi', 'movies-scifi-1')).toBe('pool');
  });

  test('setPlacement moves an item to a tier and persists it', () => {
    const { result, unmount } = renderHook(() => useTopicState('movies'));
    act(() => result.current.setPlacement('movies-scifi', 'movies-scifi-1', 'S'));
    expect(result.current.getPlacement('movies-scifi', 'movies-scifi-1')).toBe('S');

    unmount();
    const { result: reloaded } = renderHook(() => useTopicState('movies'));
    expect(reloaded.current.getPlacement('movies-scifi', 'movies-scifi-1')).toBe('S');
  });

  test('addItem, editItem, and deleteItem update the item list', () => {
    const { result } = renderHook(() => useTopicState('movies'));
    act(() => result.current.addItem('movies-scifi', 'Dune'));
    expect(result.current.getItems('movies-scifi').map((i) => i.text)).toContain('Dune');

    const added = result.current.getItems('movies-scifi').find((i) => i.text === 'Dune')!;
    act(() => result.current.editItem('movies-scifi', added.id, 'Dune Part Two'));
    expect(result.current.getItems('movies-scifi').map((i) => i.text)).toContain(
      'Dune Part Two'
    );

    act(() => result.current.deleteItem('movies-scifi', added.id));
    expect(result.current.getItems('movies-scifi').map((i) => i.id)).not.toContain(added.id);
  });
});
```

- [ ] **Step 6: Run the tests to verify they fail**

Run: `npm test -- src/hooks/useTopicState.test.ts`
Expected: FAIL — `src/hooks/useTopicState.ts` does not exist yet.

- [ ] **Step 7: Create `src/hooks/useTopicState.ts`**

```ts
import { useEffect, useMemo, useState } from 'react';
import { getTopic } from '../data/seedData';
import {
  getEffectiveItems,
  getEffectiveSubtopics,
  getPlacement as getPlacementFromState,
} from '../data/merge';
import { loadTopicState, saveTopicState } from '../storage/storage';
import type { Item, PlacementValue, Subtopic, TopicUserState } from '../data/types';
import { generateId } from '../utils/generateId';

export interface UseTopicStateResult {
  subtopics: Subtopic[];
  addSubtopic: (name: string) => void;
  getItems: (subtopicId: string) => Item[];
  addItem: (subtopicId: string, text: string) => void;
  editItem: (subtopicId: string, itemId: string, text: string) => void;
  deleteItem: (subtopicId: string, itemId: string) => void;
  getPlacement: (subtopicId: string, itemId: string) => PlacementValue;
  setPlacement: (subtopicId: string, itemId: string, placement: PlacementValue) => void;
}

export function useTopicState(topicId: string): UseTopicStateResult {
  const topic = getTopic(topicId);
  if (!topic) throw new Error(`Unknown topic: ${topicId}`);

  const [userState, setUserState] = useState<TopicUserState>(() => loadTopicState(topicId));

  useEffect(() => {
    saveTopicState(topicId, userState);
  }, [topicId, userState]);

  const subtopics = useMemo(() => getEffectiveSubtopics(topic, userState), [topic, userState]);

  function addSubtopic(name: string) {
    const newSubtopic: Subtopic = { id: generateId(), name };
    setUserState((prev) => ({
      ...prev,
      customSubtopics: [...prev.customSubtopics, newSubtopic],
    }));
  }

  function getItems(subtopicId: string): Item[] {
    return getEffectiveItems(topic, subtopicId, userState);
  }

  function addItem(subtopicId: string, text: string) {
    const newItem: Item = { id: generateId(), text };
    setUserState((prev) => ({
      ...prev,
      customItems: {
        ...prev.customItems,
        [subtopicId]: [...(prev.customItems[subtopicId] ?? []), newItem],
      },
    }));
  }

  function editItem(subtopicId: string, itemId: string, text: string) {
    setUserState((prev) => ({
      ...prev,
      editedItemText: { ...prev.editedItemText, [itemId]: text },
    }));
  }

  function deleteItem(subtopicId: string, itemId: string) {
    setUserState((prev) => ({
      ...prev,
      hiddenItemIds: prev.hiddenItemIds.includes(itemId)
        ? prev.hiddenItemIds
        : [...prev.hiddenItemIds, itemId],
    }));
  }

  function getPlacement(subtopicId: string, itemId: string): PlacementValue {
    return getPlacementFromState(userState, subtopicId, itemId);
  }

  function setPlacement(subtopicId: string, itemId: string, placement: PlacementValue) {
    setUserState((prev) => ({
      ...prev,
      placements: {
        ...prev.placements,
        [subtopicId]: {
          ...(prev.placements[subtopicId] ?? {}),
          [itemId]: placement,
        },
      },
    }));
  }

  return {
    subtopics,
    addSubtopic,
    getItems,
    addItem,
    editItem,
    deleteItem,
    getPlacement,
    setPlacement,
  };
}
```

- [ ] **Step 8: Run the tests to verify they pass**

Run: `npm test -- src/hooks/useTopicState.test.ts`
Expected: PASS

- [ ] **Step 9: Commit**

```bash
git add src/utils/generateId.ts src/utils/generateId.test.ts src/hooks/useTopicState.ts src/hooks/useTopicState.test.ts
git commit -m "feat: add useTopicState hook wiring storage and merge logic"
```

---

### Task 6: Home screen

**Files:**
- Create: `src/components/Home/TopicCard.tsx`
- Create: `src/components/Home/Home.tsx`
- Test: `src/components/Home/Home.test.tsx`

**Interfaces:**
- Consumes: `TOPICS` from `src/data/seedData.ts` (Task 2).
- Produces: `Home({ onSelectTopic: (topicId: string) => void })` — consumed by Task 11.

- [ ] **Step 1: Write the failing tests**

```tsx
// src/components/Home/Home.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import Home from './Home';

describe('Home', () => {
  test('renders a card for each of the 5 topics', () => {
    render(<Home onSelectTopic={vi.fn()} />);
    for (const name of ['Movies', 'Video Games', 'Music', 'Food', 'Sports']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    }
  });

  test('selecting a topic calls onSelectTopic with its id', () => {
    const onSelectTopic = vi.fn();
    render(<Home onSelectTopic={onSelectTopic} />);
    fireEvent.click(screen.getByRole('button', { name: 'Movies' }));
    expect(onSelectTopic).toHaveBeenCalledWith('movies');
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- src/components/Home/Home.test.tsx`
Expected: FAIL — `Home.tsx` / `TopicCard.tsx` do not exist yet.

- [ ] **Step 3: Create `src/components/Home/TopicCard.tsx`**

```tsx
import type { Topic } from '../../data/types';

interface TopicCardProps {
  topic: Topic;
  onSelect: (topicId: string) => void;
}

export default function TopicCard({ topic, onSelect }: TopicCardProps) {
  return (
    <button type="button" className="topic-card" onClick={() => onSelect(topic.id)}>
      {topic.name}
    </button>
  );
}
```

- [ ] **Step 4: Create `src/components/Home/Home.tsx`**

```tsx
import { TOPICS } from '../../data/seedData';
import TopicCard from './TopicCard';

interface HomeProps {
  onSelectTopic: (topicId: string) => void;
}

export default function Home({ onSelectTopic }: HomeProps) {
  return (
    <div className="home">
      <h1>Pickatier</h1>
      <div className="home__topics">
        {TOPICS.map((topic) => (
          <TopicCard key={topic.id} topic={topic} onSelect={onSelectTopic} />
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Run the tests to verify they pass**

Run: `npm test -- src/components/Home/Home.test.tsx`
Expected: PASS

- [ ] **Step 6: Commit**

```bash
git add src/components/Home
git commit -m "feat: add Home screen with topic cards"
```

---

### Task 7: Topic screen

**Files:**
- Create: `src/components/Topic/SubtopicTabs.tsx`
- Create: `src/components/Topic/NewSubtopicForm.tsx`
- Create: `src/components/Topic/TopicScreen.tsx`
- Test: `src/components/Topic/TopicScreen.test.tsx`

**Interfaces:**
- Consumes: `getTopic` (Task 2), `useTopicState` (Task 5).
- Produces: `TopicScreen({ topicId: string, onSelectSubtopic: (subtopicId: string) => void })` — consumed by Task 11.

- [ ] **Step 1: Write the failing tests**

```tsx
// src/components/Topic/TopicScreen.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import TopicScreen from './TopicScreen';

describe('TopicScreen', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('renders preset subtopic tabs for the topic', () => {
    render(<TopicScreen topicId="movies" onSelectSubtopic={vi.fn()} />);
    expect(screen.getByRole('tab', { name: 'Sci-Fi' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Comedy' })).toBeInTheDocument();
  });

  test('selecting a tab calls onSelectSubtopic with its id', () => {
    const onSelectSubtopic = vi.fn();
    render(<TopicScreen topicId="movies" onSelectSubtopic={onSelectSubtopic} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Sci-Fi' }));
    expect(onSelectSubtopic).toHaveBeenCalledWith('movies-scifi');
  });

  test('adding a new subtopic shows it as a tab', () => {
    render(<TopicScreen topicId="movies" onSelectSubtopic={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('New subtopic name'), {
      target: { value: 'Musicals' },
    });
    fireEvent.click(screen.getByRole('button', { name: '+ New subtopic' }));
    expect(screen.getByRole('tab', { name: 'Musicals' })).toBeInTheDocument();
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- src/components/Topic/TopicScreen.test.tsx`
Expected: FAIL — none of the Topic components exist yet.

- [ ] **Step 3: Create `src/components/Topic/SubtopicTabs.tsx`**

```tsx
import type { Subtopic } from '../../data/types';

interface SubtopicTabsProps {
  subtopics: Subtopic[];
  onSelect: (subtopicId: string) => void;
}

export default function SubtopicTabs({ subtopics, onSelect }: SubtopicTabsProps) {
  return (
    <div className="subtopic-tabs" role="tablist">
      {subtopics.map((subtopic) => (
        <button
          key={subtopic.id}
          type="button"
          role="tab"
          className="subtopic-tabs__tab"
          onClick={() => onSelect(subtopic.id)}
        >
          {subtopic.name}
        </button>
      ))}
    </div>
  );
}
```

- [ ] **Step 4: Create `src/components/Topic/NewSubtopicForm.tsx`**

```tsx
import { useState, type FormEvent } from 'react';

interface NewSubtopicFormProps {
  onAdd: (name: string) => void;
}

export default function NewSubtopicForm({ onAdd }: NewSubtopicFormProps) {
  const [name, setName] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setName('');
  }

  return (
    <form className="new-subtopic-form" onSubmit={handleSubmit}>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="New subtopic name…"
        aria-label="New subtopic name"
      />
      <button type="submit">+ New subtopic</button>
    </form>
  );
}
```

- [ ] **Step 5: Create `src/components/Topic/TopicScreen.tsx`**

```tsx
import { getTopic } from '../../data/seedData';
import { useTopicState } from '../../hooks/useTopicState';
import SubtopicTabs from './SubtopicTabs';
import NewSubtopicForm from './NewSubtopicForm';

interface TopicScreenProps {
  topicId: string;
  onSelectSubtopic: (subtopicId: string) => void;
}

export default function TopicScreen({ topicId, onSelectSubtopic }: TopicScreenProps) {
  const topic = getTopic(topicId);
  const { subtopics, addSubtopic } = useTopicState(topicId);

  if (!topic) return null;

  return (
    <div className="topic-screen">
      <h1>{topic.name}</h1>
      <SubtopicTabs subtopics={subtopics} onSelect={onSelectSubtopic} />
      <NewSubtopicForm onAdd={addSubtopic} />
    </div>
  );
}
```

- [ ] **Step 6: Run the tests to verify they pass**

Run: `npm test -- src/components/Topic/TopicScreen.test.tsx`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add src/components/Topic
git commit -m "feat: add Topic screen with subtopic tabs and new-subtopic form"
```

---

### Task 8: Drag placement resolution

**Files:**
- Create: `src/components/TierBoard/dragHandlers.ts`
- Test: `src/components/TierBoard/dragHandlers.test.ts`

**Interfaces:**
- Consumes: `TierId`, `TIER_IDS`, `PlacementValue` from `src/data/types.ts` (Task 2).
- Produces: `resolveDropPlacement(overId: string | number | null | undefined): PlacementValue | null`, `tierDropId(tierId: TierId): string`, `POOL_DROP_ID: string` — consumed by Tasks 9 and 10.

- [ ] **Step 1: Write the failing tests**

```ts
// src/components/TierBoard/dragHandlers.test.ts
import { describe, expect, test } from 'vitest';
import { resolveDropPlacement, tierDropId, POOL_DROP_ID } from './dragHandlers';

describe('resolveDropPlacement', () => {
  test('resolves a tier drop id to its TierId', () => {
    expect(resolveDropPlacement('tier-S')).toBe('S');
    expect(resolveDropPlacement('tier-F')).toBe('F');
  });

  test('resolves the pool drop id to "pool"', () => {
    expect(resolveDropPlacement(POOL_DROP_ID)).toBe('pool');
  });

  test('returns null for an unrecognized drop id', () => {
    expect(resolveDropPlacement('something-else')).toBeNull();
  });

  test('returns null when there is no drop target', () => {
    expect(resolveDropPlacement(null)).toBeNull();
    expect(resolveDropPlacement(undefined)).toBeNull();
  });
});

describe('tierDropId', () => {
  test('builds the droppable id for a tier row', () => {
    expect(tierDropId('A')).toBe('tier-A');
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- src/components/TierBoard/dragHandlers.test.ts`
Expected: FAIL — `dragHandlers.ts` does not exist yet.

- [ ] **Step 3: Create `src/components/TierBoard/dragHandlers.ts`**

```ts
import type { PlacementValue, TierId } from '../../data/types';
import { TIER_IDS } from '../../data/types';

export const POOL_DROP_ID = 'pool';

export function tierDropId(tierId: TierId): string {
  return `tier-${tierId}`;
}

export function resolveDropPlacement(
  overId: string | number | null | undefined
): PlacementValue | null {
  if (overId == null) return null;
  const id = String(overId);
  if (id === POOL_DROP_ID) return 'pool';
  const match = id.match(/^tier-(.+)$/);
  if (match && (TIER_IDS as string[]).includes(match[1])) {
    return match[1] as TierId;
  }
  return null;
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- src/components/TierBoard/dragHandlers.test.ts`
Expected: PASS

- [ ] **Step 5: Commit**

```bash
git add src/components/TierBoard/dragHandlers.ts src/components/TierBoard/dragHandlers.test.ts
git commit -m "feat: add pure drop-placement resolution logic"
```

---

### Task 9: TierBoard presentational components

**Files:**
- Create: `src/components/TierBoard/ItemChip.tsx`
- Create: `src/components/TierBoard/TierRow.tsx`
- Create: `src/components/TierBoard/ItemPool.tsx`
- Test: `src/components/TierBoard/TierBoard.presentational.test.tsx`

**Interfaces:**
- Consumes: `Item`, `TierId` from `src/data/types.ts` (Task 2); `tierDropId`, `POOL_DROP_ID` from `src/components/TierBoard/dragHandlers.ts` (Task 8).
- Produces: `ItemChip({ item: Item, onEdit: (text: string) => void, onDelete: () => void })`; `TierRow({ tierId: TierId, items: Item[], onEditItem: (itemId, text) => void, onDeleteItem: (itemId) => void })`; `ItemPool({ items: Item[], onEditItem, onDeleteItem })` — all consumed by Task 10.

- [ ] **Step 1: Write the failing tests**

```tsx
// src/components/TierBoard/TierBoard.presentational.test.tsx
import { describe, expect, test, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DndContext } from '@dnd-kit/core';
import type { ReactElement } from 'react';
import TierRow from './TierRow';
import ItemPool from './ItemPool';

const items = [
  { id: 'a1', text: 'Alpha' },
  { id: 'a2', text: 'Beta' },
];

function renderWithDnd(ui: ReactElement) {
  return render(<DndContext onDragEnd={() => {}}>{ui}</DndContext>);
}

describe('TierRow', () => {
  test('renders its tier label and items', () => {
    renderWithDnd(
      <TierRow tierId="S" items={items} onEditItem={vi.fn()} onDeleteItem={vi.fn()} />
    );
    expect(screen.getByText('S')).toBeInTheDocument();
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
  });

  test('calls onDeleteItem when an item is deleted', () => {
    const onDeleteItem = vi.fn();
    renderWithDnd(
      <TierRow tierId="A" items={items} onEditItem={vi.fn()} onDeleteItem={onDeleteItem} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Delete Alpha' }));
    expect(onDeleteItem).toHaveBeenCalledWith('a1');
  });

  test('commits an edit when Enter is pressed', () => {
    const onEditItem = vi.fn();
    renderWithDnd(
      <TierRow tierId="A" items={items} onEditItem={onEditItem} onDeleteItem={vi.fn()} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Edit Alpha' }));
    const input = screen.getByLabelText('Edit text for Alpha');
    fireEvent.change(input, { target: { value: 'Alpha Prime' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onEditItem).toHaveBeenCalledWith('a1', 'Alpha Prime');
  });
});

describe('ItemPool', () => {
  test('renders pool items', () => {
    renderWithDnd(<ItemPool items={items} onEditItem={vi.fn()} onDeleteItem={vi.fn()} />);
    expect(screen.getByRole('list', { name: 'Unranked items' })).toBeInTheDocument();
    expect(screen.getAllByText(/Alpha|Beta/)).toHaveLength(2);
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- src/components/TierBoard/TierBoard.presentational.test.tsx`
Expected: FAIL — `TierRow.tsx` / `ItemPool.tsx` / `ItemChip.tsx` do not exist yet.

- [ ] **Step 3: Create `src/components/TierBoard/ItemChip.tsx`**

```tsx
import { useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { Item } from '../../data/types';

interface ItemChipProps {
  item: Item;
  onEdit: (text: string) => void;
  onDelete: () => void;
}

export default function ItemChip({ item, onEdit, onDelete }: ItemChipProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(item.text);
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: item.id });
  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  function commitEdit() {
    const trimmed = draftText.trim();
    if (trimmed && trimmed !== item.text) onEdit(trimmed);
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <div className="item-chip item-chip--editing" ref={setNodeRef} style={style}>
        <input
          autoFocus
          value={draftText}
          aria-label={`Edit text for ${item.text}`}
          onChange={(e) => setDraftText(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitEdit();
            if (e.key === 'Escape') {
              setDraftText(item.text);
              setIsEditing(false);
            }
          }}
        />
      </div>
    );
  }

  return (
    <div ref={setNodeRef} style={style} className="item-chip" {...listeners} {...attributes}>
      <span className="item-chip__text">{item.text}</span>
      <button
        type="button"
        aria-label={`Edit ${item.text}`}
        onClick={() => {
          setDraftText(item.text);
          setIsEditing(true);
        }}
      >
        ✎
      </button>
      <button type="button" aria-label={`Delete ${item.text}`} onClick={onDelete}>
        ×
      </button>
    </div>
  );
}
```

- [ ] **Step 4: Create `src/components/TierBoard/TierRow.tsx`**

```tsx
import { useDroppable } from '@dnd-kit/core';
import type { Item, TierId } from '../../data/types';
import { tierDropId } from './dragHandlers';
import ItemChip from './ItemChip';

interface TierRowProps {
  tierId: TierId;
  items: Item[];
  onEditItem: (itemId: string, text: string) => void;
  onDeleteItem: (itemId: string) => void;
}

export default function TierRow({ tierId, items, onEditItem, onDeleteItem }: TierRowProps) {
  const { setNodeRef, isOver } = useDroppable({ id: tierDropId(tierId) });

  return (
    <div className={`tier-row tier-row--${tierId}${isOver ? ' tier-row--over' : ''}`}>
      <div className="tier-row__label" aria-hidden="true">
        {tierId}
      </div>
      <div
        ref={setNodeRef}
        className="tier-row__items"
        role="list"
        aria-label={`Tier ${tierId} items`}
      >
        {items.map((item) => (
          <ItemChip
            key={item.id}
            item={item}
            onEdit={(text) => onEditItem(item.id, text)}
            onDelete={() => onDeleteItem(item.id)}
          />
        ))}
      </div>
    </div>
  );
}
```

- [ ] **Step 5: Create `src/components/TierBoard/ItemPool.tsx`**

```tsx
import { useDroppable } from '@dnd-kit/core';
import type { Item } from '../../data/types';
import { POOL_DROP_ID } from './dragHandlers';
import ItemChip from './ItemChip';

interface ItemPoolProps {
  items: Item[];
  onEditItem: (itemId: string, text: string) => void;
  onDeleteItem: (itemId: string) => void;
}

export default function ItemPool({ items, onEditItem, onDeleteItem }: ItemPoolProps) {
  const { setNodeRef, isOver } = useDroppable({ id: POOL_DROP_ID });

  return (
    <div
      ref={setNodeRef}
      className={`item-pool${isOver ? ' item-pool--over' : ''}`}
      role="list"
      aria-label="Unranked items"
    >
      {items.map((item) => (
        <ItemChip
          key={item.id}
          item={item}
          onEdit={(text) => onEditItem(item.id, text)}
          onDelete={() => onDeleteItem(item.id)}
        />
      ))}
    </div>
  );
}
```

- [ ] **Step 6: Run the tests to verify they pass**

Run: `npm test -- src/components/TierBoard/TierBoard.presentational.test.tsx`
Expected: PASS

- [ ] **Step 7: Commit**

```bash
git add src/components/TierBoard/ItemChip.tsx src/components/TierBoard/TierRow.tsx src/components/TierBoard/ItemPool.tsx src/components/TierBoard/TierBoard.presentational.test.tsx
git commit -m "feat: add draggable ItemChip, TierRow, and ItemPool components"
```

---

### Task 10: TierBoard integration

**Files:**
- Create: `src/components/TierBoard/AddItemInline.tsx`
- Create: `src/components/TierBoard/PrintButton.tsx`
- Create: `src/components/TierBoard/TierBoard.tsx`
- Test: `src/components/TierBoard/TierBoard.test.tsx`

**Interfaces:**
- Consumes: `TIER_IDS`, `Item` from `src/data/types.ts` (Task 2); `useTopicState` (Task 5); `resolveDropPlacement` (Task 8); `TierRow`, `ItemPool` (Task 9).
- Produces: `TierBoard({ topicId: string, subtopicId: string })` — consumed by Task 11.

- [ ] **Step 1: Write the failing tests**

```tsx
// src/components/TierBoard/TierBoard.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import TierBoard from './TierBoard';

describe('TierBoard', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('renders all 7 tier rows', () => {
    render(<TierBoard topicId="movies" subtopicId="movies-scifi" />);
    for (const tier of ['S', 'A', 'B', 'C', 'D', 'E', 'F']) {
      expect(screen.getByLabelText(`Tier ${tier} items`)).toBeInTheDocument();
    }
  });

  test('unranked preset items start in the pool', () => {
    render(<TierBoard topicId="movies" subtopicId="movies-scifi" />);
    expect(screen.getByLabelText('Unranked items')).toHaveTextContent('Blade Runner');
  });

  test('adding an item via the inline form shows it in the pool', () => {
    render(<TierBoard topicId="movies" subtopicId="movies-scifi" />);
    fireEvent.change(screen.getByLabelText('New item text'), { target: { value: 'Dune' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByLabelText('Unranked items')).toHaveTextContent('Dune');
  });

  test('the print button triggers window.print', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    render(<TierBoard topicId="movies" subtopicId="movies-scifi" />);
    fireEvent.click(screen.getByRole('button', { name: 'Print' }));
    expect(printSpy).toHaveBeenCalled();
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- src/components/TierBoard/TierBoard.test.tsx`
Expected: FAIL — `TierBoard.tsx` / `AddItemInline.tsx` / `PrintButton.tsx` do not exist yet.

- [ ] **Step 3: Create `src/components/TierBoard/AddItemInline.tsx`**

```tsx
import { useState, type FormEvent } from 'react';

interface AddItemInlineProps {
  onAdd: (text: string) => void;
}

export default function AddItemInline({ onAdd }: AddItemInlineProps) {
  const [text, setText] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setText('');
  }

  return (
    <form className="add-item-inline" onSubmit={handleSubmit}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Add an item…"
        aria-label="New item text"
      />
      <button type="submit">Add</button>
    </form>
  );
}
```

- [ ] **Step 4: Create `src/components/TierBoard/PrintButton.tsx`**

```tsx
export default function PrintButton() {
  return (
    <button type="button" className="print-button" onClick={() => window.print()}>
      Print
    </button>
  );
}
```

- [ ] **Step 5: Create `src/components/TierBoard/TierBoard.tsx`**

```tsx
import type { DragEndEvent } from '@dnd-kit/core';
import { DndContext } from '@dnd-kit/core';
import { TIER_IDS } from '../../data/types';
import type { Item } from '../../data/types';
import { useTopicState } from '../../hooks/useTopicState';
import { resolveDropPlacement } from './dragHandlers';
import TierRow from './TierRow';
import ItemPool from './ItemPool';
import AddItemInline from './AddItemInline';
import PrintButton from './PrintButton';

interface TierBoardProps {
  topicId: string;
  subtopicId: string;
}

export default function TierBoard({ topicId, subtopicId }: TierBoardProps) {
  const { getItems, getPlacement, setPlacement, addItem, editItem, deleteItem } =
    useTopicState(topicId);

  const items = getItems(subtopicId);
  const itemsByTier: Record<string, Item[]> = Object.fromEntries(TIER_IDS.map((t) => [t, []]));
  const poolItems: Item[] = [];
  for (const item of items) {
    const placement = getPlacement(subtopicId, item.id);
    if (placement === 'pool') poolItems.push(item);
    else itemsByTier[placement].push(item);
  }

  function handleDragEnd(event: DragEndEvent) {
    const placement = resolveDropPlacement(event.over?.id ?? null);
    if (!placement) return;
    setPlacement(subtopicId, String(event.active.id), placement);
  }

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="tier-board">
        <PrintButton />
        <div className="tier-board__rows">
          {TIER_IDS.map((tierId) => (
            <TierRow
              key={tierId}
              tierId={tierId}
              items={itemsByTier[tierId]}
              onEditItem={(itemId, text) => editItem(subtopicId, itemId, text)}
              onDeleteItem={(itemId) => deleteItem(subtopicId, itemId)}
            />
          ))}
        </div>
        <div className="tier-board__pool">
          <ItemPool
            items={poolItems}
            onEditItem={(itemId, text) => editItem(subtopicId, itemId, text)}
            onDeleteItem={(itemId) => deleteItem(subtopicId, itemId)}
          />
          <AddItemInline onAdd={(text) => addItem(subtopicId, text)} />
        </div>
      </div>
    </DndContext>
  );
}
```

- [ ] **Step 6: Run the tests to verify they pass**

Run: `npm test -- src/components/TierBoard/TierBoard.test.tsx`
Expected: PASS

- [ ] **Step 7: Manually verify touch dragging**

Run: `npm run dev`, open the dev server URL on a phone (or Chrome DevTools device toolbar with touch simulation enabled) on the same network, navigate to a tier board.
Expected: pressing and dragging an item chip with a touch pointer moves it between the pool and tier rows, same as mouse drag. If it doesn't, note the failure for a follow-up fix — dnd-kit's default `PointerSensor` normally covers touch via the Pointer Events spec, but activation constraints may need tuning on real devices.

- [ ] **Step 8: Commit**

```bash
git add src/components/TierBoard/AddItemInline.tsx src/components/TierBoard/PrintButton.tsx src/components/TierBoard/TierBoard.tsx src/components/TierBoard/TierBoard.test.tsx
git commit -m "feat: wire TierBoard drag-and-drop, item CRUD, and print"
```

---

### Task 11: App routing

**Files:**
- Modify (replace body): `src/App.tsx`
- Modify (replace content): `src/App.test.tsx`

**Interfaces:**
- Consumes: `Home` (Task 6), `TopicScreen` (Task 7), `TierBoard` (Task 10).
- Produces: `App` — the app's root component, entry point unchanged from Task 1 (`src/main.tsx` still renders it).

- [ ] **Step 1: Replace the failing/outdated test in `src/App.test.tsx`**

```tsx
// src/App.test.tsx
import { render, screen, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('starts on the home screen with all 5 topics', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: 'Movies' })).toBeInTheDocument();
  });

  test('navigates home -> topic -> tier board', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Movies' }));
    expect(screen.getByRole('tab', { name: 'Sci-Fi' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Sci-Fi' }));
    expect(screen.getByLabelText('Tier S items')).toBeInTheDocument();
    expect(screen.getByLabelText('Unranked items')).toHaveTextContent('Blade Runner');
  });
});
```

- [ ] **Step 2: Run the tests to verify they fail**

Run: `npm test -- src/App.test.tsx`
Expected: FAIL — `App.tsx` still only renders a static heading, no `Movies` button exists.

- [ ] **Step 3: Replace `src/App.tsx`**

```tsx
import { useState } from 'react';
import Home from './components/Home/Home';
import TopicScreen from './components/Topic/TopicScreen';
import TierBoard from './components/TierBoard/TierBoard';

type Screen =
  | { name: 'home' }
  | { name: 'topic'; topicId: string }
  | { name: 'board'; topicId: string; subtopicId: string };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });

  if (screen.name === 'home') {
    return <Home onSelectTopic={(topicId) => setScreen({ name: 'topic', topicId })} />;
  }

  if (screen.name === 'topic') {
    return (
      <TopicScreen
        topicId={screen.topicId}
        onSelectSubtopic={(subtopicId) =>
          setScreen({ name: 'board', topicId: screen.topicId, subtopicId })
        }
      />
    );
  }

  return <TierBoard topicId={screen.topicId} subtopicId={screen.subtopicId} />;
}
```

- [ ] **Step 4: Run the tests to verify they pass**

Run: `npm test -- src/App.test.tsx`
Expected: PASS

- [ ] **Step 5: Run the full test suite**

Run: `npm test`
Expected: PASS — all tests from Tasks 1–11 pass together.

- [ ] **Step 6: Commit**

```bash
git add src/App.tsx src/App.test.tsx
git commit -m "feat: wire Home, TopicScreen, and TierBoard into app routing"
```

---

### Task 12: Print stylesheet

**Files:**
- Create: `src/styles/print.css`
- Modify: `src/main.tsx`

**Interfaces:**
- Consumes: `.tier-board`, `.print-button`, `.add-item-inline`, `.item-chip` class names already emitted by Task 10's components.
- Produces: nothing consumed by later tasks (leaf feature).

- [ ] **Step 1: Create `src/styles/print.css`**

```css
@media print {
  body * {
    visibility: hidden;
  }

  .tier-board,
  .tier-board * {
    visibility: visible;
  }

  .tier-board {
    position: absolute;
    inset: 0;
  }

  .print-button,
  .add-item-inline,
  .item-chip button {
    display: none !important;
  }
}
```

- [ ] **Step 2: Import it in `src/main.tsx`**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/print.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

- [ ] **Step 3: Run the full test suite to confirm no regressions**

Run: `npm test`
Expected: PASS

- [ ] **Step 4: Manually verify print output**

Run: `npm run dev`, open the app in a browser, navigate to a tier board, place a couple of items in tiers, open the browser print preview (Ctrl+P / Cmd+P).
Expected: only the tier rows and their placed items are visible — no nav, no print button, no pool, no add/edit/delete controls.

- [ ] **Step 5: Commit**

```bash
git add src/styles/print.css src/main.tsx
git commit -m "feat: add print stylesheet for the tier board"
```

---

### Task 13: Visual design pass

**Files:**
- Create: `src/styles/tokens.css`
- Create: `src/styles/global.css`
- Modify: `src/main.tsx` (import the new stylesheets)

**Interfaces:**
- Consumes: existing class names across `Home`, `TopicScreen`, and `TierBoard` components (Tasks 6, 7, 9, 10) as styling hooks. No new component props are introduced.

This task is a deliberate handoff, not a placeholder: the design spec explicitly defers token decisions (palette, type, the S→F color progression, drag/hover states, layout, signature element) to this point, because the app spans 5 unrelated topics and its identity has to come from the ranking mechanism itself rather than any one topic's imagery — see the spec's "Visual design direction" section.

- [ ] **Step 1: Invoke the frontend-design skill**

Load the `frontend-design` skill and run its brainstorm → plan → critique process for this app. Ground the design in the tier-list ranking mechanism itself (not any one of the 5 topics): produce a token system (4–6 named hex colors, a display/body/utility type pairing, a layout concept, and one signature element) that is explicitly not the generic reference look (flat rainbow blocks, Impact-style letters on black background).

- [ ] **Step 2: Create `src/styles/tokens.css`**

Translate the design plan's palette and type choices into CSS custom properties on `:root` (e.g. `--color-tier-s`, `--color-tier-a`, ... `--color-tier-f`, `--font-display`, `--font-body`, `--font-utility`, spacing scale). Populate every value from the plan produced in Step 1 — no placeholder colors.

- [ ] **Step 3: Create `src/styles/global.css`**

Style `.home`, `.topic-card`, `.topic-screen`, `.subtopic-tabs`, `.new-subtopic-form`, `.tier-board`, `.tier-row` (and its `--S` through `--F` modifiers), `.item-pool`, `.item-chip` (including `:hover`, `:focus-visible`, and `--editing` states), `.add-item-inline`, and `.print-button` using the tokens from Step 2. Include a `prefers-reduced-motion: reduce` block that disables/shortens any transitions defined elsewhere in this file.

- [ ] **Step 4: Import the stylesheets in `src/main.tsx`**

```tsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App';
import './styles/tokens.css';
import './styles/global.css';
import './styles/print.css';

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>
);
```

- [ ] **Step 5: Run the full test suite to confirm styling caused no regressions**

Run: `npm test`
Expected: PASS — component behavior is unchanged, only appearance changed.

- [ ] **Step 6: Manually verify the design quality floor**

Run: `npm run dev`. Check: layout holds up down to a 375px-wide mobile viewport; every interactive element (topic card, tab, tier row drop zone, item chip's edit/delete buttons, add-item input, print button) shows a visible focus outline when tabbed to; toggling the OS "reduce motion" setting removes/shortens transitions. Take screenshots at desktop and mobile widths and self-critique against the design plan from Step 1 before considering this task done.

- [ ] **Step 7: Commit**

```bash
git add src/styles/tokens.css src/styles/global.css src/main.tsx
git commit -m "feat: apply distinctive visual design system across the app"
```
