import { render, screen, fireEvent } from '@testing-library/react';
import { beforeEach, describe, expect, test, vi } from 'vitest';
import TierBoard from './TierBoard';

describe('TierBoard', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  test('renders all 7 tier rows', () => {
    render(<TierBoard topicId="movies" subtopicId="movies-scifi" />);
    for (const tier of ['S', 'A', 'B', 'C', 'D', 'E', 'F']) {
      expect(screen.getByLabelText(`Tier ${tier} items`)).toBeInTheDocument();
    }
  });

  test('unranked preset items start in the pool', () => {
    render(<TierBoard topicId="movies" subtopicId="movies-scifi" />);
    expect(screen.getByLabelText('Unranked items')).toHaveTextContent('Blade Runner');
  });

  test('adding an item via the inline form shows it in the pool', () => {
    render(<TierBoard topicId="movies" subtopicId="movies-scifi" />);
    fireEvent.change(screen.getByLabelText('New item text'), { target: { value: 'Dune' } });
    fireEvent.click(screen.getByRole('button', { name: 'Add' }));
    expect(screen.getByLabelText('Unranked items')).toHaveTextContent('Dune');
  });

  test('the print button triggers window.print', () => {
    const printSpy = vi.spyOn(window, 'print').mockImplementation(() => {});
    render(<TierBoard topicId="movies" subtopicId="movies-scifi" />);
    fireEvent.click(screen.getByRole('button', { name: 'Print' }));
    expect(printSpy).toHaveBeenCalled();
  });
});
