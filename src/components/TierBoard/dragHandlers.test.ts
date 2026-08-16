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
