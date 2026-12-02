import { createContext, use, useEffect, useMemo, useReducer, useState, type ReactNode } from 'react';

import { inventoryReducer } from './reducer';
import { createId, loadInventory, saveInventory } from './storage';
import type { InventoryState, ItemInput } from './types';

type InventoryContextValue = InventoryState & {
  /** False until saved data has been read from storage. */
  ready: boolean;
  addItem: (input: ItemInput) => string;
  updateItem: (id: string, input: ItemInput) => void;
  deleteItem: (id: string) => void;
  addRoom: (name: string) => string;
  renameRoom: (id: string, name: string) => void;
  deleteRoom: (id: string) => void;
};

const InventoryContext = createContext<InventoryContextValue | null>(null);

export function InventoryProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(inventoryReducer, { rooms: [], items: [] });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    loadInventory().then((saved) => {
      if (cancelled) return;
      dispatch({ type: 'hydrate', state: saved });
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  // Save after every change. This also runs once right after loading, which
  // stores the default rooms on first launch so their ids stay stable.
  useEffect(() => {
    if (ready) saveInventory(state);
  }, [state, ready]);

  const value = useMemo<InventoryContextValue>(
    () => ({
      ...state,
      ready,
      addItem: (input) => {
        const now = new Date().toISOString();
        const id = createId();
        dispatch({ type: 'addItem', item: { ...input, id, createdAt: now, updatedAt: now } });
        return id;
      },
      updateItem: (id, input) =>
        dispatch({ type: 'updateItem', id, input, updatedAt: new Date().toISOString() }),
      deleteItem: (id) => dispatch({ type: 'deleteItem', id }),
      addRoom: (name) => {
        const id = createId();
        dispatch({ type: 'addRoom', room: { id, name } });
        return id;
      },
      renameRoom: (id, name) => dispatch({ type: 'renameRoom', id, name }),
      deleteRoom: (id) => dispatch({ type: 'deleteRoom', id }),
    }),
    [state, ready]
  );

  return <InventoryContext value={value}>{children}</InventoryContext>;
}

export function useInventory(): InventoryContextValue {
  const value = use(InventoryContext);
  if (!value) throw new Error('useInventory must be used inside <InventoryProvider>.');
  return value;
}
