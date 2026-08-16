export type TierId = 'S' | 'A' | 'B' | 'C' | 'D' | 'E' | 'F';
export const TIER_IDS: TierId[] = ['S', 'A', 'B', 'C', 'D', 'E', 'F'];

export type PlacementValue = TierId | 'pool';

export interface Item {
  id: string;
  text: string;
}

export interface Subtopic {
  id: string;
  name: string;
}

export interface Topic {
  id: string;
  name: string;
  subtopics: Subtopic[];
  items: Record<string, Item[]>;
}

export interface TopicUserState {
  version: number;
  customSubtopics: Subtopic[];
  customItems: Record<string, Item[]>;
  editedItemText: Record<string, string>;
  hiddenItemIds: string[];
  placements: Record<string, Record<string, PlacementValue>>;
}
