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
