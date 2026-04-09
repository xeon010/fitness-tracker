import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSize } from '../constants/theme';

type Props = {
  name: string;
  brand?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingLabel?: string;
  onPress?: () => void;
  onDelete?: () => void;
};

export default function FoodCard({
  name, brand, calories, protein, carbs, fat, servingLabel, onPress, onDelete,
}: Props) {
  return (
    <TouchableOpacity
      style={styles.card}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
    >
      <View style={styles.content}>
        <View style={styles.info}>
          <Text style={styles.name} numberOfLines={1}>{name}</Text>
          {brand ? <Text style={styles.brand} numberOfLines={1}>{brand}</Text> : null}
          {servingLabel ? <Text style={styles.serving}>{servingLabel}</Text> : null}
          <View style={styles.macros}>
            <Text style={[styles.macro, { color: Colors.protein }]}>P: {Math.round(protein)}g</Text>
            <Text style={styles.macroDivider}>|</Text>
            <Text style={[styles.macro, { color: Colors.carbs }]}>C: {Math.round(carbs)}g</Text>
            <Text style={styles.macroDivider}>|</Text>
            <Text style={[styles.macro, { color: Colors.fat }]}>F: {Math.round(fat)}g</Text>
          </View>
        </View>
        <View style={styles.right}>
          <Text style={styles.calories}>{Math.round(calories)}</Text>
          <Text style={styles.calLabel}>kcal</Text>
          {onDelete && (
            <TouchableOpacity onPress={onDelete} style={styles.deleteBtn} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
              <Ionicons name="trash-outline" size={18} color={Colors.danger} />
            </TouchableOpacity>
          )}
        </View>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  content: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  info: {
    flex: 1,
    marginRight: Spacing.md,
  },
  name: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.text,
  },
  brand: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  serving: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  macros: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: Spacing.xs,
  },
  macro: {
    fontSize: FontSize.xs,
    fontWeight: '500',
  },
  macroDivider: {
    fontSize: FontSize.xs,
    color: Colors.border,
    marginHorizontal: 6,
  },
  right: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  calories: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
  },
  calLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  deleteBtn: {
    marginTop: Spacing.sm,
  },
});
