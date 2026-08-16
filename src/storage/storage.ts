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
