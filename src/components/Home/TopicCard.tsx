import type { Topic } from '../../data/types';

interface TopicCardProps {
  topic: Topic;
  onSelect: (topicId: string) => void;
}

export default function TopicCard({ topic, onSelect }: TopicCardProps) {
  return (
    <button type="button" className="topic-card" onClick={() => onSelect(topic.id)}>
      {topic.name}
    </button>
  );
}
