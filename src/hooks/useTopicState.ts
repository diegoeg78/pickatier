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
