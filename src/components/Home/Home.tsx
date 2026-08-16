import { TOPICS } from '../../data/seedData';
import TopicCard from './TopicCard';

interface HomeProps {
  onSelectTopic: (topicId: string) => void;
}

export default function Home({ onSelectTopic }: HomeProps) {
  return (
    <div className="home">
      <h1>Pickatier</h1>
      <div className="home__topics">
        {TOPICS.map((topic) => (
          <TopicCard key={topic.id} topic={topic} onSelect={onSelectTopic} />
        ))}
      </div>
    </div>
  );
}
