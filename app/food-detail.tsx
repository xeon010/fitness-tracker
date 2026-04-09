import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, TextInput, TouchableOpacity,
  ScrollView, KeyboardAvoidingView, Platform,
} from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Toast from 'react-native-toast-message';
import { useAppStore } from '../store/useAppStore';
import { updateFoodLog, deleteFoodLog } from '../services/db';
import { Colors, Spacing, BorderRadius, FontSize } from '../constants/theme';

export default function FoodDetailScreen() {
  const router = useRouter();
  const { editId } = useLocalSearchParams<{ editId?: string }>();
  const { foodLog, refreshData } = useAppStore();

  const entry = foodLog.find((f) => f.id === Number(editId));

  const [servingG, setServingG] = useState(entry ? String(entry.serving_g) : '100');

  if (!entry) {
    return (
      <View style={styles.centered}>
        <Text style={styles.emptyText}>Food entry not found</Text>
        <TouchableOpacity onPress={() => router.back()}>
          <Text style={styles.linkText}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Original per-100g values (reverse-calculate from the logged values)
  const originalRatio = entry.serving_g > 0 ? 100 / entry.serving_g : 1;
  const per100 = {
    calories: entry.calories * originalRatio,
    protein: entry.protein * originalRatio,
    carbs: entry.carbs * originalRatio,
    fat: entry.fat * originalRatio,
  };

  const newGrams = parseFloat(servingG) || 0;
  const newRatio = newGrams / 100;

  const handleUpdate = async () => {
    await updateFoodLog(entry.id!, {
      serving_g: newGrams,
      serving_label: `${newGrams}g`,
      calories: per100.calories * newRatio,
      protein: per100.protein * newRatio,
      carbs: per100.carbs * newRatio,
      fat: per100.fat * newRatio,
    });
    await refreshData();
    Toast.show({ type: 'success', text1: 'Serving updated!', visibilityTime: 1500 });
    router.back();
  };

  const handleDelete = async () => {
    await deleteFoodLog(entry.id!);
    await refreshData();
    Toast.show({ type: 'success', text1: 'Food removed', visibilityTime: 1500 });
    router.back();
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={{ flex: 1 }}>
      <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
        <Text style={styles.foodName}>{entry.food_name}</Text>
        {entry.brand && <Text style={styles.brand}>{entry.brand}</Text>}
        <Text style={styles.mealLabel}>Meal: {entry.meal}</Text>

        {/* Nutrition per 100g */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Per 100g</Text>
          <View style={styles.nutritionRow}>
            <View style={styles.nutritionBox}>
              <Text style={styles.nutritionValue}>{Math.round(per100.calories)}</Text>
              <Text style={styles.nutritionLabel}>kcal</Text>
            </View>
            <View style={styles.nutritionBox}>
              <Text style={[styles.nutritionValue, { color: Colors.protein }]}>{Math.round(per100.protein)}g</Text>
              <Text style={styles.nutritionLabel}>Protein</Text>
            </View>
            <View style={styles.nutritionBox}>
              <Text style={[styles.nutritionValue, { color: Colors.carbs }]}>{Math.round(per100.carbs)}g</Text>
              <Text style={styles.nutritionLabel}>Carbs</Text>
            </View>
            <View style={styles.nutritionBox}>
              <Text style={[styles.nutritionValue, { color: Colors.fat }]}>{Math.round(per100.fat)}g</Text>
              <Text style={styles.nutritionLabel}>Fat</Text>
            </View>
          </View>
        </View>

        {/* Serving adjustment */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Serving Size</Text>
          <View style={styles.servingRow}>
            <TextInput
              style={styles.servingInput}
              value={servingG}
              onChangeText={setServingG}
              keyboardType="numeric"
              selectTextOnFocus
            />
            <Text style={styles.servingUnit}>grams</Text>
          </View>

          {/* Quick presets */}
          <View style={styles.presets}>
            {[50, 100, 150, 200, 250].map((g) => (
              <TouchableOpacity
                key={g}
                style={[styles.presetBtn, servingG === String(g) && styles.presetActive]}
                onPress={() => setServingG(String(g))}
              >
                <Text style={[styles.presetText, servingG === String(g) && styles.presetTextActive]}>{g}g</Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        {/* Preview */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Nutrition for {servingG}g</Text>
          <View style={styles.nutritionRow}>
            <View style={styles.nutritionBox}>
              <Text style={styles.nutritionValue}>{Math.round(per100.calories * newRatio)}</Text>
              <Text style={styles.nutritionLabel}>kcal</Text>
            </View>
            <View style={styles.nutritionBox}>
              <Text style={[styles.nutritionValue, { color: Colors.protein }]}>{Math.round(per100.protein * newRatio)}g</Text>
              <Text style={styles.nutritionLabel}>Protein</Text>
            </View>
            <View style={styles.nutritionBox}>
              <Text style={[styles.nutritionValue, { color: Colors.carbs }]}>{Math.round(per100.carbs * newRatio)}g</Text>
              <Text style={styles.nutritionLabel}>Carbs</Text>
            </View>
            <View style={styles.nutritionBox}>
              <Text style={[styles.nutritionValue, { color: Colors.fat }]}>{Math.round(per100.fat * newRatio)}g</Text>
              <Text style={styles.nutritionLabel}>Fat</Text>
            </View>
          </View>
        </View>

        {/* Buttons */}
        <TouchableOpacity style={styles.updateBtn} onPress={handleUpdate}>
          <Text style={styles.updateBtnText}>Update Serving</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.deleteBtn} onPress={handleDelete}>
          <Text style={styles.deleteBtnText}>Delete Entry</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
  },
  emptyText: { color: Colors.textSecondary, fontSize: FontSize.lg },
  linkText: { color: Colors.accent, fontSize: FontSize.lg, marginTop: Spacing.md },
  foodName: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.text,
  },
  brand: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  mealLabel: {
    fontSize: FontSize.md,
    color: Colors.accent,
    marginTop: Spacing.xs,
    marginBottom: Spacing.md,
    textTransform: 'capitalize',
  },
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  cardTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
  },
  nutritionRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  nutritionBox: { alignItems: 'center' },
  nutritionValue: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
  },
  nutritionLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  servingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
  },
  servingInput: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.text,
    fontSize: FontSize.xl,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  servingUnit: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
  },
  presets: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginTop: Spacing.sm,
    flexWrap: 'wrap',
  },
  presetBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.surface,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  presetActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  presetText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  presetTextActive: {
    color: Colors.background,
    fontWeight: '600',
  },
  updateBtn: {
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  updateBtnText: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.background,
  },
  deleteBtn: {
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.danger,
  },
  deleteBtnText: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.danger,
  },
});
