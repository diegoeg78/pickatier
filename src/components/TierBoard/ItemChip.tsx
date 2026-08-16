import { useRef, useState } from 'react';
import { useDraggable } from '@dnd-kit/core';
import type { Item } from '../../data/types';

interface ItemChipProps {
  item: Item;
  onEdit: (text: string) => void;
  onDelete: () => void;
}

export default function ItemChip({ item, onEdit, onDelete }: ItemChipProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [draftText, setDraftText] = useState(item.text);
  const cancelledRef = useRef(false);
  const { attributes, listeners, setNodeRef, transform } = useDraggable({ id: item.id });
  const style = transform
    ? { transform: `translate3d(${transform.x}px, ${transform.y}px, 0)` }
    : undefined;

  function commitEdit() {
    if (cancelledRef.current) {
      cancelledRef.current = false;
      return;
    }
    const trimmed = draftText.trim();
    if (trimmed && trimmed !== item.text) onEdit(trimmed);
    setIsEditing(false);
  }

  if (isEditing) {
    return (
      <div className="item-chip item-chip--editing" ref={setNodeRef} style={style}>
        <input
          autoFocus
          value={draftText}
          aria-label={`Edit text for ${item.text}`}
          onChange={(e) => setDraftText(e.target.value)}
          onBlur={commitEdit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commitEdit();
            if (e.key === 'Escape') {
              cancelledRef.current = true;
              setDraftText(item.text);
              setIsEditing(false);
            }
          }}
        />
      </div>
    );
  }

  return (
    <div ref={setNodeRef} style={style} className="item-chip" {...listeners} {...attributes}>
      <span className="item-chip__text">{item.text}</span>
      <button
        type="button"
        aria-label={`Edit ${item.text}`}
        onClick={() => {
          cancelledRef.current = false;
          setDraftText(item.text);
          setIsEditing(true);
        }}
      >
        ✎
      </button>
      <button type="button" aria-label={`Delete ${item.text}`} onClick={onDelete}>
        ×
      </button>
    </div>
  );
}
