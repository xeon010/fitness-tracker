import * as SQLite from 'expo-sqlite';

// Types
export type FoodLogEntry = {
  id?: number;
  date: string;
  meal: string;
  food_name: string;
  brand?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  serving_g: number;
  serving_label?: string;
  barcode?: string;
  source: string;
  created_at?: string;
};

export type WeightLogEntry = {
  id?: number;
  date: string;
  weight_kg: number;
  created_at?: string;
};

export type ExerciseLogEntry = {
  id?: number;
  date: string;
  exercise_name: string;
  duration_min: number;
  calories_burned: number;
  met_value: number;
};

export type CustomFood = {
  id?: number;
  name: string;
  brand?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  serving_g?: number;
  serving_label?: string;
  barcode?: string;
};

export type Recipe = {
  id?: number;
  name: string;
  servings: number;
  created_at?: string;
};

export type RecipeIngredient = {
  id?: number;
  recipe_id?: number;
  food_name: string;
  grams: number;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

// Singleton DB instance
let db: SQLite.SQLiteDatabase | null = null;

export async function initDatabase(): Promise<void> {
  if (db) return;
  db = await SQLite.openDatabaseAsync('fittrack.db');

  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS food_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      meal TEXT NOT NULL,
      food_name TEXT NOT NULL,
      brand TEXT,
      calories REAL DEFAULT 0,
      protein REAL DEFAULT 0,
      carbs REAL DEFAULT 0,
      fat REAL DEFAULT 0,
      serving_g REAL DEFAULT 0,
      serving_label TEXT,
      barcode TEXT,
      source TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS weight_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,
      weight_kg REAL NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS water_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL UNIQUE,
      glasses INTEGER DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS exercise_log (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT NOT NULL,
      exercise_name TEXT NOT NULL,
      duration_min INTEGER DEFAULT 0,
      calories_burned REAL DEFAULT 0,
      met_value REAL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS custom_foods (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      brand TEXT,
      calories REAL DEFAULT 0,
      protein REAL DEFAULT 0,
      carbs REAL DEFAULT 0,
      fat REAL DEFAULT 0,
      serving_g REAL,
      serving_label TEXT,
      barcode TEXT
    );

    CREATE TABLE IF NOT EXISTS recipes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      servings INTEGER DEFAULT 1,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS recipe_ingredients (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      recipe_id INTEGER NOT NULL,
      food_name TEXT NOT NULL,
      grams REAL DEFAULT 0,
      calories REAL DEFAULT 0,
      protein REAL DEFAULT 0,
      carbs REAL DEFAULT 0,
      fat REAL DEFAULT 0,
      FOREIGN KEY(recipe_id) REFERENCES recipes(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS food_cache (
      barcode TEXT PRIMARY KEY,
      data TEXT NOT NULL,
      cached_at TEXT DEFAULT (datetime('now'))
    );
  `);
}

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) await initDatabase();
  return db!;
}

// Food Log
export async function addFoodLog(entry: FoodLogEntry): Promise<void> {
  const d = await getDb();
  await d.runAsync(
    `INSERT INTO food_log (date, meal, food_name, brand, calories, protein, carbs, fat, serving_g, serving_label, barcode, source)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [entry.date, entry.meal, entry.food_name, entry.brand ?? null, entry.calories, entry.protein,
     entry.carbs, entry.fat, entry.serving_g, entry.serving_label ?? null, entry.barcode ?? null, entry.source]
  );
}

export async function getFoodLogsByDate(date: string): Promise<FoodLogEntry[]> {
  const d = await getDb();
  return d.getAllAsync<FoodLogEntry>('SELECT * FROM food_log WHERE date = ? ORDER BY created_at ASC', [date]);
}

export async function deleteFoodLog(id: number): Promise<void> {
  const d = await getDb();
  await d.runAsync('DELETE FROM food_log WHERE id = ?', [id]);
}

export async function updateFoodLog(id: number, updates: Partial<FoodLogEntry>): Promise<void> {
  const d = await getDb();
  const fields: string[] = [];
  const values: any[] = [];
  for (const [key, value] of Object.entries(updates)) {
    if (key !== 'id') {
      fields.push(`${key} = ?`);
      values.push(value);
    }
  }
  if (fields.length === 0) return;
  values.push(id);
  await d.runAsync(`UPDATE food_log SET ${fields.join(', ')} WHERE id = ?`, values);
}

// Weight Log
export async function addWeightLog(date: string, weightKg: number): Promise<void> {
  const d = await getDb();
  await d.runAsync(
    `INSERT OR REPLACE INTO weight_log (date, weight_kg) VALUES (?, ?)`,
    [date, weightKg]
  );
}

export async function getWeightLogs(limit: number = 90): Promise<WeightLogEntry[]> {
  const d = await getDb();
  return d.getAllAsync<WeightLogEntry>('SELECT * FROM weight_log ORDER BY date DESC LIMIT ?', [limit]);
}

export async function getWeightLogByDate(date: string): Promise<WeightLogEntry | null> {
  const d = await getDb();
  return d.getFirstAsync<WeightLogEntry>('SELECT * FROM weight_log WHERE date = ?', [date]);
}

// Water Log
export async function getWaterLog(date: string): Promise<number> {
  const d = await getDb();
  const row = await d.getFirstAsync<{ glasses: number }>('SELECT glasses FROM water_log WHERE date = ?', [date]);
  return row?.glasses ?? 0;
}

export async function setWaterLog(date: string, glasses: number): Promise<void> {
  const d = await getDb();
  await d.runAsync(
    `INSERT OR REPLACE INTO water_log (date, glasses) VALUES (?, ?)`,
    [date, glasses]
  );
}

// Exercise Log
export async function addExerciseLog(entry: ExerciseLogEntry): Promise<void> {
  const d = await getDb();
  await d.runAsync(
    `INSERT INTO exercise_log (date, exercise_name, duration_min, calories_burned, met_value)
     VALUES (?, ?, ?, ?, ?)`,
    [entry.date, entry.exercise_name, entry.duration_min, entry.calories_burned, entry.met_value]
  );
}

export async function getExerciseLogsByDate(date: string): Promise<ExerciseLogEntry[]> {
  const d = await getDb();
  return d.getAllAsync<ExerciseLogEntry>('SELECT * FROM exercise_log WHERE date = ?', [date]);
}

export async function deleteExerciseLog(id: number): Promise<void> {
  const d = await getDb();
  await d.runAsync('DELETE FROM exercise_log WHERE id = ?', [id]);
}

// Custom Foods
export async function addCustomFood(food: CustomFood): Promise<void> {
  const d = await getDb();
  await d.runAsync(
    `INSERT INTO custom_foods (name, brand, calories, protein, carbs, fat, serving_g, serving_label, barcode)
     VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    [food.name, food.brand ?? null, food.calories, food.protein, food.carbs, food.fat,
     food.serving_g ?? null, food.serving_label ?? null, food.barcode ?? null]
  );
}

export async function getCustomFoods(): Promise<CustomFood[]> {
  const d = await getDb();
  return d.getAllAsync<CustomFood>('SELECT * FROM custom_foods ORDER BY name ASC');
}

export async function searchCustomFoods(query: string): Promise<CustomFood[]> {
  const d = await getDb();
  return d.getAllAsync<CustomFood>(
    'SELECT * FROM custom_foods WHERE name LIKE ? OR brand LIKE ? LIMIT 20',
    [`%${query}%`, `%${query}%`]
  );
}

// Recipes
export async function addRecipe(name: string, servings: number, ingredients: RecipeIngredient[]): Promise<number> {
  const d = await getDb();
  const result = await d.runAsync(
    'INSERT INTO recipes (name, servings) VALUES (?, ?)',
    [name, servings]
  );
  const recipeId = result.lastInsertRowId;
  for (const ing of ingredients) {
    await d.runAsync(
      `INSERT INTO recipe_ingredients (recipe_id, food_name, grams, calories, protein, carbs, fat)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [recipeId, ing.food_name, ing.grams, ing.calories, ing.protein, ing.carbs, ing.fat]
    );
  }
  return recipeId;
}

export async function getRecipes(): Promise<Recipe[]> {
  const d = await getDb();
  return d.getAllAsync<Recipe>('SELECT * FROM recipes ORDER BY name ASC');
}

export async function getRecipeIngredients(recipeId: number): Promise<RecipeIngredient[]> {
  const d = await getDb();
  return d.getAllAsync<RecipeIngredient>(
    'SELECT * FROM recipe_ingredients WHERE recipe_id = ?',
    [recipeId]
  );
}

// Food Cache
export async function getCachedFood(barcode: string): Promise<any | null> {
  const d = await getDb();
  const row = await d.getFirstAsync<{ data: string }>('SELECT data FROM food_cache WHERE barcode = ?', [barcode]);
  if (row) {
    try { return JSON.parse(row.data); } catch { return null; }
  }
  return null;
}

export async function cacheFood(barcode: string, data: any): Promise<void> {
  const d = await getDb();
  await d.runAsync(
    'INSERT OR REPLACE INTO food_cache (barcode, data) VALUES (?, ?)',
    [barcode, JSON.stringify(data)]
  );
}

// Export Data
export async function exportAllData(): Promise<string> {
  const d = await getDb();
  const logs = await d.getAllAsync<FoodLogEntry>('SELECT * FROM food_log ORDER BY date DESC, meal ASC');
  const header = 'Date,Meal,Food,Brand,Calories,Protein,Carbs,Fat,Serving(g),Serving Label,Source\n';
  const rows = logs.map(l =>
    `${l.date},${l.meal},"${l.food_name}","${l.brand ?? ''}",${l.calories},${l.protein},${l.carbs},${l.fat},${l.serving_g},"${l.serving_label ?? ''}",${l.source}`
  ).join('\n');
  return header + rows;
}
