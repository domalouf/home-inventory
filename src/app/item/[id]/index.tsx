import { router, Stack, useLocalSearchParams } from 'expo-router';
import { ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Content, EmptyState, LoadingView } from '@/components/ui';
import { confirm } from '@/lib/confirm';
import { formatDate, formatMoney } from '@/lib/format';
import { itemTotal, roomName } from '@/lib/inventory';
import { goBackOr } from '@/lib/navigation';
import { colors } from '@/lib/theme';
import { useInventory } from '@/store/inventory';

export default function ItemDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { items, rooms, ready, deleteItem } = useInventory();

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

  const remove = async () => {
    if (await confirm(`Delete “${item.name}”?`, 'This can’t be undone.')) {
      deleteItem(item.id);
      goBackOr('/');
    }
  };

  const details: [string, string][] = [
    ['Room', roomName(rooms, item.roomId)],
    ['Category', item.category],
    ['Quantity', String(item.quantity)],
    ['Value each', item.unitValue == null ? 'Not set' : formatMoney(item.unitValue)],
    ['Purchase date', item.purchaseDate ? formatDate(item.purchaseDate) : 'Not set'],
    ['Brand / model', item.brand || 'Not set'],
    ['Serial number', item.serialNumber || 'Not set'],
  ];

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <Stack.Screen options={{ title: item.name }} />
      <Content style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.name}>{item.name}</Text>
          <Text style={styles.total}>{item.unitValue == null ? 'No value set' : formatMoney(itemTotal(item))}</Text>
          {item.quantity > 1 && item.unitValue != null && (
            <Text style={styles.muted}>
              {item.quantity} × {formatMoney(item.unitValue)}
            </Text>
          )}
        </View>

        <View style={styles.card}>
          {details.map(([label, value], index) => (
            <View key={label} style={[styles.detailRow, index > 0 && styles.divider]}>
              <Text style={styles.detailLabel}>{label}</Text>
              <Text style={[styles.detailValue, value === 'Not set' && styles.muted]} selectable>
                {value}
              </Text>
            </View>
          ))}
        </View>

        {item.notes ? (
          <View style={styles.card}>
            <Text style={[styles.detailLabel, styles.notesLabel]}>Notes</Text>
            <Text style={styles.notes} selectable>
              {item.notes}
            </Text>
          </View>
        ) : null}

        <Text style={styles.timestamps}>
          Added {new Date(item.createdAt).toLocaleDateString()}
          {item.updatedAt !== item.createdAt && ` · Updated ${new Date(item.updatedAt).toLocaleDateString()}`}
        </Text>

        <View style={styles.actions}>
          <View style={styles.flex}>
            <Button
              label="Edit"
              icon="pencil"
              variant="secondary"
              onPress={() => router.push({ pathname: '/item/[id]/edit', params: { id: item.id } })}
            />
          </View>
          <View style={styles.flex}>
            <Button label="Delete" icon="trash-outline" variant="danger" onPress={remove} />
          </View>
        </View>
      </Content>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  scroll: {
    padding: 16,
    paddingBottom: 48,
  },
  content: {
    gap: 16,
  },
  header: {
    gap: 4,
    paddingVertical: 8,
  },
  name: {
    fontSize: 24,
    fontWeight: '700',
    color: colors.text,
  },
  total: {
    fontSize: 20,
    fontWeight: '600',
    color: colors.primary,
  },
  muted: {
    color: colors.textMuted,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 16,
    paddingVertical: 12,
  },
  divider: {
    borderTopWidth: StyleSheet.hairlineWidth,
    borderTopColor: colors.border,
  },
  detailLabel: {
    fontSize: 15,
    color: colors.textMuted,
  },
  notesLabel: {
    paddingTop: 10,
  },
  detailValue: {
    fontSize: 15,
    color: colors.text,
    fontWeight: '500',
    flexShrink: 1,
    textAlign: 'right',
  },
  notes: {
    fontSize: 15,
    color: colors.text,
    lineHeight: 22,
    paddingTop: 6,
    paddingBottom: 12,
  },
  timestamps: {
    fontSize: 13,
    color: colors.textMuted,
    textAlign: 'center',
  },
  actions: {
    flexDirection: 'row',
    gap: 12,
  },
});
