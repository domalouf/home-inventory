import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

import { Button, Chip, Content, Field, IconButton, Input } from '@/components/ui';
import { isValidIsoDate, parseMoney } from '@/lib/format';
import { colors } from '@/lib/theme';
import { CATEGORIES, type Category, type ItemInput, type Room } from '@/store/types';

type Draft = {
  name: string;
  roomId: string | null;
  category: Category;
  quantity: string;
  unitValue: string;
  purchaseDate: string;
  brand: string;
  serialNumber: string;
  notes: string;
};

type Errors = Partial<Record<'name' | 'quantity' | 'unitValue' | 'purchaseDate', string>>;

export const EMPTY_ITEM: ItemInput = {
  name: '',
  roomId: null,
  category: 'Other',
  quantity: 1,
  unitValue: null,
  purchaseDate: null,
  brand: '',
  serialNumber: '',
  notes: '',
};

function toDraft(item: ItemInput): Draft {
  return {
    ...item,
    quantity: String(item.quantity),
    unitValue: item.unitValue == null ? '' : String(item.unitValue),
    purchaseDate: item.purchaseDate ?? '',
  };
}

function validate(draft: Draft): { input?: ItemInput; errors: Errors } {
  const errors: Errors = {};
  const name = draft.name.trim();
  if (!name) errors.name = 'Give the item a name.';

  const quantity = Number(draft.quantity);
  if (!Number.isInteger(quantity) || quantity < 1) errors.quantity = 'Enter a whole number of 1 or more.';

  const unitValue = parseMoney(draft.unitValue);
  if (Number.isNaN(unitValue)) errors.unitValue = 'Enter an amount like 249.99.';

  const purchaseDate = draft.purchaseDate.trim();
  if (purchaseDate && !isValidIsoDate(purchaseDate)) errors.purchaseDate = 'Use the format YYYY-MM-DD.';

  if (Object.keys(errors).length > 0) return { errors };
  return {
    errors,
    input: {
      name,
      roomId: draft.roomId,
      category: draft.category,
      quantity,
      unitValue,
      purchaseDate: purchaseDate || null,
      brand: draft.brand.trim(),
      serialNumber: draft.serialNumber.trim(),
      notes: draft.notes.trim(),
    },
  };
}

export function ItemForm({
  initial,
  rooms,
  submitLabel,
  onSubmit,
}: {
  initial: ItemInput;
  rooms: Room[];
  submitLabel: string;
  onSubmit: (input: ItemInput) => void;
}) {
  const [draft, setDraft] = useState(() => toDraft(initial));
  const [errors, setErrors] = useState<Errors>({});

  const set = <K extends keyof Draft>(key: K, value: Draft[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const stepQuantity = (delta: number) => {
    const current = Number.parseInt(draft.quantity, 10);
    set('quantity', String(Math.max(1, (Number.isNaN(current) ? 1 : current) + delta)));
  };

  const submit = () => {
    const result = validate(draft);
    setErrors(result.errors);
    if (result.input) onSubmit(result.input);
  };

  return (
    <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.scroll}>
        <Content style={styles.form}>
          <Field label="Name *" error={errors.name}>
            <Input
              value={draft.name}
              onChangeText={(text) => set('name', text)}
              placeholder="e.g. Living room TV"
              invalid={!!errors.name}
              autoFocus={Platform.OS === 'web'}
              returnKeyType="next"
            />
          </Field>

          <Field label="Room">
            <View style={styles.chips}>
              <Chip label="No room" selected={draft.roomId == null} onPress={() => set('roomId', null)} />
              {rooms.map((room) => (
                <Chip
                  key={room.id}
                  label={room.name}
                  selected={draft.roomId === room.id}
                  onPress={() => set('roomId', room.id)}
                />
              ))}
            </View>
          </Field>

          <Field label="Category">
            <View style={styles.chips}>
              {CATEGORIES.map((category) => (
                <Chip
                  key={category}
                  label={category}
                  selected={draft.category === category}
                  onPress={() => set('category', category)}
                />
              ))}
            </View>
          </Field>

          <View style={styles.row}>
            <View style={styles.flex}>
              <Field label="Quantity" error={errors.quantity}>
                <View style={styles.stepper}>
                  <IconButton icon="remove-circle-outline" label="Decrease quantity" onPress={() => stepQuantity(-1)} />
                  <Input
                    value={draft.quantity}
                    onChangeText={(text) => set('quantity', text.replace(/[^0-9]/g, ''))}
                    keyboardType="number-pad"
                    invalid={!!errors.quantity}
                    style={styles.quantityInput}
                    accessibilityLabel="Quantity"
                  />
                  <IconButton icon="add-circle-outline" label="Increase quantity" onPress={() => stepQuantity(1)} />
                </View>
              </Field>
            </View>
            <View style={styles.flex}>
              <Field label="Value each ($)" error={errors.unitValue}>
                <Input
                  value={draft.unitValue}
                  onChangeText={(text) => set('unitValue', text)}
                  keyboardType="decimal-pad"
                  placeholder="0.00"
                  invalid={!!errors.unitValue}
                />
              </Field>
            </View>
          </View>

          <Field label="Purchase date" error={errors.purchaseDate}>
            <Input
              value={draft.purchaseDate}
              onChangeText={(text) => set('purchaseDate', text)}
              placeholder="YYYY-MM-DD"
              keyboardType="numbers-and-punctuation"
              autoCorrect={false}
              invalid={!!errors.purchaseDate}
            />
          </Field>

          <Field label="Brand / model">
            <Input value={draft.brand} onChangeText={(text) => set('brand', text)} placeholder="e.g. Sony Bravia 55″" />
          </Field>

          <Field label="Serial number">
            <Input
              value={draft.serialNumber}
              onChangeText={(text) => set('serialNumber', text)}
              autoCapitalize="characters"
              autoCorrect={false}
            />
          </Field>

          <Field label="Notes">
            <Input
              value={draft.notes}
              onChangeText={(text) => set('notes', text)}
              placeholder="Warranty, where the receipt is, condition…"
              multiline
            />
          </Field>

          {Object.keys(errors).length > 0 && <Text style={styles.summaryError}>Fix the highlighted fields to save.</Text>}
          <Button label={submitLabel} icon="checkmark" onPress={submit} />
        </Content>
      </ScrollView>
    </KeyboardAvoidingView>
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
  form: {
    gap: 20,
  },
  chips: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  row: {
    flexDirection: 'row',
    gap: 16,
  },
  stepper: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  quantityInput: {
    flex: 1,
    textAlign: 'center',
    minWidth: 48,
  },
  summaryError: {
    color: colors.danger,
    fontSize: 14,
    textAlign: 'center',
  },
});
