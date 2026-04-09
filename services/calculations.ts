export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'veryActive';
export type GoalType = 'lose' | 'maintain' | 'gain';
export type MacroSplit = { protein: number; carbs: number; fat: number };
export type MacroGoals = { proteinGrams: number; carbsGrams: number; fatGrams: number };

const ACTIVITY_MULTIPLIERS: Record<ActivityLevel, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  veryActive: 1.9,
};

export function calculateBMR(weightKg: number, heightCm: number, age: number, sex: 'male' | 'female'): number {
  const base = 10 * weightKg + 6.25 * heightCm - 5 * age;
  return sex === 'male' ? base + 5 : base - 161;
}

export function calculateTDEE(bmr: number, activityLevel: ActivityLevel): number {
  return Math.round(bmr * ACTIVITY_MULTIPLIERS[activityLevel]);
}

export function calculateCalorieGoal(tdee: number, goal: GoalType): number {
  switch (goal) {
    case 'lose': return tdee - 500;
    case 'gain': return tdee + 300;
    default: return tdee;
  }
}

export function calculateMacroGoals(
  calorieGoal: number,
  split: MacroSplit = { protein: 30, carbs: 40, fat: 30 }
): MacroGoals {
  return {
    proteinGrams: Math.round((calorieGoal * (split.protein / 100)) / 4),
    carbsGrams: Math.round((calorieGoal * (split.carbs / 100)) / 4),
    fatGrams: Math.round((calorieGoal * (split.fat / 100)) / 9),
  };
}

export function calculateBMI(weightKg: number, heightCm: number): number {
  const heightM = heightCm / 100;
  return parseFloat((weightKg / (heightM * heightM)).toFixed(1));
}

export function getBMICategory(bmi: number): string {
  if (bmi < 18.5) return 'Underweight';
  if (bmi < 25) return 'Normal';
  if (bmi < 30) return 'Overweight';
  return 'Obese';
}

export function calculateExerciseCalories(met: number, weightKg: number, durationMinutes: number): number {
  return Math.round(met * weightKg * (durationMinutes / 60));
}

export const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sedentary (little/no exercise)',
  light: 'Lightly Active (1-3 days/week)',
  moderate: 'Moderately Active (3-5 days/week)',
  active: 'Active (6-7 days/week)',
  veryActive: 'Very Active (hard exercise daily)',
};

export const GOAL_LABELS: Record<GoalType, string> = {
  lose: 'Lose Weight (-500 kcal/day)',
  maintain: 'Maintain Weight',
  gain: 'Gain Muscle (+300 kcal/day)',
};
