import { router, useLocalSearchParams } from 'expo-router';

import { ItemForm } from '@/components/ItemForm';
import { Button, EmptyState, LoadingView } from '@/components/ui';
import { goBackOr } from '@/lib/navigation';
import { useInventory } from '@/store/inventory';

export default function EditItemScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { items, rooms, ready, updateItem } = useInventory();

  if (!ready) return <LoadingView />;

  const item = items.find((i) => i.id === id);
  if (!item) {
    return (
      <EmptyState
        icon="alert-circle-outline"
        title="Item not found"
        message="It may have been deleted."
        action={<Button label="Back to items" onPress={() => router.replace('/')} />}
      />
    );
  }

  return (
    <ItemForm
      initial={item}
      rooms={rooms}
      submitLabel="Save changes"
      onSubmit={(input) => {
        updateItem(item.id, input);
        goBackOr({ pathname: '/item/[id]', params: { id: item.id } });
      }}
    />
  );
}
