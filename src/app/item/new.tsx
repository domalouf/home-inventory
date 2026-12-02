import { useLocalSearchParams } from 'expo-router';

import { EMPTY_ITEM, ItemForm } from '@/components/ItemForm';
import { LoadingView } from '@/components/ui';
import { goBackOr } from '@/lib/navigation';
import { useInventory } from '@/store/inventory';

export default function NewItemScreen() {
  const { rooms, ready, addItem } = useInventory();
  // Opened from a filtered list, the new item starts in that room.
  const { room } = useLocalSearchParams<{ room?: string }>();

  if (!ready) return <LoadingView />;

  const roomId = rooms.some((r) => r.id === room) ? room! : null;

  return (
    <ItemForm
      initial={{ ...EMPTY_ITEM, roomId }}
      rooms={rooms}
      submitLabel="Add item"
      onSubmit={(input) => {
        addItem(input);
        goBackOr('/');
      }}
    />
  );
}
