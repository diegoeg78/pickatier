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
