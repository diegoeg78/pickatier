import { useDroppable } from '@dnd-kit/core';
import type { Item, TierId } from '../../data/types';
import { tierDropId } from './dragHandlers';
import ItemChip from './ItemChip';

interface TierRowProps {
  tierId: TierId;
  items: Item[];
  onEditItem: (itemId: string, text: string) => void;
  onDeleteItem: (itemId: string) => void;
}

export default function TierRow({ tierId, items, onEditItem, onDeleteItem }: TierRowProps) {
  const { setNodeRef, isOver } = useDroppable({ id: tierDropId(tierId) });

  return (
    <div className={`tier-row tier-row--${tierId}${isOver ? ' tier-row--over' : ''}`}>
      <div className="tier-row__label" aria-hidden="true">
        {tierId}
      </div>
      <div
        ref={setNodeRef}
        className="tier-row__items"
        role="list"
        aria-label={`Tier ${tierId} items`}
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
    </div>
  );
}
