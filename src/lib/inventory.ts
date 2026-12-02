import type { Item, Room } from '@/store/types';

export type SortKey = 'name' | 'value' | 'newest';

export const SORT_LABELS: Record<SortKey, string> = {
  name: 'Name',
  value: 'Value',
  newest: 'Newest',
};

/** Room filter: a room id, 'unassigned' for items without a room, or undefined for all. */
export type RoomFilter = string | undefined;
export const UNASSIGNED = 'unassigned';

export function itemTotal(item: Item): number {
  return (item.unitValue ?? 0) * item.quantity;
}

export function summarize(items: Item[]): { count: number; totalValue: number } {
  return {
    count: items.reduce((sum, item) => sum + item.quantity, 0),
    totalValue: items.reduce((sum, item) => sum + itemTotal(item), 0),
  };
}

export function roomName(rooms: Room[], roomId: string | null): string {
  if (roomId == null) return 'No room';
  return rooms.find((room) => room.id === roomId)?.name ?? 'No room';
}

export function filterItems(
  items: Item[],
  rooms: Room[],
  { query, room }: { query: string; room: RoomFilter }
): Item[] {
  const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
  return items.filter((item) => {
    if (room === UNASSIGNED ? item.roomId != null : room != null && item.roomId !== room) return false;
    if (terms.length === 0) return true;
    const haystack = [item.name, item.brand, item.serialNumber, item.notes, item.category, roomName(rooms, item.roomId)]
      .join(' ')
      .toLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

export function sortItems(items: Item[], sort: SortKey): Item[] {
  const sorted = [...items];
  switch (sort) {
    case 'name':
      return sorted.sort((a, b) => a.name.localeCompare(b.name));
    case 'value':
      return sorted.sort((a, b) => itemTotal(b) - itemTotal(a) || a.name.localeCompare(b.name));
    case 'newest':
      return sorted.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}
