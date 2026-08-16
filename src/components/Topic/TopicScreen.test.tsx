import { render, screen, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import TopicScreen from './TopicScreen';

describe('TopicScreen', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('renders preset subtopic tabs for the topic', () => {
    render(<TopicScreen topicId="movies" onSelectSubtopic={vi.fn()} onBack={vi.fn()} />);
    expect(screen.getByRole('tab', { name: 'Sci-Fi' })).toBeInTheDocument();
    expect(screen.getByRole('tab', { name: 'Comedy' })).toBeInTheDocument();
  });

  test('selecting a tab calls onSelectSubtopic with its id', () => {
    const onSelectSubtopic = vi.fn();
    render(<TopicScreen topicId="movies" onSelectSubtopic={onSelectSubtopic} onBack={vi.fn()} />);
    fireEvent.click(screen.getByRole('tab', { name: 'Sci-Fi' }));
    expect(onSelectSubtopic).toHaveBeenCalledWith('movies-scifi');
  });

  test('adding a new subtopic shows it as a tab', () => {
    render(<TopicScreen topicId="movies" onSelectSubtopic={vi.fn()} onBack={vi.fn()} />);
    fireEvent.change(screen.getByLabelText('New subtopic name'), {
      target: { value: 'Musicals' },
    });
    fireEvent.click(screen.getByRole('button', { name: '+ New subtopic' }));
    expect(screen.getByRole('tab', { name: 'Musicals' })).toBeInTheDocument();
  });

  test('clicking back calls onBack', () => {
    const onBack = vi.fn();
    render(<TopicScreen topicId="movies" onSelectSubtopic={vi.fn()} onBack={onBack} />);
    fireEvent.click(screen.getByRole('button', { name: /topics/i }));
    expect(onBack).toHaveBeenCalled();
  });
});
