import Ionicons from '@expo/vector-icons/Ionicons';
import { router, useLocalSearchParams, type Href } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Chip, Content, EmptyState, Input, LoadingView } from '@/components/ui';
import { formatMoney } from '@/lib/format';
import {
  filterItems,
  itemTotal,
  roomName,
  SORT_LABELS,
  sortItems,
  summarize,
  UNASSIGNED,
  type SortKey,
} from '@/lib/inventory';
import { colors } from '@/lib/theme';
import { useInventory } from '@/store/inventory';
import type { Item } from '@/store/types';

const SORT_ORDER: SortKey[] = ['name', 'value', 'newest'];

export default function ItemsScreen() {
  const { items, rooms, ready } = useInventory();
  // The room filter lives in the URL (?room=...) so the Rooms tab can link to it
  // and a filtered list can be bookmarked on the web.
  const { room } = useLocalSearchParams<{ room?: string }>();
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState<SortKey>('name');

  const roomFilter = room === UNASSIGNED || rooms.some((r) => r.id === room) ? room : undefined;
  const visible = useMemo(
    () => sortItems(filterItems(items, rooms, { query, room: roomFilter }), sort),
    [items, rooms, query, roomFilter, sort]
  );
  const summary = summarize(visible);
  const hasUnassigned = items.some((item) => item.roomId == null);

  if (!ready) return <LoadingView />;

  const addHref: Href =
    roomFilter && roomFilter !== UNASSIGNED ? { pathname: '/item/new', params: { room: roomFilter } } : '/item/new';
  const setRoomFilter = (value: string | undefined) => router.setParams({ room: value });
  const isFiltered = query.trim() !== '' || roomFilter != null;

  return (
    <View style={styles.screen}>
      <View style={styles.toolbarOuter}>
        <Content style={styles.toolbar}>
          <View style={styles.searchRow}>
            <Ionicons name="search" size={18} color={colors.textMuted} style={styles.searchIcon} />
            <Input
              value={query}
              onChangeText={setQuery}
              placeholder="Search name, brand, serial, notes…"
              style={styles.search}
              returnKeyType="search"
              autoCorrect={false}
              accessibilityLabel="Search items"
            />
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.chips}>
            <Chip label="All rooms" selected={roomFilter == null} onPress={() => setRoomFilter(undefined)} />
            {rooms.map((r) => (
              <Chip key={r.id} label={r.name} selected={roomFilter === r.id} onPress={() => setRoomFilter(r.id)} />
            ))}
            {hasUnassigned && (
              <Chip label="No room" selected={roomFilter === UNASSIGNED} onPress={() => setRoomFilter(UNASSIGNED)} />
            )}
          </ScrollView>
        </Content>
      </View>

      <FlatList
        data={visible}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.list}
        keyboardShouldPersistTaps="handled"
        ListHeaderComponent={
          items.length > 0 ? (
            <Content style={styles.summaryRow}>
              <Text style={styles.summaryText}>
                {summary.count} {summary.count === 1 ? 'item' : 'items'} · {formatMoney(summary.totalValue)}
              </Text>
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={`Sort by ${SORT_LABELS[sort]}. Tap to change.`}
                onPress={() => setSort(SORT_ORDER[(SORT_ORDER.indexOf(sort) + 1) % SORT_ORDER.length])}
                style={styles.sortButton}>
                <Ionicons name="swap-vertical" size={16} color={colors.primary} />
                <Text style={styles.sortLabel}>{SORT_LABELS[sort]}</Text>
              </Pressable>
            </Content>
          ) : undefined
        }
        renderItem={({ item }) => (
          <Content>
            <ItemRow item={item} room={roomName(rooms, item.roomId)} />
          </Content>
        )}
        ListEmptyComponent={
          items.length === 0 ? (
            <EmptyState
              icon="cube-outline"
              title="No items yet"
              message="Add the things you own so you have a record for insurance, moving or warranties."
              action={<Button label="Add your first item" icon="add" onPress={() => router.push(addHref)} />}
            />
          ) : (
            <EmptyState
              icon="search"
              title="No matching items"
              message={isFiltered ? 'Try a different search or room.' : ''}
            />
          )
        }
      />

      {items.length > 0 && (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Add item"
          onPress={() => router.push(addHref)}
          style={({ pressed }) => [styles.fab, pressed && { opacity: 0.85 }]}>
          <Ionicons name="add" size={30} color="#FFFFFF" />
        </Pressable>
      )}
    </View>
  );
}

function ItemRow({ item, room }: { item: Item; room: string }) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => router.push({ pathname: '/item/[id]', params: { id: item.id } })}
      style={({ pressed }) => [styles.row, pressed && { backgroundColor: colors.primarySoft }]}>
      <View style={styles.rowMain}>
        <Text style={styles.rowTitle} numberOfLines={1}>
          {item.name}
        </Text>
        <Text style={styles.rowSubtitle} numberOfLines={1}>
          {room} · {item.category}
        </Text>
      </View>
      <View style={styles.rowSide}>
        <Text style={styles.rowValue}>{item.unitValue == null ? '—' : formatMoney(itemTotal(item))}</Text>
        {item.quantity > 1 && <Text style={styles.rowQuantity}>× {item.quantity}</Text>}
      </View>
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
  },
  toolbarOuter: {
    paddingHorizontal: 16,
    paddingTop: 12,
  },
  toolbar: {
    gap: 10,
  },
  searchRow: {
    justifyContent: 'center',
  },
  searchIcon: {
    position: 'absolute',
    left: 12,
    zIndex: 1,
  },
  search: {
    paddingLeft: 38,
  },
  chips: {
    gap: 8,
    paddingBottom: 4,
  },
  list: {
    paddingHorizontal: 16,
    paddingBottom: 96,
    flexGrow: 1,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 10,
  },
  summaryText: {
    fontSize: 14,
    color: colors.textMuted,
    fontWeight: '600',
  },
  sortButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingVertical: 4,
    paddingHorizontal: 8,
  },
  sortLabel: {
    color: colors.primary,
    fontWeight: '600',
    fontSize: 14,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  rowMain: {
    flex: 1,
    gap: 2,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  rowSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
  },
  rowSide: {
    alignItems: 'flex-end',
  },
  rowValue: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.text,
  },
  rowQuantity: {
    fontSize: 12,
    color: colors.textMuted,
  },
  fab: {
    position: 'absolute',
    right: 20,
    bottom: 20,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
    elevation: 4,
  },
});
