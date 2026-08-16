import { useDroppable } from '@dnd-kit/core';
import type { Item } from '../../data/types';
import { POOL_DROP_ID } from './dragHandlers';
import ItemChip from './ItemChip';

interface ItemPoolProps {
  items: Item[];
  onEditItem: (itemId: string, text: string) => void;
  onDeleteItem: (itemId: string) => void;
}

export default function ItemPool({ items, onEditItem, onDeleteItem }: ItemPoolProps) {
  const { setNodeRef, isOver } = useDroppable({ id: POOL_DROP_ID });

  return (
    <div
      ref={setNodeRef}
      className={`item-pool${isOver ? ' item-pool--over' : ''}`}
      role="list"
      aria-label="Unranked items"
    >
      {items.map((item) => (
        <ItemChip
          key={item.id}
          item={item}
          onEdit={(text) => onEditItem(item.id, text)}
          onDelete={() => onDeleteItem(item.id)}
        />
      ))}
    </div>
  );
}
