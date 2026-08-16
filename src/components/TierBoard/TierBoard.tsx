import type { DragEndEvent } from '@dnd-kit/core';
import { DndContext } from '@dnd-kit/core';
import { getTopic } from '../../data/seedData';
import { TIER_IDS } from '../../data/types';
import type { Item } from '../../data/types';
import { useTopicState } from '../../hooks/useTopicState';
import { resolveDropPlacement } from './dragHandlers';
import TierRow from './TierRow';
import ItemPool from './ItemPool';
import AddItemInline from './AddItemInline';
import PrintButton from './PrintButton';

interface TierBoardProps {
  topicId: string;
  subtopicId: string;
  onBack: () => void;
}

export default function TierBoard({ topicId, subtopicId, onBack }: TierBoardProps) {
  const { subtopics, getItems, getPlacement, setPlacement, addItem, editItem, deleteItem } =
    useTopicState(topicId);

  const topicName = getTopic(topicId)?.name;
  const subtopicName = subtopics.find((s) => s.id === subtopicId)?.name;

  const items = getItems(subtopicId);
  const itemsByTier: Record<string, Item[]> = Object.fromEntries(TIER_IDS.map((t) => [t, []]));
  const poolItems: Item[] = [];
  for (const item of items) {
    const placement = getPlacement(subtopicId, item.id);
    if (placement === 'pool') poolItems.push(item);
    else itemsByTier[placement].push(item);
  }

  function handleDragEnd(event: DragEndEvent) {
    const placement = resolveDropPlacement(event.over?.id ?? null);
    if (!placement) return;
    setPlacement(subtopicId, String(event.active.id), placement);
  }

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div className="tier-board">
        <button type="button" className="back-button" onClick={onBack}>
          ← Subtopics
        </button>
        <PrintButton />
        <header className="board-header">
          {topicName && <p className="board-header__topic">{topicName}</p>}
          {subtopicName && <h1 className="board-header__title">{subtopicName}</h1>}
        </header>
        <div className="tier-board__rows">
          {TIER_IDS.map((tierId) => (
            <TierRow
              key={tierId}
              tierId={tierId}
              items={itemsByTier[tierId]}
              onEditItem={(itemId, text) => editItem(subtopicId, itemId, text)}
              onDeleteItem={(itemId) => deleteItem(subtopicId, itemId)}
            />
          ))}
        </div>
        <div className="tier-board__pool">
          <ItemPool
            items={poolItems}
            onEditItem={(itemId, text) => editItem(subtopicId, itemId, text)}
            onDeleteItem={(itemId) => deleteItem(subtopicId, itemId)}
          />
          <AddItemInline onAdd={(text) => addItem(subtopicId, text)} />
        </div>
      </div>
    </DndContext>
  );
}
