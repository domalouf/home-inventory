import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState, type ReactNode } from 'react';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';

import { Button, Content, EmptyState, IconButton, Input, LoadingView } from '@/components/ui';
import { confirm } from '@/lib/confirm';
import { formatMoney } from '@/lib/format';
import { summarize, UNASSIGNED } from '@/lib/inventory';
import { colors } from '@/lib/theme';
import { useInventory } from '@/store/inventory';
import type { Room } from '@/store/types';

export default function RoomsScreen() {
  const { rooms, items, ready, addRoom, renameRoom, deleteRoom } = useInventory();
  const [newName, setNewName] = useState('');
  const [error, setError] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);

  if (!ready) return <LoadingView />;

  const nameTaken = (name: string, exceptId?: string) =>
    rooms.some((room) => room.id !== exceptId && room.name.toLowerCase() === name.toLowerCase());

  const add = () => {
    const name = newName.trim();
    if (!name) return;
    if (nameTaken(name)) {
      setError(`You already have a room called “${name}”.`);
      return;
    }
    addRoom(name);
    setNewName('');
    setError('');
  };

  const remove = async (room: Room) => {
    const count = items.filter((item) => item.roomId === room.id).length;
    const message =
      count === 0
        ? 'This room has no items.'
        : `Its ${count} ${count === 1 ? 'item' : 'items'} will be kept, but won't be in a room.`;
    if (await confirm(`Delete “${room.name}”?`, message)) deleteRoom(room.id);
  };

  const unassigned = items.filter((item) => item.roomId == null);
  const showItems = (roomId: string) => router.navigate({ pathname: '/', params: { room: roomId } });

  return (
    <FlatList
      data={rooms}
      keyExtractor={(room) => room.id}
      contentContainerStyle={styles.list}
      keyboardShouldPersistTaps="handled"
      ListHeaderComponent={
        <Content style={styles.addSection}>
          <View style={styles.addRow}>
            <View style={styles.flex}>
              <Input
                value={newName}
                onChangeText={(text) => {
                  setNewName(text);
                  setError('');
                }}
                placeholder="New room, e.g. Basement"
                onSubmitEditing={add}
                returnKeyType="done"
                accessibilityLabel="New room name"
              />
            </View>
            <Button label="Add" icon="add" onPress={add} disabled={!newName.trim()} />
          </View>
          {error ? <Text style={styles.error}>{error}</Text> : null}
        </Content>
      }
      renderItem={({ item: room }) => {
        const roomItems = items.filter((item) => item.roomId === room.id);
        return (
          <Content>
            {editingId === room.id ? (
              <RenameRow
                room={room}
                isTaken={(name) => nameTaken(name, room.id)}
                onSave={(name) => {
                  renameRoom(room.id, name);
                  setEditingId(null);
                }}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <RoomRow
                name={room.name}
                summary={summarize(roomItems)}
                onPress={() => showItems(room.id)}
                actions={
                  <>
                    <IconButton icon="pencil" label={`Rename ${room.name}`} onPress={() => setEditingId(room.id)} />
                    <IconButton
                      icon="trash-outline"
                      label={`Delete ${room.name}`}
                      color={colors.danger}
                      onPress={() => remove(room)}
                    />
                  </>
                }
              />
            )}
          </Content>
        );
      }}
      ListFooterComponent={
        unassigned.length > 0 ? (
          <Content>
            <RoomRow
              name="No room"
              muted
              summary={summarize(unassigned)}
              onPress={() => showItems(UNASSIGNED)}
            />
          </Content>
        ) : undefined
      }
      ListEmptyComponent={
        <EmptyState icon="home-outline" title="No rooms yet" message="Add the rooms in your home to group your items." />
      }
    />
  );
}

function RoomRow({
  name,
  summary,
  onPress,
  actions,
  muted,
}: {
  name: string;
  summary: { count: number; totalValue: number };
  onPress: () => void;
  actions?: ReactNode;
  muted?: boolean;
}) {
  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`Show items in ${name}`}
        onPress={onPress}
        style={({ pressed }) => [styles.rowMain, pressed && { opacity: 0.6 }]}>
        <Text style={[styles.rowTitle, muted && styles.muted]}>{name}</Text>
        <Text style={styles.rowSubtitle}>
          {summary.count} {summary.count === 1 ? 'item' : 'items'} · {formatMoney(summary.totalValue)}
        </Text>
      </Pressable>
      {actions}
      <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
    </View>
  );
}

function RenameRow({
  room,
  isTaken,
  onSave,
  onCancel,
}: {
  room: Room;
  isTaken: (name: string) => boolean;
  onSave: (name: string) => void;
  onCancel: () => void;
}) {
  const [name, setName] = useState(room.name);
  const trimmed = name.trim();
  const taken = trimmed !== '' && isTaken(trimmed);
  const save = () => {
    if (trimmed && !taken) onSave(trimmed);
  };
  return (
    <View style={[styles.row, styles.renameRow]}>
      <View style={styles.flex}>
        <Input
          value={name}
          onChangeText={setName}
          autoFocus
          selectTextOnFocus
          onSubmitEditing={save}
          invalid={taken}
          accessibilityLabel={`New name for ${room.name}`}
        />
        {taken ? <Text style={styles.error}>That name is already used.</Text> : null}
      </View>
      <IconButton icon="checkmark" label="Save room name" color={colors.primary} onPress={save} />
      <IconButton icon="close" label="Cancel rename" onPress={onCancel} />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  list: {
    padding: 16,
    paddingBottom: 48,
  },
  addSection: {
    marginBottom: 16,
    gap: 6,
  },
  addRow: {
    flexDirection: 'row',
    gap: 8,
    alignItems: 'center',
  },
  error: {
    color: colors.danger,
    fontSize: 13,
    marginTop: 4,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: colors.surface,
    borderRadius: 12,
    paddingVertical: 10,
    paddingHorizontal: 14,
    marginBottom: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  renameRow: {
    alignItems: 'flex-start',
  },
  rowMain: {
    flex: 1,
    gap: 2,
    paddingVertical: 2,
  },
  rowTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: colors.text,
  },
  muted: {
    color: colors.textMuted,
    fontStyle: 'italic',
  },
  rowSubtitle: {
    fontSize: 13,
    color: colors.textMuted,
  },
});
