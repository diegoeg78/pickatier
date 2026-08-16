import { useState } from 'react';
import Home from './components/Home/Home';
import TopicScreen from './components/Topic/TopicScreen';
import TierBoard from './components/TierBoard/TierBoard';

type Screen =
  | { name: 'home' }
  | { name: 'topic'; topicId: string }
  | { name: 'board'; topicId: string; subtopicId: string };

export default function App() {
  const [screen, setScreen] = useState<Screen>({ name: 'home' });

  if (screen.name === 'home') {
    return <Home onSelectTopic={(topicId) => setScreen({ name: 'topic', topicId })} />;
  }

  if (screen.name === 'topic') {
    return (
      <TopicScreen
        key={screen.topicId}
        topicId={screen.topicId}
        onSelectSubtopic={(subtopicId) =>
          setScreen({ name: 'board', topicId: screen.topicId, subtopicId })
        }
        onBack={() => setScreen({ name: 'home' })}
      />
    );
  }

  return (
    <TierBoard
      key={`${screen.topicId}:${screen.subtopicId}`}
      topicId={screen.topicId}
      subtopicId={screen.subtopicId}
      onBack={() => setScreen({ name: 'topic', topicId: screen.topicId })}
    />
  );
}
