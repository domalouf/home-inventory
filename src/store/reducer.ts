import type { InventoryState, Item, ItemInput, Room } from './types';

export type InventoryAction =
  | { type: 'hydrate'; state: InventoryState }
  | { type: 'addItem'; item: Item }
  | { type: 'updateItem'; id: string; input: ItemInput; updatedAt: string }
  | { type: 'deleteItem'; id: string }
  | { type: 'addRoom'; room: Room }
  | { type: 'renameRoom'; id: string; name: string }
  | { type: 'deleteRoom'; id: string };

export function inventoryReducer(state: InventoryState, action: InventoryAction): InventoryState {
  switch (action.type) {
    case 'hydrate':
      return action.state;
    case 'addItem':
      return { ...state, items: [...state.items, action.item] };
    case 'updateItem':
      return {
        ...state,
        items: state.items.map((item) =>
          item.id === action.id ? { ...item, ...action.input, updatedAt: action.updatedAt } : item
        ),
      };
    case 'deleteItem':
      return { ...state, items: state.items.filter((item) => item.id !== action.id) };
    case 'addRoom':
      return { ...state, rooms: [...state.rooms, action.room] };
    case 'renameRoom':
      return {
        ...state,
        rooms: state.rooms.map((room) => (room.id === action.id ? { ...room, name: action.name } : room)),
      };
    case 'deleteRoom':
      // Items in a deleted room are kept, just unassigned.
      return {
        rooms: state.rooms.filter((room) => room.id !== action.id),
        items: state.items.map((item) => (item.roomId === action.id ? { ...item, roomId: null } : item)),
      };
  }
}
