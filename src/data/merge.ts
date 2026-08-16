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
