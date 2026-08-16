import { render, screen, fireEvent } from '@testing-library/react';
import { describe, expect, test, vi } from 'vitest';
import Home from './Home';

describe('Home', () => {
  test('renders a card for each of the 5 topics', () => {
    render(<Home onSelectTopic={vi.fn()} />);
    for (const name of ['Movies', 'Video Games', 'Music', 'Food', 'Sports']) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    }
  });

  test('selecting a topic calls onSelectTopic with its id', () => {
    const onSelectTopic = vi.fn();
    render(<Home onSelectTopic={onSelectTopic} />);
    fireEvent.click(screen.getByRole('button', { name: 'Movies' }));
    expect(onSelectTopic).toHaveBeenCalledWith('movies');
  });
});
