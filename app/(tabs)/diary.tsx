import React, { useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  FlatList, ActivityIndicator, Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useLocalSearchParams, useRouter } from 'expo-router';
import Toast from 'react-native-toast-message';
import { useAppStore } from '../../store/useAppStore';
import { searchByText, NutritionItem } from '../../services/foodService';
import { addFoodLog, deleteFoodLog, addCustomFood } from '../../services/db';
import MealSection from '../../components/MealSection';
import { Colors, Spacing, BorderRadius, FontSize } from '../../constants/theme';

const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'] as const;

export default function DiaryScreen() {
  const router = useRouter();
  const params = useLocalSearchParams<{ meal?: string }>();
  const { selectedDate, foodLog, refreshData } = useAppStore();

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<NutritionItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [selectedMeal, setSelectedMeal] = useState<string>(params.meal || 'breakfast');
  const [showServingModal, setShowServingModal] = useState(false);
  const [selectedFood, setSelectedFood] = useState<NutritionItem | null>(null);
  const [servingGrams, setServingGrams] = useState('100');
  const [showCustomForm, setShowCustomForm] = useState(false);

  // Custom food form state
  const [customName, setCustomName] = useState('');
  const [customBrand, setCustomBrand] = useState('');
  const [customCalories, setCustomCalories] = useState('');
  const [customProtein, setCustomProtein] = useState('');
  const [customCarbs, setCustomCarbs] = useState('');
  const [customFat, setCustomFat] = useState('');
  const [customServing, setCustomServing] = useState('100');

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    try {
      const results = await searchByText(searchQuery.trim());
      setSearchResults(results);
    } catch {
      setSearchResults([]);
    }
    setIsSearching(false);
  }, [searchQuery]);

  const handleSelectFood = (food: NutritionItem) => {
    setSelectedFood(food);
    setServingGrams(food.servingSize ? String(food.servingSize) : '100');
    setShowServingModal(true);
  };

  const handleAddToMeal = async () => {
    if (!selectedFood) return;
    const grams = parseFloat(servingGrams) || 100;
    const ratio = grams / 100;

    await addFoodLog({
      date: selectedDate,
      meal: selectedMeal,
      food_name: selectedFood.name,
      brand: selectedFood.brand,
      calories: selectedFood.calories * ratio,
      protein: selectedFood.protein * ratio,
      carbs: selectedFood.carbs * ratio,
      fat: selectedFood.fat * ratio,
      serving_g: grams,
      serving_label: `${grams}g`,
      barcode: selectedFood.barcode,
      source: selectedFood.source,
    });

    setShowServingModal(false);
    setSelectedFood(null);
    setSearchQuery('');
    setSearchResults([]);
    await refreshData();
    Toast.show({ type: 'success', text1: 'Food added!', text2: `${selectedFood.name} added to ${selectedMeal}`, visibilityTime: 2000 });
  };

  const handleDeleteFood = async (id: number) => {
    await deleteFoodLog(id);
    await refreshData();
    Toast.show({ type: 'success', text1: 'Food removed', visibilityTime: 1500 });
  };

  const handleSaveCustomFood = async () => {
    if (!customName.trim()) return;
    const food = {
      name: customName.trim(),
      brand: customBrand.trim() || undefined,
      calories: parseFloat(customCalories) || 0,
      protein: parseFloat(customProtein) || 0,
      carbs: parseFloat(customCarbs) || 0,
      fat: parseFloat(customFat) || 0,
      serving_g: parseFloat(customServing) || 100,
      serving_label: `${customServing || '100'}g`,
    };

    await addCustomFood(food);
    const grams = parseFloat(customServing) || 100;
    await addFoodLog({
      date: selectedDate,
      meal: selectedMeal,
      food_name: food.name,
      brand: food.brand,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      serving_g: grams,
      serving_label: `${grams}g`,
      source: 'custom',
    });

    setShowCustomForm(false);
    resetCustomForm();
    await refreshData();
    Toast.show({ type: 'success', text1: 'Custom food added!', visibilityTime: 2000 });
  };

  const resetCustomForm = () => {
    setCustomName('');
    setCustomBrand('');
    setCustomCalories('');
    setCustomProtein('');
    setCustomCarbs('');
    setCustomFat('');
    setCustomServing('100');
  };

  const getMealItems = (meal: string) =>
    foodLog.filter((f) => f.meal.toLowerCase() === meal.toLowerCase());

  const getMealCalories = (meal: string) =>
    getMealItems(meal).reduce((sum, f) => sum + f.calories, 0);

  return (
    <View style={styles.screen}>
      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <View style={styles.searchBar}>
          <Ionicons name="search" size={20} color={Colors.textSecondary} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search foods..."
            placeholderTextColor={Colors.textSecondary}
            value={searchQuery}
            onChangeText={setSearchQuery}
            onSubmitEditing={handleSearch}
            returnKeyType="search"
          />
          {searchQuery.length > 0 && (
            <TouchableOpacity onPress={() => { setSearchQuery(''); setSearchResults([]); }}>
              <Ionicons name="close-circle" size={20} color={Colors.textSecondary} />
            </TouchableOpacity>
          )}
        </View>

        {/* Meal Picker */}
        <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.mealPicker}>
          {MEALS.map((m) => (
            <TouchableOpacity
              key={m}
              style={[styles.mealChip, selectedMeal === m.toLowerCase() && styles.mealChipActive]}
              onPress={() => setSelectedMeal(m.toLowerCase())}
            >
              <Text style={[styles.mealChipText, selectedMeal === m.toLowerCase() && styles.mealChipTextActive]}>
                {m}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Search Results or Diary */}
      {searchResults.length > 0 || isSearching ? (
        <View style={styles.resultsContainer}>
          {isSearching ? (
            <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 40 }} />
          ) : (
            <FlatList
              data={searchResults}
              keyExtractor={(item) => item.id}
              renderItem={({ item }) => (
                <TouchableOpacity style={styles.resultItem} onPress={() => handleSelectFood(item)}>
                  <View style={styles.resultInfo}>
                    <Text style={styles.resultName} numberOfLines={1}>{item.name}</Text>
                    {item.brand && <Text style={styles.resultBrand} numberOfLines={1}>{item.brand}</Text>}
                    <Text style={styles.resultMacros}>
                      P: {Math.round(item.protein)}g | C: {Math.round(item.carbs)}g | F: {Math.round(item.fat)}g
                    </Text>
                  </View>
                  <View style={styles.resultCalories}>
                    <Text style={styles.resultCalNum}>{Math.round(item.calories)}</Text>
                    <Text style={styles.resultCalLabel}>kcal/100g</Text>
                  </View>
                </TouchableOpacity>
              )}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No results found</Text>
              }
            />
          )}
        </View>
      ) : (
        <ScrollView style={styles.diaryScroll} contentContainerStyle={styles.diaryContent}>
          {MEALS.map((meal) => (
            <MealSection
              key={meal}
              title={meal}
              items={getMealItems(meal)}
              totalCalories={getMealCalories(meal)}
              onAddPress={() => { setSelectedMeal(meal.toLowerCase()); }}
              onDeleteItem={handleDeleteFood}
              onEditItem={(item) => router.push({ pathname: '/food-detail', params: { editId: String(item.id) } })}
            />
          ))}

          {/* Action Buttons */}
          <TouchableOpacity style={styles.actionBtn} onPress={() => setShowCustomForm(true)}>
            <Ionicons name="create" size={20} color={Colors.accent} />
            <Text style={styles.actionBtnText}>Create Custom Food</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.actionBtn} onPress={() => router.push('/add-recipe')}>
            <Ionicons name="restaurant" size={20} color={Colors.accent} />
            <Text style={styles.actionBtnText}>Create Recipe</Text>
          </TouchableOpacity>

          <View style={{ height: 40 }} />
        </ScrollView>
      )}

      {/* Serving Size Modal */}
      <Modal visible={showServingModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add to {selectedMeal}</Text>
            {selectedFood && (
              <>
                <Text style={styles.modalFoodName}>{selectedFood.name}</Text>
                {selectedFood.brand && <Text style={styles.modalBrand}>{selectedFood.brand}</Text>}

                <View style={styles.servingRow}>
                  <Text style={styles.servingLabel}>Serving size (g):</Text>
                  <TextInput
                    style={styles.servingInput}
                    value={servingGrams}
                    onChangeText={setServingGrams}
                    keyboardType="numeric"
                    selectTextOnFocus
                  />
                </View>

                {selectedFood.servingLabel && (
                  <TouchableOpacity
                    style={styles.servingPreset}
                    onPress={() => setServingGrams(String(selectedFood.servingSize || 100))}
                  >
                    <Text style={styles.servingPresetText}>
                      1 serving ({selectedFood.servingLabel})
                    </Text>
                  </TouchableOpacity>
                )}

                <View style={styles.nutritionPreview}>
                  <Text style={styles.previewTitle}>Nutrition for {servingGrams}g:</Text>
                  <Text style={styles.previewItem}>
                    Calories: {Math.round(selectedFood.calories * (parseFloat(servingGrams) || 0) / 100)}
                  </Text>
                  <Text style={[styles.previewItem, { color: Colors.protein }]}>
                    Protein: {Math.round(selectedFood.protein * (parseFloat(servingGrams) || 0) / 100)}g
                  </Text>
                  <Text style={[styles.previewItem, { color: Colors.carbs }]}>
                    Carbs: {Math.round(selectedFood.carbs * (parseFloat(servingGrams) || 0) / 100)}g
                  </Text>
                  <Text style={[styles.previewItem, { color: Colors.fat }]}>
                    Fat: {Math.round(selectedFood.fat * (parseFloat(servingGrams) || 0) / 100)}g
                  </Text>
                </View>
              </>
            )}

            <View style={styles.modalButtons}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowServingModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.addBtn} onPress={handleAddToMeal}>
                <Text style={styles.addBtnText}>Add</Text>
              </TouchableOpacity>
            </View>
          </KeyboardAvoidingView>
        </View>
      </Modal>

      {/* Custom Food Modal */}
      <Modal visible={showCustomForm} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalContent}>
            <ScrollView>
              <Text style={styles.modalTitle}>Create Custom Food</Text>

              <Text style={styles.inputLabel}>Food Name *</Text>
              <TextInput style={styles.formInput} value={customName} onChangeText={setCustomName} placeholder="e.g. Homemade Granola" placeholderTextColor={Colors.textSecondary} />

              <Text style={styles.inputLabel}>Brand</Text>
              <TextInput style={styles.formInput} value={customBrand} onChangeText={setCustomBrand} placeholder="Optional" placeholderTextColor={Colors.textSecondary} />

              <Text style={styles.inputLabel}>Calories (per serving)</Text>
              <TextInput style={styles.formInput} value={customCalories} onChangeText={setCustomCalories} keyboardType="numeric" placeholder="0" placeholderTextColor={Colors.textSecondary} />

              <Text style={styles.inputLabel}>Protein (g)</Text>
              <TextInput style={styles.formInput} value={customProtein} onChangeText={setCustomProtein} keyboardType="numeric" placeholder="0" placeholderTextColor={Colors.textSecondary} />

              <Text style={styles.inputLabel}>Carbs (g)</Text>
              <TextInput style={styles.formInput} value={customCarbs} onChangeText={setCustomCarbs} keyboardType="numeric" placeholder="0" placeholderTextColor={Colors.textSecondary} />

              <Text style={styles.inputLabel}>Fat (g)</Text>
              <TextInput style={styles.formInput} value={customFat} onChangeText={setCustomFat} keyboardType="numeric" placeholder="0" placeholderTextColor={Colors.textSecondary} />

              <Text style={styles.inputLabel}>Serving Size (g)</Text>
              <TextInput style={styles.formInput} value={customServing} onChangeText={setCustomServing} keyboardType="numeric" placeholder="100" placeholderTextColor={Colors.textSecondary} />

              <View style={styles.modalButtons}>
                <TouchableOpacity style={styles.cancelBtn} onPress={() => { setShowCustomForm(false); resetCustomForm(); }}>
                  <Text style={styles.cancelBtnText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity style={styles.addBtn} onPress={handleSaveCustomFood}>
                  <Text style={styles.addBtnText}>Save & Add</Text>
                </TouchableOpacity>
              </View>
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  searchContainer: {
    padding: Spacing.md,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    height: 44,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSize.lg,
    color: Colors.text,
  },
  mealPicker: {
    marginTop: Spacing.sm,
    flexGrow: 0,
  },
  mealChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.card,
    marginRight: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  mealChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  mealChipText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  mealChipTextActive: {
    color: Colors.background,
    fontWeight: '600',
  },
  resultsContainer: {
    flex: 1,
    padding: Spacing.md,
  },
  resultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  resultInfo: {
    flex: 1,
    marginRight: Spacing.md,
  },
  resultName: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.text,
  },
  resultBrand: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  resultMacros: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  resultCalories: {
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  resultCalNum: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
  },
  resultCalLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  emptyText: {
    textAlign: 'center',
    color: Colors.textSecondary,
    fontSize: FontSize.lg,
    marginTop: 40,
  },
  diaryScroll: {
    flex: 1,
  },
  diaryContent: {
    padding: Spacing.md,
  },
  actionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  actionBtnText: {
    fontSize: FontSize.lg,
    color: Colors.accent,
    fontWeight: '600',
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.7)',
    justifyContent: 'flex-end',
  },
  modalContent: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    maxHeight: '80%',
  },
  modalTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.md,
    textTransform: 'capitalize',
  },
  modalFoodName: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.text,
  },
  modalBrand: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  servingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: Spacing.md,
  },
  servingLabel: {
    fontSize: FontSize.md,
    color: Colors.text,
  },
  servingInput: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.text,
    fontSize: FontSize.lg,
    width: 100,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  servingPreset: {
    marginTop: Spacing.sm,
    padding: Spacing.sm,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
    alignItems: 'center',
  },
  servingPresetText: {
    fontSize: FontSize.sm,
    color: Colors.accent,
  },
  nutritionPreview: {
    marginTop: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
  },
  previewTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  previewItem: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.lg,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelBtnText: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
  },
  addBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.accent,
    alignItems: 'center',
  },
  addBtnText: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.background,
  },
  inputLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: 4,
    marginTop: Spacing.sm,
  },
  formInput: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.text,
    fontSize: FontSize.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
});
