import AsyncStorage from '@react-native-async-storage/async-storage';

import { CATEGORIES, type Category, type InventoryState, type Item, type Room } from './types';

// AsyncStorage uses native storage on iOS/Android and localStorage in the browser.
const STORAGE_KEY = 'home-inventory/v1';

const DEFAULT_ROOMS = ['Living Room', 'Kitchen', 'Bedroom', 'Bathroom', 'Office', 'Garage'];

export function createId(): string {
  return `${Date.now().toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}

export function initialState(): InventoryState {
  return { rooms: DEFAULT_ROOMS.map((name) => ({ id: createId(), name })), items: [] };
}

export async function loadInventory(): Promise<InventoryState> {
  try {
    const raw = await AsyncStorage.getItem(STORAGE_KEY);
    if (raw == null) return initialState();
    return parseInventory(JSON.parse(raw)) ?? initialState();
  } catch (error) {
    console.warn('Could not load the saved inventory; starting fresh.', error);
    return initialState();
  }
}

export async function saveInventory(state: InventoryState): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (error) {
    console.warn('Could not save the inventory.', error);
  }
}

/** Accepts stored data defensively so a bad record can't crash the app. */
function parseInventory(data: unknown): InventoryState | null {
  if (!isObject(data) || !Array.isArray(data.rooms) || !Array.isArray(data.items)) return null;

  const rooms: Room[] = data.rooms
    .filter(isObject)
    .filter((r) => typeof r.id === 'string' && typeof r.name === 'string')
    .map((r) => ({ id: r.id as string, name: r.name as string }));
  const roomIds = new Set(rooms.map((r) => r.id));

  const items: Item[] = data.items
    .filter(isObject)
    .filter((i) => typeof i.id === 'string' && typeof i.name === 'string')
    .map((i) => {
      const now = new Date().toISOString();
      return {
        id: i.id as string,
        name: i.name as string,
        roomId: typeof i.roomId === 'string' && roomIds.has(i.roomId) ? i.roomId : null,
        category: CATEGORIES.includes(i.category as Category) ? (i.category as Category) : 'Other',
        quantity: typeof i.quantity === 'number' && i.quantity >= 1 ? Math.floor(i.quantity) : 1,
        unitValue: typeof i.unitValue === 'number' && i.unitValue >= 0 ? i.unitValue : null,
        purchaseDate: typeof i.purchaseDate === 'string' ? i.purchaseDate : null,
        brand: typeof i.brand === 'string' ? i.brand : '',
        serialNumber: typeof i.serialNumber === 'string' ? i.serialNumber : '',
        notes: typeof i.notes === 'string' ? i.notes : '',
        createdAt: typeof i.createdAt === 'string' ? i.createdAt : now,
        updatedAt: typeof i.updatedAt === 'string' ? i.updatedAt : now,
      };
    });

  return { rooms, items };
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}
