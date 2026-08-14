import { Platform } from "react-native";
import * as FileSystem from "expo-file-system/legacy";
import * as Sharing from "expo-sharing";

import { FoodEntry, entryNutrients, round } from "@/lib/nutrition";

const escapeCsv = (value: string | number) => `"${String(value).replaceAll('"', '""')}"`;

export function buildEntriesCsv(entries: FoodEntry[]) {
  const header = ["日期", "餐次", "食物", "份量", "单位", "热量(kcal)", "蛋白质(g)", "碳水(g)", "脂肪(g)"];
  const rows = entries
    .slice()
    .sort((a, b) => `${a.date}-${a.createdAt}`.localeCompare(`${b.date}-${b.createdAt}`))
    .map((entry) => {
      const nutrients = entryNutrients(entry);
      return [entry.date, entry.meal, entry.foodName, round(entry.amount), entry.foodUnit, Math.round(nutrients.calories), round(nutrients.protein), round(nutrients.carbs), round(nutrients.fat)].map(escapeCsv).join(",");
    });
  return [header.map(escapeCsv).join(","), ...rows].join("\n");
}

export async function exportEntriesCsv(entries: FoodEntry[]) {
  if (Platform.OS === "web") throw new Error("CSV 文件导出仅在 iPhone 或 iPad 上可用。");
  if (!(await Sharing.isAvailableAsync())) throw new Error("此设备暂不支持系统文件分享。");
  const fileName = `食刻饮食记录-${new Date().toISOString().slice(0, 10)}.csv`;
  const fileUri = `${FileSystem.cacheDirectory}${fileName}`;
  await FileSystem.writeAsStringAsync(fileUri, buildEntriesCsv(entries), { encoding: FileSystem.EncodingType.UTF8 });
  await Sharing.shareAsync(fileUri, { mimeType: "text/csv", UTI: "public.comma-separated-values-text", dialogTitle: "导出饮食记录" });
}
