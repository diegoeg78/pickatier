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
        topicId={screen.topicId}
        onSelectSubtopic={(subtopicId) =>
          setScreen({ name: 'board', topicId: screen.topicId, subtopicId })
        }
      />
    );
  }

  return <TierBoard topicId={screen.topicId} subtopicId={screen.subtopicId} />;
}
