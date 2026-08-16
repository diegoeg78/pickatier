# Tier List App — Design Spec

## Overview

A browser-based tier list maker. From a home screen of 5 fixed topics, the
user picks a topic, picks a subtopic, and ranks that subtopic's items into
S/A/B/C/D/E/F rows by dragging them out of a bottom item pool. Items and
subtopics ship with starter content but are fully user-editable — people can
add, edit, and remove both. Rankings persist locally per topic+subtopic. A
print button produces a clean, chrome-free printout/PDF of the finished
board.

This is a client-only app: no backend, no accounts, no network calls.

## Screens

1. **Home** — a grid of 5 topic cards: Movies, Video Games, Music, Food,
   Sports. Topics are fixed; the user cannot create new top-level topics.
2. **Topic screen** — subtopic tabs/pills for the selected topic (preset
   subtopics plus any the user has added), and a "+ New subtopic" control.
   Selecting a subtopic navigates to its tier board.
3. **Tier Board** — the core screen:
   - S/A/B/C/D/E/F rows at the top, each a drop target.
   - An item pool at the bottom holding items not yet placed in a tier,
     scoped to the current subtopic.
   - Items are draggable between the pool and rows, and between rows.
   - Inline controls on pool items to add a new item, edit an item's text,
     or delete an item.
   - A print button, fixed top-right, sized as a primary action.

Routing across these 3 screens is simple in-app state (selected topic,
selected subtopic) — no router library needed.

## Content & customization model

- **Seed data**: a static local data file ships all 5 topics with a handful
  of preset subtopics each, and a handful of preset text items per
  subtopic. This is what a first-time visitor sees — never an empty board.
- **User customization**, stored in `localStorage`, layered on top of seed
  data at runtime rather than mutating it:
  - Custom subtopics added under a topic.
  - Custom items added under a subtopic, and edits to any item's text
    (preset or custom).
  - IDs of preset items the user has deleted (hidden, not removed from
    seed data, so the merge stays stable across app updates).
  - Current tier placement of every item in a subtopic (which row it's in,
    or "unplaced" i.e. still in the pool).
- All of the above is keyed by `topicId` + `subtopicId`, plus a small
  schema version so future seed-data changes don't collide with
  previously saved shapes.

## Print

A dedicated `@media print` stylesheet renders only the tier board (rows +
placed items), hiding navigation, the print button itself, and any pool/edit
controls. The print button calls `window.print()`. No image-export library
or backend is needed — the browser's print dialog covers both physical
printing and "save as PDF."

## Components (React + dnd-kit)

- `App` — holds `selectedTopicId` / `selectedSubtopicId` state and switches
  between the 3 screens.
- `Home` → `TopicCard` ×5.
- `TopicScreen` → `SubtopicTabs`, `NewSubtopicForm`.
- `TierBoard` → `TierRow` ×7, `ItemPool`, draggable `ItemChip`,
  `AddItemInline`, `PrintButton`.
- Drag-and-drop mechanics via dnd-kit's `DndContext` /
  `useDraggable` / `useDroppable`, chosen over the native HTML5 DnD API for
  reliable touch support and built-in keyboard-operable dragging.

## Visual design direction

Content spans 5 unrelated topics, so the app's visual identity has to come
from the ranking mechanism itself rather than any one topic's imagery. At
build time this gets a full design pass (palette, type, layout, signature
element) rather than defaulting to the generic reference look (flat rainbow
tier blocks, Impact-style letters on black) — that reference is the
baseline being explicitly designed against, not toward. Specific token
decisions (colors, type pairing, the S→F visual progression, drag/hover
states, print layout) are made during implementation, informed by the
frontend-design skill's process.

## Tech stack

- React + Vite, client-only.
- dnd-kit for drag-and-drop.
- `localStorage` for persistence, no backend.

## Testing

- Vitest + React Testing Library for: drag-reorder logic, localStorage
  persistence/merge-with-seed-data logic, subtopic/item CRUD.
- Manual verification of print output and mobile touch dragging.

## Out of scope (YAGNI for v1)

- User accounts, sharing links, or exporting anything other than print/PDF.
- Creating new top-level topics.
- Images/media for items — items are text-only.
- Multi-user or collaborative ranking.
