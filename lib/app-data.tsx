import AsyncStorage from "@react-native-async-storage/async-storage";
import { createContext, ReactNode, useContext, useEffect, useMemo, useState } from "react";

import {
  AppData,
  DailyGoals,
  Food,
  FoodEntry,
  entriesWithoutDate,
  getLocalDate,
  makeDefaultData,
  MealId,
  Recipe,
  stableId,
} from "@/lib/nutrition";

const STORAGE_KEY = "shike-local-data-v1";

type AppDataContextValue = AppData & {
  hydrated: boolean;
  saveFood: (food: Omit<Food, "id" | "createdAt"> & { id?: string }) => string;
  deleteFood: (foodId: string) => void;
  toggleFavorite: (foodId: string) => void;
  addEntry: (input: Omit<FoodEntry, "id" | "createdAt">) => void;
  updateEntry: (entryId: string, input: Partial<Pick<FoodEntry, "amount" | "meal" | "date">>) => void;
  deleteEntry: (entryId: string) => void;
  deleteEntriesForDate: (date: string) => void;
  updateGoals: (goals: DailyGoals) => void;
  saveRecipe: (recipe: Omit<Recipe, "id" | "createdAt"> & { id?: string }) => void;
  deleteRecipe: (recipeId: string) => void;
  updateRemindersEnabled: (enabled: boolean) => void;
  clearData: () => void;
  entriesForDate: (date?: string) => FoodEntry[];
};

const AppDataContext = createContext<AppDataContextValue | null>(null);

function asValidData(value: unknown): value is AppData {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<AppData>;
  return Array.isArray(candidate.foods) && Array.isArray(candidate.entries) && !!candidate.goals && Array.isArray(candidate.recipes);
}

export function AppDataProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<AppData>(makeDefaultData);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    const hydrate = async () => {
      try {
        const raw = await AsyncStorage.getItem(STORAGE_KEY);
        if (raw) {
          const parsed: unknown = JSON.parse(raw);
          if (asValidData(parsed)) setData({ ...makeDefaultData(), ...parsed, remindersEnabled: parsed.remindersEnabled ?? false });
        }
      } finally {
        setHydrated(true);
      }
    };
    hydrate();
  }, []);

  useEffect(() => {
    if (hydrated) AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data, hydrated]);

  const value = useMemo<AppDataContextValue>(() => ({
    ...data,
    hydrated,
    saveFood: (food) => {
      const id = food.id ?? stableId("food");
      setData((previous) => {
        const nextFood: Food = {
          ...food,
          id,
          createdAt: previous.foods.find((item) => item.id === id)?.createdAt ?? new Date().toISOString(),
        };
        const exists = previous.foods.some((item) => item.id === id);
        return { ...previous, foods: exists ? previous.foods.map((item) => item.id === id ? nextFood : item) : [nextFood, ...previous.foods] };
      });
      return id;
    },
    deleteFood: (foodId) => setData((previous) => ({ ...previous, foods: previous.foods.filter((food) => food.id !== foodId) })),
    toggleFavorite: (foodId) => setData((previous) => ({
      ...previous,
      foods: previous.foods.map((food) => food.id === foodId ? { ...food, favorite: !food.favorite } : food),
    })),
    addEntry: (input) => setData((previous) => ({
      ...previous,
      entries: [{ ...input, id: stableId("entry"), createdAt: new Date().toISOString() }, ...previous.entries],
    })),
    updateEntry: (entryId, input) => setData((previous) => ({
      ...previous,
      entries: previous.entries.map((entry) => entry.id === entryId ? { ...entry, ...input } : entry),
    })),
    deleteEntry: (entryId) => setData((previous) => ({ ...previous, entries: previous.entries.filter((entry) => entry.id !== entryId) })),
    deleteEntriesForDate: (date) => setData((previous) => ({ ...previous, entries: entriesWithoutDate(previous.entries, date) })),
    updateGoals: (goals) => setData((previous) => ({ ...previous, goals })),
    saveRecipe: (recipe) => setData((previous) => {
      const id = recipe.id ?? stableId("recipe");
      const nextRecipe: Recipe = { ...recipe, id, createdAt: previous.recipes.find((item) => item.id === id)?.createdAt ?? new Date().toISOString() };
      const exists = previous.recipes.some((item) => item.id === id);
      return { ...previous, recipes: exists ? previous.recipes.map((item) => item.id === id ? nextRecipe : item) : [nextRecipe, ...previous.recipes] };
    }),
    deleteRecipe: (recipeId) => setData((previous) => ({ ...previous, recipes: previous.recipes.filter((recipe) => recipe.id !== recipeId) })),
    updateRemindersEnabled: (enabled) => setData((previous) => ({ ...previous, remindersEnabled: enabled })),
    clearData: () => setData(makeDefaultData()),
    entriesForDate: (date = getLocalDate()) => data.entries.filter((entry) => entry.date === date),
  }), [data, hydrated]);

  return <AppDataContext.Provider value={value}>{children}</AppDataContext.Provider>;
}

export function useAppData() {
  const context = useContext(AppDataContext);
  if (!context) throw new Error("useAppData 必须在 AppDataProvider 内调用");
  return context;
}
