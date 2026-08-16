import { useState, type FormEvent } from 'react';

interface NewSubtopicFormProps {
  onAdd: (name: string) => void;
}

export default function NewSubtopicForm({ onAdd }: NewSubtopicFormProps) {
  const [name, setName] = useState('');

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    onAdd(trimmed);
    setName('');
  }

  return (
    <form className="new-subtopic-form" onSubmit={handleSubmit}>
      <input
        value={name}
        onChange={(e) => setName(e.target.value)}
        placeholder="New subtopic name…"
        aria-label="New subtopic name"
      />
      <button type="submit">+ New subtopic</button>
    </form>
  );
}
