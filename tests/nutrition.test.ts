import { describe, expect, it } from "vitest";

import { caloriesFromMacros, entryNutrients, nutrientsForAmount, sumNutrients } from "../lib/nutrition";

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
});
