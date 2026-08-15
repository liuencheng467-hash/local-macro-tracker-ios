import { describe, expect, it } from "vitest";

import { caloriesFromMacros, dailyHistories, entriesWithoutDate, entryNutrients, FoodEntry, nutrientsForAmount, sumNutrients } from "../lib/nutrition";

describe("营养素计算", () => {
  it("按食物基础重量正确换算份量营养值", () => {
    const result = nutrientsForAmount({ baseAmount: 100, nutrients: { calories: 165, protein: 31, carbs: 0, fat: 3.6 } }, 150);
    expect(result).toEqual({ calories: 247.5, protein: 46.5, carbs: 0, fat: 5.4 });
  });

  it("能够按记录时保存的食物快照计算营养值", () => {
    const result = entryNutrients({
      id: "entry-1",
      foodId: "chicken",
      foodName: "鸡胸肉",
      foodUnit: "g",
      foodBaseAmount: 100,
      foodNutrients: { calories: 165, protein: 31, carbs: 0, fat: 3.6 },
      amount: 80,
      meal: "lunch",
      date: "2026-08-14",
      createdAt: "2026-08-14T12:00:00.000Z",
    });
    expect(result.calories).toBe(132);
    expect(result.protein).toBeCloseTo(24.8, 6);
    expect(result.carbs).toBe(0);
    expect(result.fat).toBeCloseTo(2.88, 6);
  });

  it("能够准确汇总多条饮食记录的热量和三大营养素", () => {
    const result = sumNutrients([
      { calories: 300, protein: 25, carbs: 30, fat: 9 },
      { calories: 220, protein: 12, carbs: 40, fat: 3 },
    ]);
    expect(result).toEqual({ calories: 520, protein: 37, carbs: 70, fat: 12 });
  });

  it("按蛋白质、碳水和脂肪自动计算热量", () => {
    expect(caloriesFromMacros({ protein: 31, carbs: 0, fat: 3.6 })).toBe(156.4);
    expect(caloriesFromMacros({ protein: 12.5, carbs: 30.2, fat: 8.1 })).toBe(243.7);
  });

  it("按日期倒序归档每日记录，并保留当天营养合计", () => {
    const records = dailyHistories([
      { id: "entry-old", foodId: "rice", foodName: "米饭", foodUnit: "g", foodBaseAmount: 100, foodNutrients: { calories: 116, protein: 2.6, carbs: 25.9, fat: 0.3 }, amount: 100, meal: "lunch", date: "2026-08-11", createdAt: "2026-08-11T12:00:00Z" },
      { id: "entry-today-a", foodId: "egg", foodName: "鸡蛋", foodUnit: "个", foodBaseAmount: 1, foodNutrients: { calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8 }, amount: 1, meal: "breakfast", date: "2026-08-14", createdAt: "2026-08-14T08:00:00Z" },
      { id: "entry-today-b", foodId: "banana", foodName: "香蕉", foodUnit: "g", foodBaseAmount: 100, foodNutrients: { calories: 93, protein: 1.4, carbs: 22, fat: 0.3 }, amount: 100, meal: "snack", date: "2026-08-14", createdAt: "2026-08-14T16:00:00Z" },
    ]);
    expect(records.map((day) => day.date)).toEqual(["2026-08-14", "2026-08-11"]);
    expect(records[0].entries).toHaveLength(2);
    expect(records[0].total.calories).toBe(165);
  });

  it("删除某一天时只移除该日期的全部条目", () => {
    const entries: FoodEntry[] = [
      { id: "entry-1", foodId: "egg", foodName: "鸡蛋", foodUnit: "个", foodBaseAmount: 1, foodNutrients: { calories: 72, protein: 6.3, carbs: 0.4, fat: 4.8 }, amount: 1, meal: "breakfast", date: "2026-08-14", createdAt: "2026-08-14T08:00:00Z" },
      { id: "entry-2", foodId: "rice", foodName: "米饭", foodUnit: "g", foodBaseAmount: 100, foodNutrients: { calories: 116, protein: 2.6, carbs: 25.9, fat: 0.3 }, amount: 100, meal: "lunch", date: "2026-08-13", createdAt: "2026-08-13T12:00:00Z" },
      { id: "entry-3", foodId: "banana", foodName: "香蕉", foodUnit: "g", foodBaseAmount: 100, foodNutrients: { calories: 93, protein: 1.4, carbs: 22, fat: 0.3 }, amount: 100, meal: "snack", date: "2026-08-14", createdAt: "2026-08-14T16:00:00Z" },
    ];
    expect(entriesWithoutDate(entries, "2026-08-14").map((entry) => entry.id)).toEqual(["entry-2"]);
  });
});
