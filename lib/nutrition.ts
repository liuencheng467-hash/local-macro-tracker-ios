export type MealId = "breakfast" | "lunch" | "dinner" | "snack";

export type Nutrients = {
  calories: number;
  protein: number;
  carbs: number;
  fat: number;
};

export type Food = {
  id: string;
  name: string;
  category: string;
  unit: "g" | "ml" | "个" | "份";
  baseAmount: number;
  nutrients: Nutrients;
  favorite: boolean;
  custom: boolean;
  createdAt: string;
};

export type FoodEntry = {
  id: string;
  foodId: string;
  foodName: string;
  foodUnit: Food["unit"];
  foodBaseAmount: number;
  foodNutrients: Nutrients;
  amount: number;
  meal: MealId;
  date: string;
  createdAt: string;
};

export type DailyGoals = Nutrients & {
  goalType: "减脂" | "维持" | "增肌";
  initialized: boolean;
};

export type Recipe = {
  id: string;
  name: string;
  items: Array<{ foodId: string; amount: number }>;
  createdAt: string;
};

export type AppData = {
  foods: Food[];
  entries: FoodEntry[];
  goals: DailyGoals;
  recipes: Recipe[];
  remindersEnabled: boolean;
};

export const MEALS: Array<{ id: MealId; label: string; subtitle: string; icon: string }> = [
  { id: "breakfast", label: "早餐", subtitle: "开启新的一天", icon: "☀" },
  { id: "lunch", label: "午餐", subtitle: "补足今日能量", icon: "◐" },
  { id: "dinner", label: "晚餐", subtitle: "为今天收尾", icon: "☾" },
  { id: "snack", label: "加餐", subtitle: "灵活补充营养", icon: "✦" },
];

export const EMPTY_NUTRIENTS: Nutrients = { calories: 0, protein: 0, carbs: 0, fat: 0 };

/** 依据营养学通用换算：蛋白质 4、碳水 4、脂肪 9 kcal/g。 */
export const caloriesFromMacros = (nutrients: Pick<Nutrients, "protein" | "carbs" | "fat">) =>
  Math.round((nutrients.protein * 4 + nutrients.carbs * 4 + nutrients.fat * 9) * 10) / 10;

export const DEFAULT_GOALS: DailyGoals = {
  calories: 2000,
  protein: 120,
  carbs: 230,
  fat: 65,
  goalType: "维持",
  initialized: false,
};

const now = "2026-08-14T00:00:00.000Z";

export const SEED_FOODS: Food[] = [
  {
    id: "seed-oats",
    name: "燕麦片",
    category: "主食",
    unit: "g",
    baseAmount: 100,
    nutrients: { calories: 367, protein: 15, carbs: 61, fat: 6.7 },
    favorite: false,
    custom: false,
    createdAt: now,
  },
  {
    id: "seed-rice",
    name: "米饭（熟）",
    category: "主食",
    unit: "g",
    baseAmount: 100,
    nutrients: { calories: 116, protein: 2.6, carbs: 25.9, fat: 0.3 },
    favorite: false,
    custom: false,
    createdAt: now,
  },
  {
    id: "seed-chicken",
    name: "鸡胸肉（熟）",
    category: "肉蛋奶",
    unit: "g",
    baseAmount: 100,
    nutrients: { calories: 165, protein: 31, carbs: 0, fat: 3.6 },
    favorite: true,
    custom: false,
    createdAt: now,
  },
  {
    id: "seed-egg",
    name: "鸡蛋",
    category: "肉蛋奶",
    unit: "个",
    baseAmount: 1,
    nutrients: { calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8 },
    favorite: true,
    custom: false,
    createdAt: now,
  },
  {
    id: "seed-broccoli",
    name: "西兰花（熟）",
    category: "蔬菜",
    unit: "g",
    baseAmount: 100,
    nutrients: { calories: 35, protein: 2.4, carbs: 7.2, fat: 0.4 },
    favorite: false,
    custom: false,
    createdAt: now,
  },
  {
    id: "seed-banana",
    name: "香蕉",
    category: "水果",
    unit: "g",
    baseAmount: 100,
    nutrients: { calories: 93, protein: 1.4, carbs: 22, fat: 0.3 },
    favorite: false,
    custom: false,
    createdAt: now,
  },
  {
    id: "seed-yogurt",
    name: "无糖希腊酸奶",
    category: "肉蛋奶",
    unit: "g",
    baseAmount: 100,
    nutrients: { calories: 97, protein: 9, carbs: 4, fat: 4.5 },
    favorite: false,
    custom: false,
    createdAt: now,
  },
  {
    id: "seed-avocado",
    name: "牛油果",
    category: "水果",
    unit: "g",
    baseAmount: 100,
    nutrients: { calories: 160, protein: 2, carbs: 8.5, fat: 14.7 },
    favorite: false,
    custom: false,
    createdAt: now,
  },
];

export const makeDefaultData = (): AppData => ({
  foods: SEED_FOODS,
  entries: [],
  goals: DEFAULT_GOALS,
  recipes: [],
  remindersEnabled: false,
});

export const getLocalDate = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

export const sumNutrients = (items: Array<Nutrients | FoodEntry>) =>
  items.reduce<Nutrients>((total, item) => {
    const nutrients = "foodNutrients" in item ? entryNutrients(item) : item;
    return {
      calories: total.calories + nutrients.calories,
      protein: total.protein + nutrients.protein,
      carbs: total.carbs + nutrients.carbs,
      fat: total.fat + nutrients.fat,
    };
  }, { ...EMPTY_NUTRIENTS });

export type DailyHistory = {
  date: string;
  entries: FoodEntry[];
  total: Nutrients;
};

/** 将本地饮食记录按日期倒序归档，用于历史页面逐日回看。 */
export const dailyHistories = (entries: FoodEntry[]): DailyHistory[] => {
  const grouped = entries.reduce<Record<string, FoodEntry[]>>((result, entry) => {
    result[entry.date] = [...(result[entry.date] ?? []), entry];
    return result;
  }, {});
  return Object.entries(grouped)
    .sort(([left], [right]) => right.localeCompare(left))
    .map(([date, dayEntries]) => ({ date, entries: dayEntries, total: sumNutrients(dayEntries) }));
};

/** 移除某个日期的全部条目，供历史记录的整日删除操作使用。 */
export const entriesWithoutDate = (entries: FoodEntry[], date: string) =>
  entries.filter((entry) => entry.date !== date);

export const nutrientsForAmount = (food: Pick<Food, "baseAmount" | "nutrients">, amount: number): Nutrients => {
  const ratio = food.baseAmount > 0 ? amount / food.baseAmount : 0;
  return {
    calories: food.nutrients.calories * ratio,
    protein: food.nutrients.protein * ratio,
    carbs: food.nutrients.carbs * ratio,
    fat: food.nutrients.fat * ratio,
  };
};

export const entryNutrients = (entry: FoodEntry) =>
  nutrientsForAmount({ baseAmount: entry.foodBaseAmount, nutrients: entry.foodNutrients }, entry.amount);

export const round = (value: number, decimals = 1) => {
  const multiplier = 10 ** decimals;
  return Math.round(value * multiplier) / multiplier;
};

export const formatGrams = (value: number) => `${round(value)} g`;

export const formatCalories = (value: number) => `${Math.round(value)} kcal`;

export const completion = (value: number, target: number) => (target > 0 ? value / target : 0);

export const stableId = (prefix: string) => `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
