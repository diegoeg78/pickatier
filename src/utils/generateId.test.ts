import { describe, expect, test } from 'vitest';
import { generateId } from './generateId';

describe('generateId', () => {
  test('produces unique ids across repeated calls', () => {
    const ids = new Set(Array.from({ length: 50 }, () => generateId()));
    expect(ids.size).toBe(50);
  });
});
