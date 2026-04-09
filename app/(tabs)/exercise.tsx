import React, { useState, useEffect, useMemo } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TextInput, TouchableOpacity,
  FlatList, Modal, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import Toast from 'react-native-toast-message';
import { useAppStore } from '../../store/useAppStore';
import { exercises, Exercise, ExerciseCategory } from '../../constants/exercises';
import { calculateExerciseCalories } from '../../services/calculations';
import { addExerciseLog, deleteExerciseLog } from '../../services/db';
import { Colors, Spacing, BorderRadius, FontSize } from '../../constants/theme';

const CATEGORIES: ExerciseCategory[] = [
  'Running', 'Walking', 'Cycling', 'Swimming', 'Strength',
  'Cardio', 'Flexibility', 'Sports', 'Water Sports', 'Other',
];

export default function ExerciseScreen() {
  const { selectedDate, exerciseLog, profile, refreshData } = useAppStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<ExerciseCategory | 'All'>('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedExercise, setSelectedExercise] = useState<Exercise | null>(null);
  const [duration, setDuration] = useState('30');

  useEffect(() => { refreshData(); }, [selectedDate]);

  const filteredExercises = useMemo(() => {
    let filtered = exercises;
    if (selectedCategory !== 'All') {
      filtered = filtered.filter((e) => e.category === selectedCategory);
    }
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      filtered = filtered.filter((e) => e.name.toLowerCase().includes(q));
    }
    return filtered;
  }, [searchQuery, selectedCategory]);

  const totalBurned = exerciseLog.reduce((sum, e) => sum + e.calories_burned, 0);

  const handleSelectExercise = (ex: Exercise) => {
    setSelectedExercise(ex);
    setDuration('30');
    setShowAddModal(true);
  };

  const handleAddExercise = async () => {
    if (!selectedExercise) return;
    const mins = parseInt(duration) || 30;
    const cal = calculateExerciseCalories(selectedExercise.met, profile.weightKg, mins);

    await addExerciseLog({
      date: selectedDate,
      exercise_name: selectedExercise.name,
      duration_min: mins,
      calories_burned: cal,
      met_value: selectedExercise.met,
    });

    setShowAddModal(false);
    setSelectedExercise(null);
    await refreshData();
    Toast.show({
      type: 'success',
      text1: 'Exercise logged!',
      text2: `${selectedExercise.name} - ${cal} kcal burned`,
      visibilityTime: 2000,
    });
  };

  const handleDeleteExercise = async (id: number) => {
    await deleteExerciseLog(id);
    await refreshData();
    Toast.show({ type: 'success', text1: 'Exercise removed', visibilityTime: 1500 });
  };

  return (
    <View style={styles.screen}>
      {/* Today's Summary */}
      <View style={styles.summary}>
        <Ionicons name="flame" size={28} color={Colors.warning} />
        <View>
          <Text style={styles.summaryValue}>{Math.round(totalBurned)} kcal</Text>
          <Text style={styles.summaryLabel}>burned today</Text>
        </View>
      </View>

      {/* Search */}
      <View style={styles.searchBar}>
        <Ionicons name="search" size={20} color={Colors.textSecondary} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search exercises..."
          placeholderTextColor={Colors.textSecondary}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {searchQuery.length > 0 && (
          <TouchableOpacity onPress={() => setSearchQuery('')}>
            <Ionicons name="close-circle" size={20} color={Colors.textSecondary} />
          </TouchableOpacity>
        )}
      </View>

      {/* Category Filter */}
      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.categoryScroll} contentContainerStyle={styles.categoryContent}>
        <TouchableOpacity
          style={[styles.categoryChip, selectedCategory === 'All' && styles.categoryChipActive]}
          onPress={() => setSelectedCategory('All')}
        >
          <Text style={[styles.categoryText, selectedCategory === 'All' && styles.categoryTextActive]}>All</Text>
        </TouchableOpacity>
        {CATEGORIES.map((cat) => (
          <TouchableOpacity
            key={cat}
            style={[styles.categoryChip, selectedCategory === cat && styles.categoryChipActive]}
            onPress={() => setSelectedCategory(cat)}
          >
            <Text style={[styles.categoryText, selectedCategory === cat && styles.categoryTextActive]}>{cat}</Text>
          </TouchableOpacity>
        ))}
      </ScrollView>

      {/* Exercise List + Today's Log */}
      <FlatList
        data={filteredExercises}
        keyExtractor={(item) => item.id}
        style={styles.list}
        contentContainerStyle={styles.listContent}
        ListHeaderComponent={
          exerciseLog.length > 0 ? (
            <View style={styles.todaySection}>
              <Text style={styles.sectionTitle}>Today's Exercises</Text>
              {exerciseLog.map((item) => (
                <View key={item.id} style={styles.logItem}>
                  <View style={styles.logInfo}>
                    <Text style={styles.logName}>{item.exercise_name}</Text>
                    <Text style={styles.logDetails}>{item.duration_min} min</Text>
                  </View>
                  <View style={styles.logRight}>
                    <Text style={styles.logCal}>{Math.round(item.calories_burned)} kcal</Text>
                    <TouchableOpacity onPress={() => handleDeleteExercise(item.id!)}>
                      <Ionicons name="trash-outline" size={18} color={Colors.danger} />
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
              <Text style={[styles.sectionTitle, { marginTop: Spacing.lg }]}>Add Exercise</Text>
            </View>
          ) : null
        }
        renderItem={({ item }) => (
          <TouchableOpacity style={styles.exerciseItem} onPress={() => handleSelectExercise(item)}>
            <View style={styles.exerciseInfo}>
              <Text style={styles.exerciseName}>{item.name}</Text>
              <Text style={styles.exerciseMeta}>{item.category} · MET: {item.met}</Text>
            </View>
            <Ionicons name="add-circle" size={24} color={Colors.accent} />
          </TouchableOpacity>
        )}
      />

      {/* Duration Modal */}
      <Modal visible={showAddModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalContent}>
            {selectedExercise && (
              <>
                <Text style={styles.modalTitle}>{selectedExercise.name}</Text>
                <Text style={styles.modalMeta}>MET value: {selectedExercise.met}</Text>

                <View style={styles.durationRow}>
                  <Text style={styles.durationLabel}>Duration (minutes):</Text>
                  <TextInput
                    style={styles.durationInput}
                    value={duration}
                    onChangeText={setDuration}
                    keyboardType="numeric"
                    selectTextOnFocus
                  />
                </View>

                {/* Quick presets */}
                <View style={styles.presets}>
                  {[15, 30, 45, 60, 90].map((m) => (
                    <TouchableOpacity
                      key={m}
                      style={[styles.presetBtn, duration === String(m) && styles.presetActive]}
                      onPress={() => setDuration(String(m))}
                    >
                      <Text style={[styles.presetText, duration === String(m) && styles.presetTextActive]}>{m} min</Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <View style={styles.caloriePreview}>
                  <Text style={styles.previewLabel}>Estimated calories burned:</Text>
                  <Text style={styles.previewValue}>
                    {Math.round(calculateExerciseCalories(selectedExercise.met, profile.weightKg, parseInt(duration) || 0))} kcal
                  </Text>
                </View>

                <View style={styles.modalButtons}>
                  <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowAddModal(false)}>
                    <Text style={styles.cancelBtnText}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity style={styles.addBtn} onPress={handleAddExercise}>
                    <Text style={styles.addBtnText}>Log Exercise</Text>
                  </TouchableOpacity>
                </View>
              </>
            )}
          </KeyboardAvoidingView>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  summary: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.md,
    padding: Spacing.md,
    backgroundColor: Colors.card,
    margin: Spacing.md,
    marginBottom: 0,
    borderRadius: BorderRadius.md,
  },
  summaryValue: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.warning,
  },
  summaryLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    height: 44,
    margin: Spacing.md,
    gap: Spacing.sm,
  },
  searchInput: {
    flex: 1,
    fontSize: FontSize.lg,
    color: Colors.text,
  },
  categoryScroll: {
    flexGrow: 0,
    marginBottom: Spacing.sm,
  },
  categoryContent: {
    paddingHorizontal: Spacing.md,
    gap: Spacing.sm,
  },
  categoryChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  categoryChipActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  categoryText: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  categoryTextActive: {
    color: Colors.background,
    fontWeight: '600',
  },
  list: { flex: 1 },
  listContent: { paddingHorizontal: Spacing.md, paddingBottom: 40 },
  todaySection: { marginBottom: Spacing.md },
  sectionTitle: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.sm,
  },
  logItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  logInfo: { flex: 1 },
  logName: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.text },
  logDetails: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
  logRight: { alignItems: 'flex-end', gap: Spacing.sm },
  logCal: { fontSize: FontSize.lg, fontWeight: '700', color: Colors.warning },
  exerciseItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  exerciseInfo: { flex: 1 },
  exerciseName: { fontSize: FontSize.lg, color: Colors.text },
  exerciseMeta: { fontSize: FontSize.sm, color: Colors.textSecondary, marginTop: 2 },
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
  },
  modalTitle: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
    marginBottom: Spacing.xs,
  },
  modalMeta: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
    marginBottom: Spacing.lg,
  },
  durationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: Spacing.md,
  },
  durationLabel: {
    fontSize: FontSize.md,
    color: Colors.text,
  },
  durationInput: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.text,
    fontSize: FontSize.lg,
    width: 80,
    textAlign: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  presets: {
    flexDirection: 'row',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
    flexWrap: 'wrap',
  },
  presetBtn: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.card,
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
  caloriePreview: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: 'center',
    marginBottom: Spacing.md,
  },
  previewLabel: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  previewValue: {
    fontSize: FontSize.xxl,
    fontWeight: '700',
    color: Colors.warning,
    marginTop: Spacing.xs,
  },
  modalButtons: {
    flexDirection: 'row',
    gap: Spacing.md,
    marginTop: Spacing.sm,
  },
  cancelBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    borderWidth: 1,
    borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelBtnText: { fontSize: FontSize.lg, color: Colors.textSecondary },
  addBtn: {
    flex: 1,
    paddingVertical: Spacing.md,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.accent,
    alignItems: 'center',
  },
  addBtnText: { fontSize: FontSize.lg, fontWeight: '600', color: Colors.background },
});
