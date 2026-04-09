import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, KeyboardAvoidingView, Platform, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LineChart, BarChart } from 'react-native-gifted-charts';
import { format, subDays, parseISO } from 'date-fns';
import Toast from 'react-native-toast-message';
import { useAppStore } from '../../store/useAppStore';
import { addWeightLog, getWeightLogs, getFoodLogsByDate } from '../../services/db';
import { calculateBMI, getBMICategory } from '../../services/calculations';
import MacroBar from '../../components/MacroBar';
import { Colors, Spacing, BorderRadius, FontSize } from '../../constants/theme';

type WeightEntry = { id?: number; date: string; weight_kg: number };
type CalorieDay = { date: string; calories: number };

export default function ProgressScreen() {
  const { selectedDate, profile, dailyCalorieGoal } = useAppStore();
  const [weightInput, setWeightInput] = useState('');
  const [weightLogs, setWeightLogs] = useState<WeightEntry[]>([]);
  const [calorieDays, setCalorieDays] = useState<CalorieDay[]>([]);
  const [period, setPeriod] = useState<7 | 30 | 90>(7);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(async () => {
    const logs = await getWeightLogs(period);
    setWeightLogs(logs.reverse());

    // Load calorie history for past 7 days
    const days: CalorieDay[] = [];
    for (let i = 6; i >= 0; i--) {
      const date = format(subDays(new Date(), i), 'yyyy-MM-dd');
      const foods = await getFoodLogsByDate(date);
      const cal = foods.reduce((sum, f) => sum + f.calories, 0);
      days.push({ date, calories: cal });
    }
    setCalorieDays(days);
  }, [period]);

  useEffect(() => { loadData(); }, [loadData, selectedDate]);

  const onRefresh = async () => {
    setRefreshing(true);
    await loadData();
    setRefreshing(false);
  };

  const handleLogWeight = async () => {
    let value = parseFloat(weightInput);
    if (!value || value <= 0) return;

    if (profile.units === 'imperial') {
      value = value * 0.453592; // lbs to kg
    }

    const today = format(new Date(), 'yyyy-MM-dd');
    await addWeightLog(today, value);
    setWeightInput('');
    await loadData();
    Toast.show({ type: 'success', text1: 'Weight logged!', visibilityTime: 1500 });
  };

  // Weight chart data
  const weightChartData = weightLogs.map((w) => ({
    value: profile.units === 'imperial' ? w.weight_kg * 2.20462 : w.weight_kg,
    label: format(parseISO(w.date), 'M/d'),
    dataPointText: String(Math.round((profile.units === 'imperial' ? w.weight_kg * 2.20462 : w.weight_kg) * 10) / 10),
  }));

  // Calorie chart data
  const calorieChartData = calorieDays.map((d) => ({
    value: d.calories,
    label: format(parseISO(d.date), 'EEE'),
    frontColor: d.calories <= dailyCalorieGoal ? Colors.accent : Colors.danger,
  }));

  // Weight stats
  const startWeight = weightLogs.length > 0 ? weightLogs[0].weight_kg : profile.weightKg;
  const currentWeight = weightLogs.length > 0 ? weightLogs[weightLogs.length - 1].weight_kg : profile.weightKg;
  const weightDiff = currentWeight - startWeight;
  const displayWeight = (kg: number) =>
    profile.units === 'imperial' ? `${(kg * 2.20462).toFixed(1)} lbs` : `${kg.toFixed(1)} kg`;

  // BMI
  const bmi = calculateBMI(currentWeight, profile.heightCm);
  const bmiCategory = getBMICategory(bmi);

  // Macro averages
  const avgProtein = calorieDays.length > 0 ? 0 : 0; // Simplified: would need full macro data

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} tintColor={Colors.accent} />}
    >
      {/* Log Weight */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Log Today's Weight</Text>
        <View style={styles.weightInputRow}>
          <TextInput
            style={styles.weightInput}
            value={weightInput}
            onChangeText={setWeightInput}
            placeholder={profile.units === 'imperial' ? 'lbs' : 'kg'}
            placeholderTextColor={Colors.textSecondary}
            keyboardType="numeric"
          />
          <TouchableOpacity style={styles.logBtn} onPress={handleLogWeight}>
            <Text style={styles.logBtnText}>Log</Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Weight Stats */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Weight Stats</Text>
        <View style={styles.statsRow}>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{displayWeight(startWeight)}</Text>
            <Text style={styles.statLabel}>Starting</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={styles.statValue}>{displayWeight(currentWeight)}</Text>
            <Text style={styles.statLabel}>Current</Text>
          </View>
          <View style={styles.statBox}>
            <Text style={[styles.statValue, { color: weightDiff <= 0 ? Colors.accent : Colors.danger }]}>
              {weightDiff > 0 ? '+' : ''}{displayWeight(Math.abs(weightDiff))}
            </Text>
            <Text style={styles.statLabel}>Change</Text>
          </View>
        </View>
      </View>

      {/* BMI */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>BMI</Text>
        <View style={styles.bmiRow}>
          <Text style={styles.bmiValue}>{bmi}</Text>
          <Text style={[styles.bmiCategory, {
            color: bmiCategory === 'Normal' ? Colors.accent :
              bmiCategory === 'Overweight' ? Colors.warning : Colors.danger
          }]}>
            {bmiCategory}
          </Text>
        </View>
        <View style={styles.bmiBar}>
          <View style={[styles.bmiSegment, { backgroundColor: '#2196F3', flex: 18.5 }]} />
          <View style={[styles.bmiSegment, { backgroundColor: Colors.accent, flex: 6.5 }]} />
          <View style={[styles.bmiSegment, { backgroundColor: Colors.warning, flex: 5 }]} />
          <View style={[styles.bmiSegment, { backgroundColor: Colors.danger, flex: 10 }]} />
        </View>
        <View style={styles.bmiLabels}>
          <Text style={styles.bmiLabel}>Under</Text>
          <Text style={styles.bmiLabel}>Normal</Text>
          <Text style={styles.bmiLabel}>Over</Text>
          <Text style={styles.bmiLabel}>Obese</Text>
        </View>
      </View>

      {/* Period Selector */}
      <View style={styles.periodRow}>
        {([7, 30, 90] as const).map((p) => (
          <TouchableOpacity
            key={p}
            style={[styles.periodBtn, period === p && styles.periodBtnActive]}
            onPress={() => setPeriod(p)}
          >
            <Text style={[styles.periodText, period === p && styles.periodTextActive]}>{p}D</Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* Weight Chart */}
      {weightChartData.length > 1 && (
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Weight Trend</Text>
          <LineChart
            data={weightChartData}
            width={280}
            height={180}
            color={Colors.accent}
            dataPointsColor={Colors.accent}
            textColor={Colors.textSecondary}
            textFontSize={10}
            xAxisLabelTextStyle={{ color: Colors.textSecondary, fontSize: 10 }}
            yAxisTextStyle={{ color: Colors.textSecondary, fontSize: 10 }}
            yAxisColor={Colors.border}
            xAxisColor={Colors.border}
            hideRules
            curved
            thickness={2}
            startFillColor={Colors.accent}
            startOpacity={0.2}
            endOpacity={0}
            areaChart
          />
        </View>
      )}

      {/* Calorie History */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Calorie History (7 Days)</Text>
        {calorieChartData.some((d) => d.value > 0) ? (
          <BarChart
            data={calorieChartData}
            width={280}
            height={180}
            barWidth={28}
            barBorderRadius={4}
            xAxisLabelTextStyle={{ color: Colors.textSecondary, fontSize: 10 }}
            yAxisTextStyle={{ color: Colors.textSecondary, fontSize: 10 }}
            yAxisColor={Colors.border}
            xAxisColor={Colors.border}
            hideRules
            noOfSections={4}
            showReferenceLine1
            referenceLine1Position={dailyCalorieGoal}
            referenceLine1Config={{ color: Colors.accent, dashWidth: 4, dashGap: 4 }}
          />
        ) : (
          <Text style={styles.emptyText}>No calorie data yet. Start logging food!</Text>
        )}
      </View>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: Colors.background },
  content: { padding: Spacing.md },
  card: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  cardTitle: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.text,
    marginBottom: Spacing.md,
  },
  weightInputRow: {
    flexDirection: 'row',
    gap: Spacing.sm,
  },
  weightInput: {
    flex: 1,
    backgroundColor: Colors.surface,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    color: Colors.text,
    fontSize: FontSize.lg,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  logBtn: {
    backgroundColor: Colors.accent,
    borderRadius: BorderRadius.sm,
    paddingHorizontal: Spacing.lg,
    justifyContent: 'center',
  },
  logBtnText: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: Colors.background,
  },
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  statBox: { alignItems: 'center' },
  statValue: {
    fontSize: FontSize.xl,
    fontWeight: '700',
    color: Colors.text,
  },
  statLabel: {
    fontSize: FontSize.sm,
    color: Colors.textSecondary,
    marginTop: 2,
  },
  bmiRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  bmiValue: {
    fontSize: FontSize.hero,
    fontWeight: '700',
    color: Colors.text,
  },
  bmiCategory: {
    fontSize: FontSize.lg,
    fontWeight: '600',
  },
  bmiBar: {
    flexDirection: 'row',
    height: 8,
    borderRadius: BorderRadius.full,
    overflow: 'hidden',
    marginBottom: Spacing.xs,
  },
  bmiSegment: {
    height: '100%',
  },
  bmiLabels: {
    flexDirection: 'row',
    justifyContent: 'space-around',
  },
  bmiLabel: {
    fontSize: FontSize.xs,
    color: Colors.textSecondary,
  },
  periodRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: Spacing.sm,
    marginBottom: Spacing.md,
  },
  periodBtn: {
    paddingHorizontal: Spacing.lg,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
    backgroundColor: Colors.card,
    borderWidth: 1,
    borderColor: Colors.border,
  },
  periodBtnActive: {
    backgroundColor: Colors.accent,
    borderColor: Colors.accent,
  },
  periodText: {
    fontSize: FontSize.md,
    fontWeight: '600',
    color: Colors.textSecondary,
  },
  periodTextActive: {
    color: Colors.background,
  },
  emptyText: {
    textAlign: 'center',
    color: Colors.textSecondary,
    fontSize: FontSize.md,
    paddingVertical: Spacing.lg,
  },
});
