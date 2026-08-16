import { getTopic } from '../../data/seedData';
import { useTopicState } from '../../hooks/useTopicState';
import SubtopicTabs from './SubtopicTabs';
import NewSubtopicForm from './NewSubtopicForm';

interface TopicScreenProps {
  topicId: string;
  onSelectSubtopic: (subtopicId: string) => void;
  onBack: () => void;
}

export default function TopicScreen({ topicId, onSelectSubtopic, onBack }: TopicScreenProps) {
  const topic = getTopic(topicId);
  const { subtopics, addSubtopic } = useTopicState(topicId);

  if (!topic) return null;

  return (
    <div className="topic-screen">
      <button type="button" className="back-button" onClick={onBack}>
        ← Topics
      </button>
      <h1>{topic.name}</h1>
      <SubtopicTabs subtopics={subtopics} onSelect={onSelectSubtopic} />
      <NewSubtopicForm onAdd={addSubtopic} />
    </div>
  );
}
