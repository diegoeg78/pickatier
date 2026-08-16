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
