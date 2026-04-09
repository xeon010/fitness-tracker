import React, { useState } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  FlatList, Modal, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Toast from 'react-native-toast-message';
import { searchByText, NutritionItem } from '../services/foodService';
import { addRecipe, addFoodLog, type RecipeIngredient } from '../services/db';
import { useAppStore } from '../store/useAppStore';
import { Colors, Spacing, BorderRadius, FontSize } from '../constants/theme';

type Ingredient = Omit<RecipeIngredient, 'id' | 'recipe_id'> & { tempId: string };

export default function AddRecipeScreen() {
  const router = useRouter();
  const { selectedDate, refreshData } = useAppStore();

  const [recipeName, setRecipeName] = useState('');
  const [servings, setServings] = useState('1');
  const [ingredients, setIngredients] = useState<Ingredient[]>([]);

  // Search state
  const [showSearch, setShowSearch] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<NutritionItem[]>([]);
  const [isSearching, setIsSearching] = useState(false);

  // Selected ingredient
  const [selectedFood, setSelectedFood] = useState<NutritionItem | null>(null);
  const [ingredientGrams, setIngredientGrams] = useState('100');

  const handleSearch = async () => {
    if (!searchQuery.trim()) return;
    setIsSearching(true);
    const results = await searchByText(searchQuery.trim());
    setSearchResults(results);
    setIsSearching(false);
  };

  const handleAddIngredient = () => {
    if (!selectedFood) return;
    const grams = parseFloat(ingredientGrams) || 100;
    const ratio = grams / 100;

    const newIngredient: Ingredient = {
      tempId: `${Date.now()}`,
      food_name: selectedFood.name,
      grams,
      calories: selectedFood.calories * ratio,
      protein: selectedFood.protein * ratio,
      carbs: selectedFood.carbs * ratio,
      fat: selectedFood.fat * ratio,
    };

    setIngredients([...ingredients, newIngredient]);
    setSelectedFood(null);
    setSearchQuery('');
    setSearchResults([]);
    setShowSearch(false);
  };

  const handleRemoveIngredient = (id: string) => {
    setIngredients(ingredients.filter((i) => i.tempId !== id));
  };

  const totalNutrition = ingredients.reduce(
    (acc, i) => ({
      calories: acc.calories + i.calories,
      protein: acc.protein + i.protein,
      carbs: acc.carbs + i.carbs,
      fat: acc.fat + i.fat,
    }),
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  );

  const numServings = parseInt(servings) || 1;
  const perServing = {
    calories: totalNutrition.calories / numServings,
    protein: totalNutrition.protein / numServings,
    carbs: totalNutrition.carbs / numServings,
    fat: totalNutrition.fat / numServings,
  };

  const handleSaveRecipe = async () => {
    if (!recipeName.trim() || ingredients.length === 0) {
      Toast.show({ type: 'error', text1: 'Add a name and at least one ingredient', visibilityTime: 2000 });
      return;
    }

    const recipeIngredients: RecipeIngredient[] = ingredients.map(({ tempId, ...rest }) => rest);
    await addRecipe(recipeName.trim(), numServings, recipeIngredients);

    Toast.show({ type: 'success', text1: 'Recipe saved!', visibilityTime: 2000 });
    router.back();
  };

  const handleSaveAndLog = async () => {
    if (!recipeName.trim() || ingredients.length === 0) {
      Toast.show({ type: 'error', text1: 'Add a name and at least one ingredient', visibilityTime: 2000 });
      return;
    }

    const recipeIngredients: RecipeIngredient[] = ingredients.map(({ tempId, ...rest }) => rest);
    await addRecipe(recipeName.trim(), numServings, recipeIngredients);

    // Log one serving to diary
    await addFoodLog({
      date: selectedDate,
      meal: 'snacks',
      food_name: recipeName.trim(),
      calories: perServing.calories,
      protein: perServing.protein,
      carbs: perServing.carbs,
      fat: perServing.fat,
      serving_g: 0,
      serving_label: `1/${numServings} serving`,
      source: 'custom',
    });

    await refreshData();
    Toast.show({ type: 'success', text1: 'Recipe saved and logged!', visibilityTime: 2000 });
    router.back();
  };

  return (
    <View style={styles.screen}>
      <ScrollView contentContainerStyle={styles.content}>
        {/* Recipe Name */}
        <Text style={styles.label}>Recipe Name</Text>
        <TextInput
          style={styles.input}
          value={recipeName}
          onChangeText={setRecipeName}
          placeholder="e.g. Chicken Stir Fry"
          placeholderTextColor={Colors.textSecondary}
        />

        {/* Servings */}
        <Text style={styles.label}>Number of Servings</Text>
        <TextInput
          style={styles.input}
          value={servings}
          onChangeText={setServings}
          keyboardType="numeric"
          placeholder="1"
          placeholderTextColor={Colors.textSecondary}
        />

        {/* Ingredients */}
        <Text style={styles.label}>Ingredients</Text>
        {ingredients.map((ing) => (
          <View key={ing.tempId} style={styles.ingredientItem}>
            <View style={styles.ingredientInfo}>
              <Text style={styles.ingredientName}>{ing.food_name}</Text>
              <Text style={styles.ingredientDetail}>
                {Math.round(ing.grams)}g · {Math.round(ing.calories)} kcal
              </Text>
            </View>
            <TouchableOpacity onPress={() => handleRemoveIngredient(ing.tempId!)}>
              <Ionicons name="close-circle" size={22} color={Colors.danger} />
            </TouchableOpacity>
          </View>
        ))}

        <TouchableOpacity style={styles.addIngredientBtn} onPress={() => setShowSearch(true)}>
          <Ionicons name="add-circle" size={22} color={Colors.accent} />
          <Text style={styles.addIngredientText}>Add Ingredient</Text>
        </TouchableOpacity>

        {/* Totals */}
        {ingredients.length > 0 && (
          <View style={styles.totalsCard}>
            <Text style={styles.totalsTitle}>Total Recipe</Text>
            <View style={styles.totalsRow}>
              <Text style={styles.totalItem}>{Math.round(totalNutrition.calories)} kcal</Text>
              <Text style={[styles.totalItem, { color: Colors.protein }]}>P: {Math.round(totalNutrition.protein)}g</Text>
              <Text style={[styles.totalItem, { color: Colors.carbs }]}>C: {Math.round(totalNutrition.carbs)}g</Text>
              <Text style={[styles.totalItem, { color: Colors.fat }]}>F: {Math.round(totalNutrition.fat)}g</Text>
            </View>
            <Text style={styles.totalsTitle}>Per Serving ({numServings} servings)</Text>
            <View style={styles.totalsRow}>
              <Text style={styles.totalItem}>{Math.round(perServing.calories)} kcal</Text>
              <Text style={[styles.totalItem, { color: Colors.protein }]}>P: {Math.round(perServing.protein)}g</Text>
              <Text style={[styles.totalItem, { color: Colors.carbs }]}>C: {Math.round(perServing.carbs)}g</Text>
              <Text style={[styles.totalItem, { color: Colors.fat }]}>F: {Math.round(perServing.fat)}g</Text>
            </View>
          </View>
        )}

        {/* Save Buttons */}
        <TouchableOpacity style={styles.saveBtn} onPress={handleSaveRecipe}>
          <Text style={styles.saveBtnText}>Save Recipe</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.saveLogBtn} onPress={handleSaveAndLog}>
          <Text style={styles.saveLogBtnText}>Save & Log 1 Serving</Text>
        </TouchableOpacity>

        <View style={{ height: 40 }} />
      </ScrollView>

      {/* Search Modal */}
      <Modal visible={showSearch} animationType="slide">
        <View style={styles.searchScreen}>
          <View style={styles.searchHeader}>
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
                autoFocus
              />
            </View>
            <TouchableOpacity onPress={() => { setShowSearch(false); setSearchResults([]); setSearchQuery(''); setSelectedFood(null); }}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>

          {selectedFood ? (
            <View style={styles.selectedFood}>
              <Text style={styles.selectedName}>{selectedFood.name}</Text>
              <View style={styles.gramRow}>
                <Text style={styles.gramLabel}>Amount (g):</Text>
                <TextInput
                  style={styles.gramInput}
                  value={ingredientGrams}
                  onChangeText={setIngredientGrams}
                  keyboardType="numeric"
                  selectTextOnFocus
                />
              </View>
              <TouchableOpacity style={styles.confirmBtn} onPress={handleAddIngredient}>
                <Text style={styles.confirmBtnText}>Add Ingredient</Text>
              </TouchableOpacity>
            </View>
          ) : isSearching ? (
            <ActivityIndicator size="large" color={Colors.accent} style={{ marginTop: 40 }} />
          ) : (
            <FlatList
              data={searchResults}
              keyExtractor={(item) => item.id}
              contentContainerStyle={{ padding: Spacing.md }}
              renderItem={({ item }) => (
                <TouchableOpacity
                  style={styles.resultItem}
                  onPress={() => { setSelectedFood(item); setIngredientGrams('100'); }}
                >
                  <Text style={styles.resultName}>{item.name}</Text>
                  <Text style={styles.resultCal}>{Math.round(item.calories)} kcal/100g</Text>
                </TouchableOpacity>
              )}
            />
          )}
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md },
  label: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    marginTop: Spacing.md,
  },
  input: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.text,
    fontSize: FontSize.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ingredientItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  ingredientInfo: { flex: 1 },
  ingredientName: { fontSize: FontSize.lg, color: Colors.text },
  ingredientDetail: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  addIngredientBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.accent,
    borderStyle: 'dashed',
    marginTop: Spacing.sm,
  },
  addIngredientText: {
    fontSize: FontSize.lg,
    color: Colors.accent,
    fontWeight: '600',
  },
  totalsCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
  },
  totalsTitle: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textSecondary,
    marginBottom: Spacing.xs,
    marginTop: Spacing.sm,
  },
  totalsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  totalItem: {
    fontSize: FontSize.md,
    color: Colors.text,
    fontWeight: '600',
  },
  saveBtn: {
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  saveBtnText: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.background,
  },
  saveLogBtn: {
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  saveLogBtnText: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.accent,
  },
  // Search modal
  searchScreen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  searchHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: Spacing.md,
    gap: Spacing.sm,
    backgroundColor: Colors.surface,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
    paddingTop: 60,
  },
  searchBar: {
    flex: 1,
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
  cancelText: {
    fontSize: FontSize.lg,
    color: Colors.accent,
  },
  resultItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
  },
  resultName: { fontSize: FontSize.md, color: Colors.text, flex: 1 },
  resultCal: { fontSize: FontSize.sm, color: Colors.textSecondary },
  selectedFood: {
    padding: Spacing.lg,
  },
  selectedName: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  gramRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  gramLabel: {
    fontSize: FontSize.lg,
    color: Colors.text,
  },
  gramInput: {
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
  confirmBtn: {
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.md,
    alignItems: 'center',
  },
  confirmBtnText: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.background,
  },
});
