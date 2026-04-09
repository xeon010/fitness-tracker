import { getCachedFood, cacheFood, searchCustomFoods } from './db';

export type NutritionItem = {
  id: string;
  name: string;
  brand?: string;
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
  servingSize?: number;
  servingLabel?: string;
  source: 'openfoodfacts' | 'usda' | 'custom';
  barcode?: string;
};

const USDA_API_KEY = process.env.EXPO_PUBLIC_USDA_API_KEY || 'DEMO_KEY';
const TIMEOUT_MS = 5000;

function createAbortController(): { controller: AbortController; timeout: ReturnType<typeof setTimeout> } {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  return { controller, timeout };
}

// Open Food Facts
function parseOFFProduct(product: any, barcode?: string): NutritionItem | null {
  if (!product || !product.product_name) return null;
  const n = product.nutriments || {};
  return {
    id: `off-${product.code || barcode || Date.now()}`,
    name: product.product_name,
    brand: product.brands || undefined,
    calories: n['energy-kcal_100g'] || n['energy-kcal'] || 0,
    protein: n.proteins_100g || n.proteins || 0,
    carbs: n.carbohydrates_100g || n.carbohydrates || 0,
    fat: n.fat_100g || n.fat || 0,
    servingSize: parseServingSize(product.serving_size),
    servingLabel: product.serving_size || undefined,
    source: 'openfoodfacts',
    barcode: product.code || barcode,
  };
}

function parseServingSize(s?: string): number | undefined {
  if (!s) return undefined;
  const match = s.match(/(\d+\.?\d*)\s*g/i);
  return match ? parseFloat(match[1]) : undefined;
}

// USDA
function parseUSDAFood(food: any): NutritionItem | null {
  if (!food || !food.description) return null;
  const nutrients: Record<string, number> = {};
  (food.foodNutrients || []).forEach((n: any) => {
    if (n.nutrientName === 'Energy') nutrients.calories = n.value || 0;
    if (n.nutrientName === 'Protein') nutrients.protein = n.value || 0;
    if (n.nutrientName === 'Carbohydrate, by difference') nutrients.carbs = n.value || 0;
    if (n.nutrientName === 'Total lipid (fat)') nutrients.fat = n.value || 0;
  });
  return {
    id: `usda-${food.fdcId}`,
    name: food.description,
    brand: food.brandName || food.brandOwner || undefined,
    calories: nutrients.calories || 0,
    protein: nutrients.protein || 0,
    carbs: nutrients.carbs || 0,
    fat: nutrients.fat || 0,
    servingSize: food.servingSize || undefined,
    servingLabel: food.servingSizeUnit ? `${food.servingSize || ''} ${food.servingSizeUnit}` : undefined,
    source: 'usda',
  };
}

export async function searchByBarcode(barcode: string): Promise<NutritionItem | null> {
  // Check local cache first
  try {
    const cached = await getCachedFood(barcode);
    if (cached) return cached as NutritionItem;
  } catch {}

  // Try Open Food Facts
  try {
    const { controller, timeout } = createAbortController();
    const res = await fetch(
      `https://world.openfoodfacts.org/api/v2/product/${barcode}.json`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);
    if (res.ok) {
      const data = await res.json();
      if (data.status === 1 && data.product) {
        const item = parseOFFProduct(data.product, barcode);
        if (item && item.calories > 0) {
          try { await cacheFood(barcode, item); } catch {}
          return item;
        }
      }
    }
  } catch {}

  // Fallback to USDA
  try {
    const { controller, timeout } = createAbortController();
    const res = await fetch(
      `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(barcode)}&api_key=${USDA_API_KEY}`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);
    if (res.ok) {
      const data = await res.json();
      if (data.foods && data.foods.length > 0) {
        const item = parseUSDAFood(data.foods[0]);
        if (item) {
          item.barcode = barcode;
          try { await cacheFood(barcode, item); } catch {}
          return item;
        }
      }
    }
  } catch {}

  return null;
}

export async function searchByText(query: string): Promise<NutritionItem[]> {
  const results: NutritionItem[] = [];
  const seen = new Set<string>();

  const addResult = (item: NutritionItem | null) => {
    if (!item) return;
    const key = `${item.name.toLowerCase()}-${item.brand?.toLowerCase() || ''}`;
    if (!seen.has(key)) {
      seen.add(key);
      results.push(item);
    }
  };

  // Search all sources in parallel
  const [offResults, usdaResults, customResults] = await Promise.allSettled([
    searchOpenFoodFacts(query),
    searchUSDA(query),
    searchLocalCustomFoods(query),
  ]);

  if (offResults.status === 'fulfilled') offResults.value.forEach(addResult);
  if (customResults.status === 'fulfilled') customResults.value.forEach(addResult);
  if (usdaResults.status === 'fulfilled') usdaResults.value.forEach(addResult);

  return results.slice(0, 30);
}

async function searchOpenFoodFacts(query: string): Promise<NutritionItem[]> {
  try {
    const { controller, timeout } = createAbortController();
    const res = await fetch(
      `https://world.openfoodfacts.org/cgi/search.pl?search_terms=${encodeURIComponent(query)}&json=1&page_size=20`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.products || [])
      .map((p: any) => parseOFFProduct(p))
      .filter((i: NutritionItem | null): i is NutritionItem => i !== null && i.calories > 0);
  } catch {
    return [];
  }
}

async function searchUSDA(query: string): Promise<NutritionItem[]> {
  try {
    const { controller, timeout } = createAbortController();
    const res = await fetch(
      `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&pageSize=10&api_key=${USDA_API_KEY}`,
      { signal: controller.signal }
    );
    clearTimeout(timeout);
    if (!res.ok) return [];
    const data = await res.json();
    return (data.foods || [])
      .map((f: any) => parseUSDAFood(f))
      .filter((i: NutritionItem | null): i is NutritionItem => i !== null);
  } catch {
    return [];
  }
}

async function searchLocalCustomFoods(query: string): Promise<NutritionItem[]> {
  try {
    const foods = await searchCustomFoods(query);
    return foods.map(f => ({
      id: `custom-${f.id}`,
      name: f.name,
      brand: f.brand || undefined,
      calories: f.calories,
      protein: f.protein,
      carbs: f.carbs,
      fat: f.fat,
      servingSize: f.serving_g || undefined,
      servingLabel: f.serving_label || undefined,
      source: 'custom' as const,
      barcode: f.barcode || undefined,
    }));
  } catch {
    return [];
  }
}
