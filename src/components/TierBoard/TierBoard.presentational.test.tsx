// src/components/TierBoard/TierBoard.presentational.test.tsx
import { describe, expect, test, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { DndContext } from '@dnd-kit/core';
import type { ReactElement } from 'react';
import TierRow from './TierRow';
import ItemPool from './ItemPool';

const items = [
  { id: 'a1', text: 'Alpha' },
  { id: 'a2', text: 'Beta' },
];

function renderWithDnd(ui: ReactElement) {
  return render(<DndContext onDragEnd={() => {}}>{ui}</DndContext>);
}

describe('TierRow', () => {
  test('renders its tier label and items', () => {
    renderWithDnd(
      <TierRow tierId="S" items={items} onEditItem={vi.fn()} onDeleteItem={vi.fn()} />
    );
    expect(screen.getByText('S')).toBeInTheDocument();
    expect(screen.getByText('Alpha')).toBeInTheDocument();
    expect(screen.getByText('Beta')).toBeInTheDocument();
  });

  test('calls onDeleteItem when an item is deleted', () => {
    const onDeleteItem = vi.fn();
    renderWithDnd(
      <TierRow tierId="A" items={items} onEditItem={vi.fn()} onDeleteItem={onDeleteItem} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Delete Alpha' }));
    expect(onDeleteItem).toHaveBeenCalledWith('a1');
  });

  test('commits an edit when Enter is pressed', () => {
    const onEditItem = vi.fn();
    renderWithDnd(
      <TierRow tierId="A" items={items} onEditItem={onEditItem} onDeleteItem={vi.fn()} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Edit Alpha' }));
    const input = screen.getByLabelText('Edit text for Alpha');
    fireEvent.change(input, { target: { value: 'Alpha Prime' } });
    fireEvent.keyDown(input, { key: 'Enter' });
    expect(onEditItem).toHaveBeenCalledWith('a1', 'Alpha Prime');
  });

  test('does not commit edit when Escape is pressed then blur fires', () => {
    const onEditItem = vi.fn();
    renderWithDnd(
      <TierRow tierId="A" items={items} onEditItem={onEditItem} onDeleteItem={vi.fn()} />
    );
    fireEvent.click(screen.getByRole('button', { name: 'Edit Alpha' }));
    const input = screen.getByLabelText('Edit text for Alpha');
    fireEvent.change(input, { target: { value: 'Alpha Prime' } });
    fireEvent.keyDown(input, { key: 'Escape' });
    fireEvent.blur(input);
    expect(onEditItem).not.toHaveBeenCalled();
  });

  test('commits a later edit after a prior edit was cancelled with Escape (no blur in between)', () => {
    const onEditItem = vi.fn();
    renderWithDnd(
      <TierRow tierId="A" items={items} onEditItem={onEditItem} onDeleteItem={vi.fn()} />
    );
    // First edit: enter edit mode, cancel with Escape. Escape unmounts the
    // input directly (no blur fires in real browsers), leaving a stale
    // "cancelled" flag if it isn't reset on the next edit's entry.
    fireEvent.click(screen.getByRole('button', { name: 'Edit Alpha' }));
    fireEvent.keyDown(screen.getByLabelText('Edit text for Alpha'), { key: 'Escape' });

    // Second edit: re-enter edit mode, change text, commit with Enter.
    fireEvent.click(screen.getByRole('button', { name: 'Edit Alpha' }));
    const input = screen.getByLabelText('Edit text for Alpha');
    fireEvent.change(input, { target: { value: 'Alpha Prime' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(onEditItem).toHaveBeenCalledWith('a1', 'Alpha Prime');
  });
});

describe('ItemPool', () => {
  test('renders pool items', () => {
    renderWithDnd(<ItemPool items={items} onEditItem={vi.fn()} onDeleteItem={vi.fn()} />);
    expect(screen.getByRole('list', { name: 'Unranked items' })).toBeInTheDocument();
    expect(screen.getAllByText(/Alpha|Beta/)).toHaveLength(2);
  });
});
