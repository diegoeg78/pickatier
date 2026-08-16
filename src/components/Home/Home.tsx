import { TOPICS } from '../../data/seedData';
import TopicCard from './TopicCard';

interface HomeProps {
  onSelectTopic: (topicId: string) => void;
}

export default function Home({ onSelectTopic }: HomeProps) {
  return (
    <div className="home">
      <span className="sigil" aria-hidden="true" />
      <h1>Pickatier</h1>
      <p className="home__subtitle">Set your favorites in their orders</p>
      <div className="home__topics">
        {TOPICS.map((topic) => (
          <TopicCard key={topic.id} topic={topic} onSelect={onSelectTopic} />
        ))}
      </div>
    </div>
  );
}
