import React, { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import FoodCard from './FoodCard';
import { Colors, Spacing, BorderRadius, FontSize } from '../constants/theme';

type FoodLogItem = {
  id?: number;
  food_name: string;
  brand?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  serving_g: number;
  serving_label?: string;
};

type Props = {
  title: string;
  items: FoodLogItem[];
  totalCalories: number;
  onAddPress: () => void;
  onDeleteItem: (id: number) => void;
  onEditItem: (item: FoodLogItem) => void;
};

const MEAL_ICONS: Record<string, keyof typeof Ionicons.glyphMap> = {
  Breakfast: 'sunny',
  Lunch: 'restaurant',
  Dinner: 'moon',
  Snacks: 'cafe',
};

export default function MealSection({ title, items, totalCalories, onAddPress, onDeleteItem, onEditItem }: Props) {
  const [expanded, setExpanded] = useState(true);
  const icon = MEAL_ICONS[title] || 'restaurant';

  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.header} onPress={() => setExpanded(!expanded)} activeOpacity={0.7}>
        <View style={styles.headerLeft}>
          <Ionicons name={icon} size={20} color={Colors.accent} />
          <Text style={styles.title}>{title}</Text>
        </View>
        <View style={styles.headerRight}>
          <Text style={styles.totalCal}>{Math.round(totalCalories)} kcal</Text>
          <Ionicons
            name={expanded ? 'chevron-up' : 'chevron-down'}
            size={20}
            color={Colors.textSecondary}
          />
        </View>
      </TouchableOpacity>

      {expanded && (
        <View style={styles.body}>
          {items.map((item) => (
            <FoodCard
              key={item.id}
              name={item.food_name}
              brand={item.brand}
              calories={item.calories}
              protein={item.protein}
              carbs={item.carbs}
              fat={item.fat}
              servingLabel={item.serving_label || `${Math.round(item.serving_g)}g`}
              onPress={() => onEditItem(item)}
              onDelete={() => item.id != null && onDeleteItem(item.id)}
            />
          ))}
          <TouchableOpacity style={styles.addButton} onPress={onAddPress}>
            <Ionicons name="add-circle" size={20} color={Colors.accent} />
            <Text style={styles.addText}>Add Food</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    marginBottom: Spacing.md,
    overflow: 'hidden',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: Spacing.md,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  title: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.text,
  },
  totalCal: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  body: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.md,
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: Spacing.sm,
    gap: Spacing.xs,
  },
  addText: {
    fontSize: FontSize.md,
    color: Colors.accent,
    fontWeight: '600',
  },
});
