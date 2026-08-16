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
