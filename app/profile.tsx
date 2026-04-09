import React, { useState, useEffect } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Switch, Alert, Share,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Toast from 'react-native-toast-message';
import { useAppStore } from '../store/useAppStore';
import {
  calculateBMR, calculateTDEE, calculateCalorieGoal,
  ACTIVITY_LABELS, GOAL_LABELS,
  type ActivityLevel, type GoalType,
} from '../services/calculations';
import { exportAllData } from '../services/db';
import { Colors, Spacing, BorderRadius, FontSize } from '../constants/theme';

const ACTIVITY_LEVELS: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active', 'veryActive'];
const GOAL_TYPES: GoalType[] = ['lose', 'maintain', 'gain'];

export default function ProfileScreen() {
  const router = useRouter();
  const { profile, setProfile, dailyCalorieGoal } = useAppStore();

  const [name, setName] = useState(profile.name);
  const [age, setAge] = useState(String(profile.age));
  const [heightCm, setHeightCm] = useState(String(profile.heightCm));
  const [weightKg, setWeightKg] = useState(String(profile.weightKg));
  const [sex, setSex] = useState<'male' | 'female'>(profile.sex);
  const [activityLevel, setActivityLevel] = useState<ActivityLevel>(profile.activityLevel);
  const [goal, setGoal] = useState<GoalType>(profile.goal);
  const [units, setUnits] = useState<'metric' | 'imperial'>(profile.units);
  const [waterGoal, setWaterGoal] = useState(String(profile.waterGoal));
  const [proteinPct, setProteinPct] = useState(String(profile.macroSplit.protein));
  const [carbsPct, setCarbsPct] = useState(String(profile.macroSplit.carbs));
  const [fatPct, setFatPct] = useState(String(profile.macroSplit.fat));

  // Computed preview
  const w = parseFloat(weightKg) || 75;
  const h = parseFloat(heightCm) || 175;
  const a = parseInt(age) || 30;
  const bmr = calculateBMR(w, h, a, sex);
  const tdee = calculateTDEE(bmr, activityLevel);
  const goalCals = calculateCalorieGoal(tdee, goal);

  const handleSave = () => {
    const pPct = parseInt(proteinPct) || 30;
    const cPct = parseInt(carbsPct) || 40;
    const fPct = parseInt(fatPct) || 30;

    setProfile({
      name: name.trim(),
      age: parseInt(age) || 30,
      heightCm: parseFloat(heightCm) || 175,
      weightKg: parseFloat(weightKg) || 75,
      sex,
      activityLevel,
      goal,
      units,
      waterGoal: parseInt(waterGoal) || 8,
      macroSplit: { protein: pPct, carbs: cPct, fat: fPct },
    });

    Toast.show({ type: 'success', text1: 'Profile saved!', visibilityTime: 1500 });
    router.back();
  };

  const handleExport = async () => {
    try {
      const csv = await exportAllData();
      await Share.share({
        message: csv,
        title: 'FitTrack Data Export',
      });
    } catch (e) {
      Toast.show({ type: 'error', text1: 'Export failed', visibilityTime: 2000 });
    }
  };

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.content}>
      {/* Name */}
      <Text style={styles.label}>Name</Text>
      <TextInput style={styles.input} value={name} onChangeText={setName} placeholder="Your name" placeholderTextColor={Colors.textSecondary} />

      {/* Sex */}
      <Text style={styles.label}>Sex</Text>
      <View style={styles.segmentRow}>
        <TouchableOpacity
          style={[styles.segment, sex === 'male' && styles.segmentActive]}
          onPress={() => setSex('male')}
        >
          <Text style={[styles.segmentText, sex === 'male' && styles.segmentTextActive]}>Male</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segment, sex === 'female' && styles.segmentActive]}
          onPress={() => setSex('female')}
        >
          <Text style={[styles.segmentText, sex === 'female' && styles.segmentTextActive]}>Female</Text>
        </TouchableOpacity>
      </View>

      {/* Age, Height, Weight */}
      <View style={styles.row}>
        <View style={styles.rowItem}>
          <Text style={styles.label}>Age</Text>
          <TextInput style={styles.input} value={age} onChangeText={setAge} keyboardType="numeric" />
        </View>
        <View style={styles.rowItem}>
          <Text style={styles.label}>Height ({units === 'metric' ? 'cm' : 'in'})</Text>
          <TextInput style={styles.input} value={heightCm} onChangeText={setHeightCm} keyboardType="numeric" />
        </View>
        <View style={styles.rowItem}>
          <Text style={styles.label}>Weight ({units === 'metric' ? 'kg' : 'lbs'})</Text>
          <TextInput style={styles.input} value={weightKg} onChangeText={setWeightKg} keyboardType="numeric" />
        </View>
      </View>

      {/* Activity Level */}
      <Text style={styles.label}>Activity Level</Text>
      {ACTIVITY_LEVELS.map((level) => (
        <TouchableOpacity
          key={level}
          style={[styles.optionRow, activityLevel === level && styles.optionRowActive]}
          onPress={() => setActivityLevel(level)}
        >
          <View style={[styles.radio, activityLevel === level && styles.radioActive]} />
          <Text style={styles.optionText}>{ACTIVITY_LABELS[level]}</Text>
        </TouchableOpacity>
      ))}

      {/* Goal */}
      <Text style={[styles.label, { marginTop: Spacing.md }]}>Goal</Text>
      {GOAL_TYPES.map((g) => (
        <TouchableOpacity
          key={g}
          style={[styles.optionRow, goal === g && styles.optionRowActive]}
          onPress={() => setGoal(g)}
        >
          <View style={[styles.radio, goal === g && styles.radioActive]} />
          <Text style={styles.optionText}>{GOAL_LABELS[g]}</Text>
        </TouchableOpacity>
      ))}

      {/* Calorie Preview */}
      <View style={styles.previewCard}>
        <Text style={styles.previewTitle}>Calculated Daily Goal</Text>
        <Text style={styles.previewValue}>{Math.round(goalCals)} kcal/day</Text>
        <Text style={styles.previewDetail}>BMR: {Math.round(bmr)} | TDEE: {Math.round(tdee)}</Text>
      </View>

      {/* Macro Split */}
      <Text style={styles.label}>Macro Split (%)</Text>
      <View style={styles.row}>
        <View style={styles.rowItem}>
          <Text style={[styles.macroLabel, { color: Colors.protein }]}>Protein</Text>
          <TextInput style={styles.input} value={proteinPct} onChangeText={setProteinPct} keyboardType="numeric" />
        </View>
        <View style={styles.rowItem}>
          <Text style={[styles.macroLabel, { color: Colors.carbs }]}>Carbs</Text>
          <TextInput style={styles.input} value={carbsPct} onChangeText={setCarbsPct} keyboardType="numeric" />
        </View>
        <View style={styles.rowItem}>
          <Text style={[styles.macroLabel, { color: Colors.fat }]}>Fat</Text>
          <TextInput style={styles.input} value={fatPct} onChangeText={setFatPct} keyboardType="numeric" />
        </View>
      </View>

      {/* Water Goal */}
      <Text style={styles.label}>Daily Water Goal (glasses)</Text>
      <TextInput style={styles.input} value={waterGoal} onChangeText={setWaterGoal} keyboardType="numeric" />

      {/* Units */}
      <Text style={styles.label}>Units</Text>
      <View style={styles.segmentRow}>
        <TouchableOpacity
          style={[styles.segment, units === 'metric' && styles.segmentActive]}
          onPress={() => setUnits('metric')}
        >
          <Text style={[styles.segmentText, units === 'metric' && styles.segmentTextActive]}>Metric</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.segment, units === 'imperial' && styles.segmentActive]}
          onPress={() => setUnits('imperial')}
        >
          <Text style={[styles.segmentText, units === 'imperial' && styles.segmentTextActive]}>Imperial</Text>
        </TouchableOpacity>
      </View>

      {/* Export */}
      <TouchableOpacity style={styles.exportBtn} onPress={handleExport}>
        <Ionicons name="download-outline" size={20} color={Colors.accent} />
        <Text style={styles.exportText}>Export Data as CSV</Text>
      </TouchableOpacity>

      {/* Save Button */}
      <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
        <Text style={styles.saveBtnText}>Save Profile</Text>
      </TouchableOpacity>

      <View style={{ height: 60 }} />
    </ScrollView>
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
  row: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  rowItem: { flex: 1 },
  segmentRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  segment: {
    flex: 1,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.sm,
    backgroundColor: Colors.card,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.border,
  },
  segmentActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  segmentText: {
    fontSize: FontSize.md,
    color: Colors.textSecondary,
  },
  segmentTextActive: {
    color: Colors.background,
    fontWeight: '600',
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    paddingHorizontal: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
    marginBottom: Spacing.xs,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  optionRowActive: {
    borderColor: Colors.accent,
  },
  radio: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderWidth: 2,
    borderColor: Colors.border,
  },
  radioActive: {
    borderColor: Colors.accent,
    backgroundColor: Colors.accent,
  },
  optionText: {
    fontSize: FontSize.md,
    color: Colors.text,
  },
  previewCard: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.md,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: Colors.accent,
  },
  previewTitle: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  previewValue: {
    fontSize: FontSize.title,
    fontWeight: '700',
    color: Colors.accent,
    marginVertical: Spacing.xs,
  },
  previewDetail: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
  },
  macroLabel: {
    fontSize: FontSize.sm,
    fontWeight: '600',
    marginBottom: Spacing.xs,
    marginTop: Spacing.sm,
  },
  exportBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
    padding: Spacing.md,
    marginTop: Spacing.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  exportText: {
    fontSize: FontSize.lg,
    color: Colors.accent,
  },
  saveBtn: {
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.sm,
    paddingVertical: Spacing.md,
    alignItems: 'center',
    marginTop: Spacing.lg,
  },
  saveBtnText: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.background,
  },
});
