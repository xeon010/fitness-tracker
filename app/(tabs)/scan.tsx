import React, { useState, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity, TextInput,
  Modal, KeyboardAvoidingView, Platform, ActivityIndicator, ScrollView,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { searchByBarcode, NutritionItem } from '../../services/foodService';
import { addFoodLog, addCustomFood } from '../../services/db';
import { useAppStore } from '../../store/useAppStore';
import { Colors, Spacing, BorderRadius, FontSize } from '../../constants/theme';

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [torch, setTorch] = useState(false);
  const [scanned, setScanned] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [foundFood, setFoundFood] = useState<NutritionItem | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [scannedBarcode, setScannedBarcode] = useState('');
  const [selectedMeal, setSelectedMeal] = useState('breakfast');
  const [servingGrams, setServingGrams] = useState('100');

  // Manual entry state
  const [manualName, setManualName] = useState('');
  const [manualCalories, setManualCalories] = useState('');
  const [manualProtein, setManualProtein] = useState('');
  const [manualCarbs, setManualCarbs] = useState('');
  const [manualFat, setManualFat] = useState('');

  const { selectedDate, refreshData } = useAppStore();

  const handleBarCodeScanned = async ({ data, type }: { data: string; type: string }) => {
    if (scanned) return;
    setScanned(true);
    setIsLoading(true);
    setScannedBarcode(data);

    const food = await searchByBarcode(data);
    setIsLoading(false);

    if (food) {
      setFoundFood(food);
      setServingGrams(food.servingSize ? String(food.servingSize) : '100');
      setNotFound(false);
    } else {
      setNotFound(true);
      setFoundFood(null);
    }
  };

  const handleAddToMeal = async () => {
    if (!foundFood) return;
    const grams = parseFloat(servingGrams) || 100;
    const ratio = grams / 100;

    await addFoodLog({
      date: selectedDate,
      meal: selectedMeal,
      food_name: foundFood.name,
      brand: foundFood.brand,
      calories: foundFood.calories * ratio,
      protein: foundFood.protein * ratio,
      carbs: foundFood.carbs * ratio,
      fat: foundFood.fat * ratio,
      serving_g: grams,
      serving_label: `${grams}g`,
      barcode: foundFood.barcode,
      source: foundFood.source,
    });

    await refreshData();
    Toast.show({ type: 'success', text1: 'Food added!', text2: `${foundFood.name} → ${selectedMeal}`, visibilityTime: 2000 });
    resetScanner();
  };

  const handleManualAdd = async () => {
    if (!manualName.trim()) return;
    const food = {
      name: manualName.trim(),
      calories: parseFloat(manualCalories) || 0,
      protein: parseFloat(manualProtein) || 0,
      carbs: parseFloat(manualCarbs) || 0,
      fat: parseFloat(manualFat) || 0,
      serving_g: 100,
      barcode: scannedBarcode,
    };

    await addCustomFood(food);
    await addFoodLog({
      date: selectedDate,
      meal: selectedMeal,
      food_name: food.name,
      calories: food.calories,
      protein: food.protein,
      carbs: food.carbs,
      fat: food.fat,
      serving_g: 100,
      serving_label: '100g',
      barcode: scannedBarcode,
      source: 'custom',
    });

    await refreshData();
    Toast.show({ type: 'success', text1: 'Custom food added!', visibilityTime: 2000 });
    resetScanner();
  };

  const resetScanner = () => {
    setScanned(false);
    setFoundFood(null);
    setNotFound(false);
    setScannedBarcode('');
    setManualName('');
    setManualCalories('');
    setManualProtein('');
    setManualCarbs('');
    setManualFat('');
  };

  if (!permission) {
    return <View style={styles.centered}><ActivityIndicator color={Colors.accent} size="large" /></View>;
  }

  if (!permission.granted) {
    return (
      <View style={styles.centered}>
        <Ionicons name="camera-outline" size={64} color={Colors.textSecondary} />
        <Text style={styles.permText}>Camera permission is needed to scan barcodes</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.screen}>
      <CameraView
        style={styles.camera}
        facing="back"
        enableTorch={torch}
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      >
        {/* Overlay */}
        <View style={styles.overlay}>
          <View style={styles.scanArea}>
            <View style={[styles.corner, styles.cornerTL]} />
            <View style={[styles.corner, styles.cornerTR]} />
            <View style={[styles.corner, styles.cornerBL]} />
            <View style={[styles.corner, styles.cornerBR]} />
          </View>
          <Text style={styles.scanText}>Point camera at a barcode</Text>
        </View>

        {/* Torch Button */}
        <TouchableOpacity style={styles.torchBtn} onPress={() => setTorch(!torch)}>
          <Ionicons name={torch ? 'flash' : 'flash-outline'} size={24} color={Colors.text} />
        </TouchableOpacity>

        {/* Loading */}
        {isLoading && (
          <View style={styles.loadingOverlay}>
            <ActivityIndicator size="large" color={Colors.accent} />
            <Text style={styles.loadingText}>Looking up barcode...</Text>
          </View>
        )}
      </CameraView>

      {/* Result Card */}
      <Modal visible={!!foundFood || notFound} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.resultCard}>
            <ScrollView>
              {foundFood ? (
                <>
                  <View style={styles.resultHeader}>
                    <View style={styles.resultInfo}>
                      <Text style={styles.resultName}>{foundFood.name}</Text>
                      {foundFood.brand && <Text style={styles.resultBrand}>{foundFood.brand}</Text>}
                      <Text style={styles.resultSource}>Source: {foundFood.source}</Text>
                    </View>
                    <TouchableOpacity onPress={resetScanner}>
                      <Ionicons name="close" size={24} color={Colors.textSecondary} />
                    </TouchableOpacity>
                  </View>

                  <View style={styles.nutritionGrid}>
                    <View style={styles.nutritionBox}>
                      <Text style={styles.nutritionValue}>{Math.round(foundFood.calories)}</Text>
                      <Text style={styles.nutritionLabel}>kcal</Text>
                    </View>
                    <View style={styles.nutritionBox}>
                      <Text style={[styles.nutritionValue, { color: Colors.protein }]}>{Math.round(foundFood.protein)}g</Text>
                      <Text style={styles.nutritionLabel}>Protein</Text>
                    </View>
                    <View style={styles.nutritionBox}>
                      <Text style={[styles.nutritionValue, { color: Colors.carbs }]}>{Math.round(foundFood.carbs)}g</Text>
                      <Text style={styles.nutritionLabel}>Carbs</Text>
                    </View>
                    <View style={styles.nutritionBox}>
                      <Text style={[styles.nutritionValue, { color: Colors.fat }]}>{Math.round(foundFood.fat)}g</Text>
                      <Text style={styles.nutritionLabel}>Fat</Text>
                    </View>
                  </View>

                  {/* Meal Selector */}
                  <Text style={styles.sectionLabel}>Add to meal:</Text>
                  <View style={styles.mealRow}>
                    {['breakfast', 'lunch', 'dinner', 'snacks'].map((m) => (
                      <TouchableOpacity
                        key={m}
                        style={[styles.mealChip, selectedMeal === m && styles.mealChipActive]}
                        onPress={() => setSelectedMeal(m)}
                      >
                        <Text style={[styles.mealChipText, selectedMeal === m && styles.mealChipTextActive]}>
                          {m.charAt(0).toUpperCase() + m.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  {/* Serving */}
                  <View style={styles.servingRow}>
                    <Text style={styles.sectionLabel}>Serving (g):</Text>
                    <TextInput
                      style={styles.servingInput}
                      value={servingGrams}
                      onChangeText={setServingGrams}
                      keyboardType="numeric"
                      selectTextOnFocus
                    />
                  </View>

                  <TouchableOpacity style={styles.addButton} onPress={handleAddToMeal}>
                    <Text style={styles.addButtonText}>Add to {selectedMeal}</Text>
                  </TouchableOpacity>
                </>
              ) : notFound ? (
                <>
                  <View style={styles.resultHeader}>
                    <Text style={styles.resultName}>Product Not Found</Text>
                    <TouchableOpacity onPress={resetScanner}>
                      <Ionicons name="close" size={24} color={Colors.textSecondary} />
                    </TouchableOpacity>
                  </View>
                  <Text style={styles.notFoundText}>
                    Barcode: {scannedBarcode}
                  </Text>
                  <Text style={styles.sectionLabel}>Enter nutrition manually:</Text>

                  <TextInput style={styles.formInput} value={manualName} onChangeText={setManualName} placeholder="Food Name" placeholderTextColor={Colors.textSecondary} />
                  <TextInput style={styles.formInput} value={manualCalories} onChangeText={setManualCalories} placeholder="Calories (per 100g)" placeholderTextColor={Colors.textSecondary} keyboardType="numeric" />
                  <TextInput style={styles.formInput} value={manualProtein} onChangeText={setManualProtein} placeholder="Protein (g)" placeholderTextColor={Colors.textSecondary} keyboardType="numeric" />
                  <TextInput style={styles.formInput} value={manualCarbs} onChangeText={setManualCarbs} placeholder="Carbs (g)" placeholderTextColor={Colors.textSecondary} keyboardType="numeric" />
                  <TextInput style={styles.formInput} value={manualFat} onChangeText={setManualFat} placeholder="Fat (g)" placeholderTextColor={Colors.textSecondary} keyboardType="numeric" />

                  {/* Meal Selector */}
                  <View style={styles.mealRow}>
                    {['breakfast', 'lunch', 'dinner', 'snacks'].map((m) => (
                      <TouchableOpacity
                        key={m}
                        style={[styles.mealChip, selectedMeal === m && styles.mealChipActive]}
                        onPress={() => setSelectedMeal(m)}
                      >
                        <Text style={[styles.mealChipText, selectedMeal === m && styles.mealChipTextActive]}>
                          {m.charAt(0).toUpperCase() + m.slice(1)}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>

                  <TouchableOpacity style={styles.addButton} onPress={handleManualAdd}>
                    <Text style={styles.addButtonText}>Save & Add</Text>
                  </TouchableOpacity>
                </>
              ) : null}
            </ScrollView>
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: '#000' },
  centered: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.background,
    padding: Spacing.lg,
    gap: Spacing.md,
  },
  permText: {
    fontSize: FontSize.lg,
    color: Colors.textSecondary,
    textAlign: 'center',
  },
  permBtn: {
    backgroundColor: Colors.accent,
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
  },
  permBtnText: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.background,
  },
  camera: { flex: 1 },
  overlay: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scanArea: {
    width: 260,
    height: 160,
    position: 'relative',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: Colors.accent,
  },
  cornerTL: { top: 0, left: 0, borderTopWidth: 3, borderLeftWidth: 3 },
  cornerTR: { top: 0, right: 0, borderTopWidth: 3, borderRightWidth: 3 },
  cornerBL: { bottom: 0, left: 0, borderBottomWidth: 3, borderLeftWidth: 3 },
  cornerBR: { bottom: 0, right: 0, borderBottomWidth: 3, borderRightWidth: 3 },
  scanText: {
    color: Colors.text,
    fontSize: FontSize.lg,
    marginTop: Spacing.lg,
    textShadowColor: '#000',
    textShadowOffset: { width: 1, height: 1 },
    textShadowRadius: 4,
  },
  torchBtn: {
    position: 'absolute',
    top: 60,
    right: 20,
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.md,
  },
  loadingText: {
    color: Colors.text,
    fontSize: FontSize.lg,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'flex-end',
  },
  resultCard: {
    backgroundColor: Colors.surface,
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    maxHeight: '75%',
  },
  resultHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: Spacing.md,
  },
  resultInfo: { flex: 1, marginRight: Spacing.md },
  resultName: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
  },
  resultBrand: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  resultSource: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
    marginTop: 4,
  },
  nutritionGrid: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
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
  sectionLabel: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.sm,
    marginTop: Spacing.sm,
  },
  mealRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    flexWrap: 'wrap',
  },
  mealChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.card,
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
  servingRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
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
  addButton: {
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.sm,
  },
  addButtonText: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.background,
    textTransform: 'capitalize',
  },
  notFoundText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.md,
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
    marginBottom: Spacing.sm,
  },
});
