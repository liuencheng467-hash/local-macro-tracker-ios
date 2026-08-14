import { router, useLocalSearchParams } from "expo-router";
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from "react-native";

import { EmptyState, IconButton, NutrientSummary, PrimaryButton, ScreenTitle } from "@/components/nutrition-ui";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppData } from "@/lib/app-data";
import { entryNutrients, formatCalories, getLocalDate, MEALS, MealId, round, sumNutrients } from "@/lib/nutrition";

export default function MealDetailScreen() {
  const colors = useColors();
  const { meal: paramMeal } = useLocalSearchParams<{ meal: MealId }>();
  const meal = MEALS.find((item) => item.id === paramMeal) ?? MEALS[0];
  const { entries: allEntries, entriesForDate, updateEntry, deleteEntry, addEntry, saveRecipe } = useAppData();
  const entries = entriesForDate(getLocalDate()).filter((entry) => entry.meal === meal.id);
  const total = sumNutrients(entries);
  const previousEntries = allEntries
    .filter((entry) => entry.meal === meal.id && entry.date < getLocalDate())
    .sort((a, b) => b.date.localeCompare(a.date));
  const previousDate = previousEntries[0]?.date;
  const previousMeal = previousDate ? previousEntries.filter((entry) => entry.date === previousDate) : [];

  const remove = (entryId: string, foodName: string) => {
    Alert.alert(`删除${foodName}？`, "删除后今日和餐次汇总将自动重算。", [
      { text: "取消", style: "cancel" },
      { text: "删除", style: "destructive", onPress: () => deleteEntry(entryId) },
    ]);
  };
  const saveAsRecipe = () => {
    saveRecipe({ name: `常用${meal.label}`, items: entries.map((entry) => ({ foodId: entry.foodId, amount: entry.amount })) });
    Alert.alert("已保存为食谱", `「常用${meal.label}」现在可在“我的”页面一键加入早餐。`);
  };
  const copyPreviousMeal = () => {
    previousMeal.forEach((entry) => addEntry({ foodId: entry.foodId, foodName: entry.foodName, foodUnit: entry.foodUnit, foodBaseAmount: entry.foodBaseAmount, foodNutrients: entry.foodNutrients, amount: entry.amount, meal: meal.id, date: getLocalDate() }));
    Alert.alert("已复制上一餐", `已将 ${previousDate} 的${meal.label}加入今天。`);
  };

  return (
    <ScreenContainer className="flex-1" edges={["top", "bottom", "left", "right"]}>
      <View style={styles.header}>
        <IconButton name="chevron.left" onPress={() => router.back()} accessibilityLabel="返回" />
        <ScreenTitle eyebrow="今天的餐食" title={meal.label} right={<IconButton name="plus" onPress={() => router.push({ pathname: "/add-entry", params: { meal: meal.id } })} accessibilityLabel={`添加到${meal.label}`} />} />
      </View>
      <View style={styles.page}>
        {entries.length ? (
          <>
            <View style={[styles.totalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
              <View style={styles.totalHeader}>
                <View>
                  <Text style={[styles.totalLabel, { color: colors.muted }]}>本餐合计</Text>
                  <Text style={[styles.totalCal, { color: colors.foreground }]}>{formatCalories(total.calories)}</Text>
                </View>
                <Text style={[styles.totalCount, { color: colors.primary }]}>{entries.length} 项食物</Text>
              </View>
              <NutrientSummary nutrients={total} compact />
            </View>
            <PrimaryButton label="保存为常用食谱" icon="bookmark.fill" onPress={saveAsRecipe} style={{ marginTop: 12, minHeight: 46, borderRadius: 14 }} />
            <FlatList
              style={styles.listViewport}
              data={entries}
              keyExtractor={(item) => item.id}
              contentContainerStyle={styles.list}
              renderItem={({ item }) => {
                const nutrients = entryNutrients(item);
                const increment = Math.max(item.foodBaseAmount / 2, 1);
                return (
                  <View style={[styles.entryCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
                    <View style={styles.entryTop}>
                      <View style={styles.entryCopy}>
                        <Text style={[styles.entryName, { color: colors.foreground }]}>{item.foodName}</Text>
                        <Text style={[styles.entryMeta, { color: colors.muted }]}>{round(item.amount)} {item.foodUnit} · {formatCalories(nutrients.calories)}</Text>
                      </View>
                      <Pressable onPress={() => remove(item.id, item.foodName)} accessibilityLabel={`删除 ${item.foodName}`} style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}>
                        <IconSymbol name="trash" size={19} color={colors.error} />
                      </Pressable>
                    </View>
                    <View style={styles.entryBottom}>
                      <View style={styles.miniMacros}>
                        <Text style={{ color: "#E97962" }}>蛋 {round(nutrients.protein)}g</Text>
                        <Text style={{ color: "#D89B2B" }}>碳 {round(nutrients.carbs)}g</Text>
                        <Text style={{ color: "#4F8CBF" }}>脂 {round(nutrients.fat)}g</Text>
                      </View>
                      <View style={styles.amountControls}>
                        <Pressable onPress={() => updateEntry(item.id, { amount: Math.max(0, item.amount - increment) })} style={({ pressed }) => [styles.amountControl, { borderColor: colors.border }, pressed && styles.pressed]}><Text style={[styles.amountControlText, { color: colors.foreground }]}>−</Text></Pressable>
                        <Pressable onPress={() => updateEntry(item.id, { amount: item.amount + increment })} style={({ pressed }) => [styles.amountControl, { borderColor: colors.border }, pressed && styles.pressed]}><Text style={[styles.amountControlText, { color: colors.foreground }]}>＋</Text></Pressable>
                      </View>
                    </View>
                  </View>
                );
              }}
            />
          </>
        ) : <View style={styles.emptyWrap}><EmptyState title={`${meal.label}还没有记录`} description="添加一份食物，让今日营养素进度开始计算。" actionLabel={`添加${meal.label}`} onAction={() => router.push({ pathname: "/add-entry", params: { meal: meal.id } })} />{previousMeal.length ? <PrimaryButton label={`复制 ${previousDate} 的${meal.label}`} onPress={copyPreviousMeal} style={{ marginTop: 12 }} /> : null}</View>}
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  header: { paddingHorizontal: 20, paddingTop: 4, flexDirection: "row", alignItems: "center", gap: 12 },
  page: { flex: 1, minHeight: 0, padding: 20, paddingTop: 4 },
  totalCard: { borderWidth: 1, borderRadius: 22, padding: 17, gap: 18 },
  totalHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  totalLabel: { fontSize: 12, fontWeight: "700" },
  totalCal: { marginTop: 4, fontSize: 27, fontWeight: "800", letterSpacing: -0.7 },
  totalCount: { fontSize: 12, fontWeight: "800", backgroundColor: "#DDF2EB", paddingHorizontal: 9, paddingVertical: 5, borderRadius: 9, overflow: "hidden" },
  listViewport: { flex: 1, minHeight: 0 },
  list: { paddingTop: 14, gap: 10, paddingBottom: 24 },
  entryCard: { borderWidth: 1, borderRadius: 18, padding: 14, gap: 13 },
  entryTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  entryCopy: { gap: 4, flex: 1 },
  entryName: { fontSize: 16, fontWeight: "800" },
  entryMeta: { fontSize: 12, fontWeight: "600" },
  deleteButton: { width: 38, height: 38, alignItems: "center", justifyContent: "center" },
  entryBottom: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  miniMacros: { flexDirection: "row", gap: 8 },
  amountControls: { flexDirection: "row", gap: 8 },
  amountControl: { width: 31, height: 29, borderWidth: 1, borderRadius: 9, alignItems: "center", justifyContent: "center" },
  amountControlText: { fontWeight: "700", fontSize: 17 },
  pressed: { opacity: 0.68, transform: [{ scale: 0.97 }] },
  emptyWrap: { flex: 1 },
});
