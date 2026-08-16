import { useState, type FormEvent } from 'react';

interface AddItemInlineProps {
  onAdd: (text: string) => void;
}

export default function AddItemInline({ onAdd }: AddItemInlineProps) {
  const [text, setText] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = text.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setText('');
  }

  return (
    <form className="add-item-inline" onSubmit={handleSubmit}>
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Add an item…"
        aria-label="New item text"
      />
      <button type="submit">Add</button>
    </form>
  );
}
