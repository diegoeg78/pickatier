import { render, screen, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, test } from 'vitest';
import App from './App';

describe('App', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('starts on the home screen with all 5 topics', () => {
    render(<App />);
    expect(screen.getByRole('button', { name: 'Movies' })).toBeInTheDocument();
  });

  test('navigates home -> topic -> tier board', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: 'Movies' }));
    expect(screen.getByRole('tab', { name: 'Sci-Fi' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Sci-Fi' }));
    expect(screen.getByLabelText('Tier S items')).toBeInTheDocument();
    expect(screen.getByLabelText('Unranked items')).toHaveTextContent('Blade Runner');
  });

  test('navigates home -> topic -> board -> back to topic -> back to home', () => {
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: 'Movies' }));
    expect(screen.getByRole('tab', { name: 'Sci-Fi' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('tab', { name: 'Sci-Fi' }));
    expect(screen.getByLabelText('Tier S items')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /subtopics/i }));
    expect(screen.getByRole('tab', { name: 'Sci-Fi' })).toBeInTheDocument();
    expect(screen.queryByLabelText('Tier S items')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /topics/i }));
    expect(screen.getByRole('button', { name: 'Movies' })).toBeInTheDocument();
    expect(screen.queryByRole('tab', { name: 'Sci-Fi' })).not.toBeInTheDocument();
  });
});
