import { router } from "expo-router";
import { useState } from "react";
import { Alert, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";

import { IconButton, NutrientSummary, ScreenTitle, SectionLabel } from "@/components/nutrition-ui";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppData } from "@/lib/app-data";
import { exportEntriesCsv } from "@/lib/export";
import { getLocalDate, sumNutrients } from "@/lib/nutrition";
import { cancelMealReminders, configureMealReminders } from "@/lib/reminders";

export default function ProfileScreen() {
  const colors = useColors();
  const { goals, entries, recipes, foods, addEntry, deleteRecipe, clearData, remindersEnabled, updateRemindersEnabled } = useAppData();
  const [isExporting, setIsExporting] = useState(false);
  const today = sumNutrients(entries.filter((entry) => entry.date === getLocalDate()));
  const exportCsv = async () => {
    if (!entries.length) { Alert.alert("暂无可导出的记录", "先记录一餐，再从这里导出 CSV 文件。"); return; }
    try { setIsExporting(true); await exportEntriesCsv(entries); } catch (error) { Alert.alert("导出暂不可用", error instanceof Error ? error.message : "请稍后再试。"); } finally { setIsExporting(false); }
  };
  const recordRecipe = (recipeId: string) => {
    const recipe = recipes.find((item) => item.id === recipeId);
    if (!recipe) return;
    const matchingFoods = recipe.items.map((item) => ({ item, food: foods.find((food) => food.id === item.foodId) })).filter((item): item is { item: typeof recipe.items[number]; food: NonNullable<typeof item.food> } => !!item.food);
    if (!matchingFoods.length) { Alert.alert("食谱中的食物已被删除", "请重新建立这个食谱。"); return; }
    matchingFoods.forEach(({ item, food }) => addEntry({ foodId: food.id, foodName: food.name, foodUnit: food.unit, foodBaseAmount: food.baseAmount, foodNutrients: food.nutrients, amount: item.amount, meal: "breakfast", date: getLocalDate() }));
    Alert.alert("已加入早餐", `${recipe.name} 已记入今天的早餐。`);
  };
  const toggleReminder = async (enabled: boolean) => {
    try { await configureMealReminders(enabled); updateRemindersEnabled(enabled); }
    catch (error) { Alert.alert("无法更新提醒", error instanceof Error ? error.message : "请稍后再试。"); }
  };
  const confirmClear = () => Alert.alert("清除本地全部数据？", "这会删除设备中的食物、饮食记录、目标和食谱，且无法恢复。", [{ text: "取消", style: "cancel" }, { text: "清除全部数据", style: "destructive", onPress: () => { void cancelMealReminders(); clearData(); } }]);

  return (
    <ScreenContainer className="flex-1" edges={["top", "left", "right"]}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenTitle eyebrow="只在此设备保存" title="我的" right={<IconButton name="pencil" onPress={() => router.push("/onboarding")} accessibilityLabel="编辑每日目标" />} />
        <View style={[styles.goalCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <View style={styles.goalHeading}><View><Text style={[styles.goalEyebrow, { color: colors.muted }]}>每日目标 · {goals.goalType}</Text><Text style={[styles.goalCalories, { color: colors.foreground }]}>{goals.calories} kcal</Text></View><Pressable onPress={() => router.push("/onboarding")} style={({ pressed }) => [styles.goalEdit, pressed && styles.pressed]}><Text style={styles.goalEditText}>调整目标</Text><IconSymbol name="chevron.right" size={16} color="#196C5B" /></Pressable></View>
          <View style={styles.divider} /><NutrientSummary nutrients={{ calories: goals.calories, protein: goals.protein, carbs: goals.carbs, fat: goals.fat }} />
        </View>
        <SectionLabel title="今天的摘要" />
        <View style={[styles.todayCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><NutrientSummary nutrients={today} /><Text style={[styles.todayHint, { color: colors.muted }]}>已记录 {entries.filter((entry) => entry.date === getLocalDate()).length} 项食物</Text></View>
        <SectionLabel title="我的食谱" action={<Text style={[styles.count, { color: colors.muted }]}>{recipes.length} 个</Text>} />
        {recipes.length ? <View style={styles.recipeStack}>{recipes.map((recipe) => <View key={recipe.id} style={[styles.recipeCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><View style={styles.recipeTop}><View><Text style={[styles.recipeName, { color: colors.foreground }]}>{recipe.name}</Text><Text style={[styles.recipeMeta, { color: colors.muted }]}>{recipe.items.length} 种食物</Text></View><Pressable onPress={() => deleteRecipe(recipe.id)} style={({ pressed }) => [styles.recipeDelete, pressed && styles.pressed]}><IconSymbol name="trash" size={18} color={colors.error} /></Pressable></View><Pressable onPress={() => recordRecipe(recipe.id)} style={({ pressed }) => [styles.recipeRecord, pressed && styles.pressed]}><IconSymbol name="plus" size={17} color="#FFFFFF" /><Text style={styles.recipeRecordText}>加入早餐</Text></Pressable></View>)}</View> : <View style={[styles.noRecipe, { backgroundColor: colors.surface, borderColor: colors.border }]}><Text style={[styles.noRecipeTitle, { color: colors.foreground }]}>还没有保存食谱</Text><Text style={[styles.noRecipeCopy, { color: colors.muted }]}>记录一餐后，可从餐次详情将它保存为食谱。</Text></View>}
        <SectionLabel title="提醒与数据" />
        <View style={[styles.settingsGroup, { backgroundColor: colors.surface, borderColor: colors.border }]}><View style={styles.settingRow}><View style={styles.settingCopy}><Text style={[styles.settingTitle, { color: colors.foreground }]}>用餐提醒</Text><Text style={[styles.settingDescription, { color: colors.muted }]}>每天 08:00、12:15 和 18:30 提醒记录</Text></View><Switch value={remindersEnabled} onValueChange={toggleReminder} trackColor={{ false: "#D6DED8", true: "#75BDAA" }} thumbColor="#FFFFFF" /></View><View style={[styles.settingDivider, { backgroundColor: colors.border }]} /><Pressable onPress={exportCsv} style={({ pressed }) => [styles.settingRow, pressed && styles.pressed]}><View style={styles.settingCopy}><Text style={[styles.settingTitle, { color: colors.foreground }]}>{isExporting ? "正在准备 CSV…" : "导出饮食记录"}</Text><Text style={[styles.settingDescription, { color: colors.muted }]}>生成 CSV 文件并通过系统分享保存</Text></View><IconSymbol name="chevron.right" size={18} color={colors.muted} /></Pressable></View>
        <Pressable onPress={confirmClear} style={({ pressed }) => [styles.clearButton, { borderColor: "#F0C3C0", backgroundColor: "#FFF6F5" }, pressed && styles.pressed]}><IconSymbol name="trash" size={18} color={colors.error} /><Text style={[styles.clearText, { color: colors.error }]}>清除本地全部数据</Text></Pressable>
        <Text style={[styles.privacyNote, { color: colors.muted }]}>食刻不会创建账户，也不会上传你的饮食记录。</Text>
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, minHeight: 0 },
  content: { padding: 20, paddingBottom: 30, gap: 18 },
  goalCard: { borderWidth: 1, borderRadius: 24, padding: 18, gap: 15 },
  goalHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  goalEyebrow: { fontSize: 12, fontWeight: "700" },
  goalCalories: { fontSize: 28, fontWeight: "800", marginTop: 4, letterSpacing: -0.7 },
  goalEdit: { flexDirection: "row", alignItems: "center", gap: 2, backgroundColor: "#DDF2EB", paddingHorizontal: 10, paddingVertical: 8, borderRadius: 11 },
  goalEditText: { color: "#196C5B", fontSize: 12, fontWeight: "800" },
  divider: { height: 1, backgroundColor: "#E1E6E1" },
  todayCard: { borderWidth: 1, borderRadius: 20, padding: 16, gap: 13 },
  todayHint: { fontSize: 12, fontWeight: "600" },
  count: { fontSize: 12, fontWeight: "600" },
  recipeStack: { gap: 10 },
  recipeCard: { borderWidth: 1, borderRadius: 19, padding: 14, gap: 12 },
  recipeTop: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  recipeName: { fontSize: 15, fontWeight: "800" },
  recipeMeta: { fontSize: 12, fontWeight: "600", marginTop: 4 },
  recipeDelete: { width: 35, height: 35, alignItems: "center", justifyContent: "center" },
  recipeRecord: { height: 38, borderRadius: 12, backgroundColor: "#196C5B", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 5 },
  recipeRecordText: { color: "#FFFFFF", fontSize: 13, fontWeight: "800" },
  noRecipe: { borderWidth: 1, borderRadius: 18, padding: 16 },
  noRecipeTitle: { fontSize: 14, fontWeight: "800" },
  noRecipeCopy: { fontSize: 12, fontWeight: "600", marginTop: 5, lineHeight: 18 },
  settingsGroup: { borderWidth: 1, borderRadius: 20, overflow: "hidden" },
  settingRow: { minHeight: 68, paddingHorizontal: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 12 },
  settingCopy: { flex: 1 },
  settingTitle: { fontSize: 15, fontWeight: "800" },
  settingDescription: { fontSize: 12, fontWeight: "600", marginTop: 4 },
  settingDivider: { height: 1, marginLeft: 16 },
  clearButton: { height: 52, borderWidth: 1, borderRadius: 16, alignItems: "center", justifyContent: "center", gap: 8, flexDirection: "row" },
  clearText: { fontSize: 14, fontWeight: "800" },
  privacyNote: { fontSize: 11, lineHeight: 17, textAlign: "center", paddingHorizontal: 12 },
  pressed: { opacity: 0.68, transform: [{ scale: 0.985 }] },
});
