import { create } from 'zustand';
import { format } from 'date-fns';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  getFoodLogsByDate,
  getExerciseLogsByDate,
  getWaterLog,
  type FoodLogEntry,
  type ExerciseLogEntry,
} from '../services/db';
import {
  calculateBMR,
  calculateTDEE,
  calculateCalorieGoal,
  calculateMacroGoals,
  type ActivityLevel,
  type GoalType,
  type MacroSplit,
} from '../services/calculations';

export type UserProfile = {
  name: string;
  age: number;
  heightCm: number;
  weightKg: number;
  sex: 'male' | 'female';
  activityLevel: ActivityLevel;
  goal: GoalType;
  units: 'metric' | 'imperial';
  waterGoal: number;
  macroSplit: MacroSplit;
};

export type DailyTotals = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  exerciseCalories: number;
  waterGlasses: number;
};

const DEFAULT_PROFILE: UserProfile = {
  name: '',
  age: 30,
  heightCm: 175,
  weightKg: 75,
  sex: 'male',
  activityLevel: 'moderate',
  goal: 'lose',
  units: 'metric',
  waterGoal: 8,
  macroSplit: { protein: 30, carbs: 40, fat: 30 },
};

function computeCalorieGoal(profile: UserProfile): number {
  const bmr = calculateBMR(profile.weightKg, profile.heightCm, profile.age, profile.sex);
  const tdee = calculateTDEE(bmr, profile.activityLevel);
  return calculateCalorieGoal(tdee, profile.goal);
}

type AppState = {
  selectedDate: string;
  setSelectedDate: (date: string) => void;

  profile: UserProfile;
  setProfile: (updates: Partial<UserProfile>) => void;
  isProfileSetup: boolean;
  hydrateProfile: () => Promise<void>;

  dailyCalorieGoal: number;
  setDailyCalorieGoal: (goal: number) => void;
  macroGoals: { proteinGrams: number; carbsGrams: number; fatGrams: number };

  dailyTotals: DailyTotals;
  setDailyTotals: (totals: Partial<DailyTotals>) => void;

  foodLog: FoodLogEntry[];
  setFoodLog: (log: FoodLogEntry[]) => void;

  exerciseLog: ExerciseLogEntry[];
  setExerciseLog: (log: ExerciseLogEntry[]) => void;

  streak: number;
  setStreak: (n: number) => void;

  isLoading: boolean;
  setIsLoading: (v: boolean) => void;

  refreshData: () => Promise<void>;
};

const initialMacroGoals = calculateMacroGoals(2000, DEFAULT_PROFILE.macroSplit);

export const useAppStore = create<AppState>((set, get) => ({
  selectedDate: format(new Date(), 'yyyy-MM-dd'),
  setSelectedDate: (date) => set({ selectedDate: date }),

  profile: DEFAULT_PROFILE,
  isProfileSetup: false,

  hydrateProfile: async () => {
    try {
      const json = await AsyncStorage.getItem('profile');
      const isSetup = await AsyncStorage.getItem('isProfileSetup');
      if (json) {
        const profile = { ...DEFAULT_PROFILE, ...JSON.parse(json) };
        const setup = isSetup === 'true';
        const goal = setup ? computeCalorieGoal(profile) : 2000;
        const macros = calculateMacroGoals(goal, profile.macroSplit);
        set({ profile, isProfileSetup: setup, dailyCalorieGoal: goal, macroGoals: macros });
      }
    } catch {}
  },

  setProfile: (updates) => {
    const current = get().profile;
    const newProfile = { ...current, ...updates };
    // Persist async
    AsyncStorage.setItem('profile', JSON.stringify(newProfile));
    AsyncStorage.setItem('isProfileSetup', 'true');
    const goal = computeCalorieGoal(newProfile);
    const macros = calculateMacroGoals(goal, newProfile.macroSplit);
    set({
      profile: newProfile,
      isProfileSetup: true,
      dailyCalorieGoal: goal,
      macroGoals: macros,
    });
  },

  dailyCalorieGoal: 2000,
  setDailyCalorieGoal: (goal) => {
    const macros = calculateMacroGoals(goal, get().profile.macroSplit);
    set({ dailyCalorieGoal: goal, macroGoals: macros });
  },
  macroGoals: initialMacroGoals,

  dailyTotals: { calories: 0, protein: 0, carbs: 0, fat: 0, exerciseCalories: 0, waterGlasses: 0 },
  setDailyTotals: (totals) => set((state) => ({ dailyTotals: { ...state.dailyTotals, ...totals } })),

  foodLog: [],
  setFoodLog: (log) => set({ foodLog: log }),

  exerciseLog: [],
  setExerciseLog: (log) => set({ exerciseLog: log }),

  streak: 0,
  setStreak: (n) => set({ streak: n }),

  isLoading: false,
  setIsLoading: (v) => set({ isLoading: v }),

  refreshData: async () => {
    const { selectedDate, profile, isProfileSetup } = get();
    set({ isLoading: true });

    try {
      const [foods, exerciseItems, water] = await Promise.all([
        getFoodLogsByDate(selectedDate),
        getExerciseLogsByDate(selectedDate),
        getWaterLog(selectedDate),
      ]);

      const totals = foods.reduce(
        (acc, f) => ({
          calories: acc.calories + f.calories,
          protein: acc.protein + f.protein,
          carbs: acc.carbs + f.carbs,
          fat: acc.fat + f.fat,
        }),
        { calories: 0, protein: 0, carbs: 0, fat: 0 }
      );

      const exerciseCalories = exerciseItems.reduce((sum, e) => sum + e.calories_burned, 0);

      let calorieGoal = get().dailyCalorieGoal;
      if (isProfileSetup) {
        calorieGoal = computeCalorieGoal(profile);
      }
      const macros = calculateMacroGoals(calorieGoal, profile.macroSplit);

      set({
        foodLog: foods,
        exerciseLog: exerciseItems,
        dailyTotals: {
          calories: totals.calories,
          protein: totals.protein,
          carbs: totals.carbs,
          fat: totals.fat,
          exerciseCalories,
          waterGlasses: water,
        },
        dailyCalorieGoal: calorieGoal,
        macroGoals: macros,
        isLoading: false,
      });
    } catch (e) {
      set({ isLoading: false });
    }
  },
}));
