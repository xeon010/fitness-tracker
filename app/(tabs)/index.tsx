import React, { useCallback } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, RefreshControl } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { format, addDays, subDays, parseISO } from 'date-fns';
import { useAppStore } from '../../store/useAppStore';
import CalorieRing from '../../components/CalorieRing';
import MacroBar from '../../components/MacroBar';
import MealSection from '../../components/MealSection';
import WaterTracker from '../../components/WaterTracker';
import { setWaterLog, deleteFoodLog } from '../../services/db';
import Toast from 'react-native-toast-message';
import { Colors, Spacing, BorderRadius, FontSize } from '../../constants/theme';

const MEALS = ['Breakfast', 'Lunch', 'Dinner', 'Snacks'] as const;

export default function HomeScreen() {
  const router = useRouter();
  const {
    selectedDate, setSelectedDate,
    dailyCalorieGoal, macroGoals,
    dailyTotals, foodLog, exerciseLog,
    streak, isLoading, refreshData, profile,
  } = useAppStore();

  const dateObj = parseISO(selectedDate);
  const isToday = selectedDate === format(new Date(), 'yyyy-MM-dd');

  const goToPrevDay = () => setSelectedDate(format(subDays(dateObj, 1), 'yyyy-MM-dd'));
  const goToNextDay = () => setSelectedDate(format(addDays(dateObj, 1), 'yyyy-MM-dd'));
  const goToToday = () => setSelectedDate(format(new Date(), 'yyyy-MM-dd'));

  const onRefresh = useCallback(async () => { await refreshData(); }, [refreshData]);

  // Refresh when date changes
  React.useEffect(() => { refreshData(); }, [selectedDate]);

  const netCalories = dailyTotals.calories - dailyTotals.exerciseCalories;

  const handleAddWater = async () => {
    const newCount = dailyTotals.waterGlasses + 1;
    await setWaterLog(selectedDate, newCount);
    await refreshData();
  };

  const handleRemoveWater = async () => {
    const newCount = Math.max(0, dailyTotals.waterGlasses - 1);
    await setWaterLog(selectedDate, newCount);
    await refreshData();
  };

  const handleDeleteFood = async (id: number) => {
    await deleteFoodLog(id);
    await refreshData();
    Toast.show({ type: 'success', text1: 'Food removed', visibilityTime: 1500 });
  };

  const handleAddFood = (meal: string) => {
    router.push({ pathname: '/diary', params: { meal: meal.toLowerCase() } });
  };

  const getMealItems = (meal: string) =>
    foodLog.filter((f) => f.meal.toLowerCase() === meal.toLowerCase());

  const getMealCalories = (meal: string) =>
    getMealItems(meal).reduce((sum, f) => sum + f.calories, 0);

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.content}
      refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={Colors.accent} />}
    >
      {/* Date Selector */}
      <View style={styles.dateSelector}>
        <TouchableOpacity onPress={goToPrevDay} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Ionicons name="chevron-back" size={24} color={Colors.text} />
        </TouchableOpacity>
        <TouchableOpacity onPress={goToToday}>
          <Text style={styles.dateText}>
            {isToday ? 'Today' : format(dateObj, 'EEE, MMM d')}
          </Text>
        </TouchableOpacity>
        <TouchableOpacity onPress={goToNextDay} hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}>
          <Ionicons name="chevron-forward" size={24} color={Colors.text} />
        </TouchableOpacity>
      </View>

      {/* Calorie Ring */}
      <View style={styles.ringContainer}>
        <CalorieRing consumed={netCalories} goal={dailyCalorieGoal} size={200} />
      </View>

      {/* Exercise Banner */}
      {dailyTotals.exerciseCalories > 0 && (
        <View style={styles.exerciseBanner}>
          <Ionicons name="flame" size={16} color={Colors.warning} />
          <Text style={styles.exerciseText}>
            {Math.round(dailyTotals.exerciseCalories)} kcal burned from exercise
          </Text>
        </View>
      )}

      {/* Macro Bars */}
      <View style={styles.macroSection}>
        <MacroBar label="Protein" current={dailyTotals.protein} goal={macroGoals.proteinGrams} color={Colors.protein} />
        <MacroBar label="Carbs" current={dailyTotals.carbs} goal={macroGoals.carbsGrams} color={Colors.carbs} />
        <MacroBar label="Fat" current={dailyTotals.fat} goal={macroGoals.fatGrams} color={Colors.fat} />
      </View>

      {/* Streak */}
      {streak > 0 && (
        <View style={styles.streakBanner}>
          <Ionicons name="flame" size={20} color="#FF6D00" />
          <Text style={styles.streakText}>{streak} day streak!</Text>
        </View>
      )}

      {/* Meal Sections */}
      {MEALS.map((meal) => (
        <MealSection
          key={meal}
          title={meal}
          items={getMealItems(meal)}
          totalCalories={getMealCalories(meal)}
          onAddPress={() => handleAddFood(meal)}
          onDeleteItem={handleDeleteFood}
          onEditItem={(item) => router.push({ pathname: '/food-detail', params: { editId: String(item.id) } })}
        />
      ))}

      {/* Water Tracker */}
      <WaterTracker
        glasses={dailyTotals.waterGlasses}
        goal={profile.waterGoal}
        onAdd={handleAddWater}
        onRemove={handleRemoveWater}
      />

      {/* Profile link */}
      <TouchableOpacity style={styles.profileLink} onPress={() => router.push('/profile')}>
        <Ionicons name="person-circle" size={22} color={Colors.accent} />
        <Text style={styles.profileText}>Profile & Goals</Text>
        <Ionicons name="chevron-forward" size={18} color={Colors.textSecondary} />
      </TouchableOpacity>

      <View style={{ height: 40 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: Colors.background,
  },
  content: {
    padding: Spacing.md,
  },
  dateSelector: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: Spacing.md,
  },
  dateText: {
    fontSize: FontSize.xl,
    fontWeight: '600',
    color: Colors.text,
  },
  ringContainer: {
    alignItems: 'center',
    marginVertical: Spacing.md,
  },
  exerciseBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.xs,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
  },
  exerciseText: {
    fontSize: FontSize.sm,
    color: Colors.warning,
  },
  macroSection: {
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.md,
  },
  streakBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: Spacing.sm,
    paddingVertical: Spacing.sm,
    marginBottom: Spacing.md,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.sm,
  },
  streakText: {
    fontSize: FontSize.lg,
    fontWeight: '600',
    color: '#FF6D00',
  },
  profileLink: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.sm,
    backgroundColor: Colors.card,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginTop: Spacing.sm,
  },
  profileText: {
    flex: 1,
    fontSize: FontSize.lg,
    color: Colors.text,
  },
});
