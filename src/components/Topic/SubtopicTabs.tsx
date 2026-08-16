import type { Subtopic } from '../../data/types';

interface SubtopicTabsProps {
  subtopics: Subtopic[];
  onSelect: (subtopicId: string) => void;
}

export default function SubtopicTabs({ subtopics, onSelect }: SubtopicTabsProps) {
  return (
    <div className="subtopic-tabs" role="tablist">
      {subtopics.map((subtopic) => (
        <button
          key={subtopic.id}
          type="button"
          role="tab"
          className="subtopic-tabs__tab"
          onClick={() => onSelect(subtopic.id)}
        >
          {subtopic.name}
        </button>
      ))}
    </div>
  );
}
