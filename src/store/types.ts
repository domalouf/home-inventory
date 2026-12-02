export const CATEGORIES = [
  'Electronics',
  'Furniture',
  'Appliances',
  'Kitchenware',
  'Clothing',
  'Jewelry',
  'Tools',
  'Books & Media',
  'Sports & Outdoors',
  'Decor',
  'Documents',
  'Other',
] as const;

export type Category = (typeof CATEGORIES)[number];

export type Room = {
  id: string;
  name: string;
};

export type Item = {
  id: string;
  name: string;
  /** null means the item isn't assigned to a room. */
  roomId: string | null;
  category: Category;
  quantity: number;
  /** Value of a single unit, or null if unknown. */
  unitValue: number | null;
  /** ISO date (YYYY-MM-DD), or null if unknown. */
  purchaseDate: string | null;
  brand: string;
  serialNumber: string;
  notes: string;
  createdAt: string;
  updatedAt: string;
};

/** The fields a person edits in the item form. */
export type ItemInput = Omit<Item, 'id' | 'createdAt' | 'updatedAt'>;

export type InventoryState = {
  rooms: Room[];
  items: Item[];
};
