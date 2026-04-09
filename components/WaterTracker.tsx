import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Spacing, BorderRadius, FontSize } from '../constants/theme';

type Props = {
  glasses: number;
  goal: number;
  onAdd: () => void;
  onRemove: () => void;
};

export default function WaterTracker({ glasses, goal, onAdd, onRemove }: Props) {
  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerLeft}>
          <Ionicons name="water" size={20} color="#4FC3F7" />
          <Text style={styles.title}>Water</Text>
        </View>
        <Text style={styles.count}>{glasses} / {goal} glasses</Text>
      </View>

      <View style={styles.dropsRow}>
        {Array.from({ length: goal }).map((_, i) => (
          <Ionicons
            key={i}
            name={i < glasses ? 'water' : 'water-outline'}
            size={22}
            color={i < glasses ? '#4FC3F7' : Colors.border}
            style={styles.drop}
          />
        ))}
      </View>

      <View style={styles.buttons}>
        <TouchableOpacity
          style={[styles.btn, glasses <= 0 && styles.btnDisabled]}
          onPress={onRemove}
          disabled={glasses <= 0}
        >
          <Ionicons name="remove" size={20} color={glasses > 0 ? Colors.text : Colors.border} />
        </TouchableOpacity>
        <TouchableOpacity style={[styles.btn, styles.addBtn]} onPress={onAdd}>
          <Ionicons name="add" size={20} color={Colors.background} />
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: Spacing.sm,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.text,
  },
  count: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  dropsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: Spacing.xs,
    marginBottom: Spacing.sm,
  },
  drop: {
    marginRight: 2,
  },
  buttons: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  btn: {
    width: 40,
    height: 40,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  btnDisabled: {
    opacity: 0.4,
  },
  addBtn: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
});
