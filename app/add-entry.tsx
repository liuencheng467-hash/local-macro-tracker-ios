import { router, useLocalSearchParams } from "expo-router";
import { useEffect, useMemo, useState } from "react";
import { Alert, FlatList, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { IconButton, NutrientSummary, PrimaryButton, ScreenTitle } from "@/components/nutrition-ui";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppData } from "@/lib/app-data";
import { Food, getLocalDate, MEALS, MealId, nutrientsForAmount } from "@/lib/nutrition";

export default function AddEntryScreen() {
  const colors = useColors();
  const params = useLocalSearchParams<{ meal?: MealId; foodId?: string; date?: string }>();
  const { foods, addEntry } = useAppData();
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<Food | null>(null);
  const [amount, setAmount] = useState("100");
  const [meal, setMeal] = useState<MealId>(params.meal ?? "breakfast");
  const entryDate = params.date ?? getLocalDate();
  const entryDateLabel = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric" }).format(new Date(`${entryDate}T12:00:00`));
  useEffect(() => { if (params.foodId) { const food = foods.find((item) => item.id === params.foodId); if (food) { setSelected(food); setAmount(String(food.baseAmount)); } } }, [foods, params.foodId]);
  const results = useMemo(() => foods.filter((food) => food.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()) || food.category.includes(query.trim())), [foods, query]);
  const parsedAmount = Number(amount) || 0;
  const nutrients = selected ? nutrientsForAmount(selected, parsedAmount) : { calories: 0, protein: 0, carbs: 0, fat: 0 };
  const save = () => {
    if (!selected || parsedAmount <= 0) { Alert.alert("还没有选择食物", "请选择食物并填写有效的份量。"); return; }
    addEntry({ foodId: selected.id, foodName: selected.name, foodUnit: selected.unit, foodBaseAmount: selected.baseAmount, foodNutrients: selected.nutrients, amount: parsedAmount, meal, date: entryDate });
    router.back();
  };

  if (selected) {
    return <ScreenContainer className="flex-1" edges={["top", "bottom", "left", "right"]}><KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.flex}><View style={styles.header}><IconButton name="chevron.left" onPress={() => setSelected(null)} accessibilityLabel="返回食物列表" /><ScreenTitle eyebrow="确认记录" title={`添加到${entryDateLabel}`} right={<IconButton name="xmark" onPress={() => router.back()} accessibilityLabel="关闭" />} /></View><ScrollView style={styles.scroll} contentContainerStyle={styles.confirmBody} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}><View style={[styles.selectedCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><View style={styles.foodHeader}><View style={styles.foodGlyph}><Text style={styles.foodGlyphText}>{selected.category.slice(0, 1)}</Text></View><View><Text style={[styles.foodName, { color: colors.foreground }]}>{selected.name}</Text><Text style={[styles.foodMeta, { color: colors.muted }]}>每 {selected.baseAmount}{selected.unit} 的营养信息</Text></View></View><NutrientSummary nutrients={nutrients} /></View><Text style={[styles.fieldLabel, { color: colors.foreground }]}>吃了多少</Text><View style={[styles.amountField, { backgroundColor: colors.surface, borderColor: colors.border }]}><TextInput value={amount} onChangeText={setAmount} keyboardType="decimal-pad" autoFocus style={[styles.amountInput, { color: colors.foreground }]} /><Text style={[styles.amountUnit, { color: colors.muted }]}>{selected.unit}</Text></View><View style={styles.stepper}><Pressable onPress={() => setAmount(String(Math.max(0, parsedAmount - Math.max(selected.baseAmount / 2, 1))))} style={({ pressed }) => [styles.stepperButton, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}><Text style={[styles.stepperText, { color: colors.foreground }]}>−</Text></Pressable><Pressable onPress={() => setAmount(String(parsedAmount + Math.max(selected.baseAmount / 2, 1)))} style={({ pressed }) => [styles.stepperButton, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}><Text style={[styles.stepperText, { color: colors.foreground }]}>＋</Text></Pressable></View><Text style={[styles.fieldLabel, { color: colors.foreground }]}>添加到哪一餐</Text><View style={styles.mealPicker}>{MEALS.map((item) => <Pressable key={item.id} onPress={() => setMeal(item.id)} style={({ pressed }) => [styles.mealOption, { backgroundColor: meal === item.id ? "#DDF2EB" : colors.surface, borderColor: meal === item.id ? "#196C5B" : colors.border }, pressed && styles.pressed]}><Text style={styles.mealOptionIcon}>{item.icon}</Text><Text style={[styles.mealOptionText, { color: meal === item.id ? "#196C5B" : colors.muted }]}>{item.label}</Text></Pressable>)}</View><PrimaryButton label={`加入${MEALS.find((item) => item.id === meal)?.label ?? "餐次"}`} onPress={save} icon="plus" style={styles.saveButton} /></ScrollView></KeyboardAvoidingView></ScreenContainer>;
  }

  return <ScreenContainer className="flex-1" edges={["top", "bottom", "left", "right"]}><View style={styles.header}><IconButton name="xmark" onPress={() => router.back()} accessibilityLabel="关闭" /><ScreenTitle eyebrow={`${entryDateLabel}的饮食记录`} title="添加食物" right={<IconButton name="plus" onPress={() => router.push("/food-form")} accessibilityLabel="新建食物" />} /></View><View style={styles.listPage}><View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.border }]}><IconSymbol name="magnifyingglass" size={19} color={colors.muted} /><TextInput value={query} onChangeText={setQuery} placeholder="搜索食物" placeholderTextColor={colors.muted} autoFocus style={[styles.searchInput, { color: colors.foreground }]} returnKeyType="done" /></View><FlatList style={styles.listViewport} data={results} keyExtractor={(item) => item.id} contentContainerStyle={styles.results} keyboardShouldPersistTaps="handled" ListHeaderComponent={<Text style={[styles.listHint, { color: colors.muted }]}>选择食物后填写实际吃的份量</Text>} renderItem={({ item }) => <Pressable onPress={() => { setSelected(item); setAmount(String(item.baseAmount)); }} style={({ pressed }) => [styles.resultRow, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}><View style={styles.resultIcon}><Text style={styles.foodGlyphText}>{item.category.slice(0, 1)}</Text></View><View style={styles.resultCopy}><Text style={[styles.resultName, { color: colors.foreground }]}>{item.name}</Text><Text style={[styles.resultMeta, { color: colors.muted }]}>每 {item.baseAmount}{item.unit} · {Math.round(item.nutrients.calories)} kcal</Text></View><IconSymbol name="chevron.right" size={18} color={colors.muted} /></Pressable>} ListEmptyComponent={<View style={[styles.noResults, { backgroundColor: colors.surface, borderColor: colors.border }]}><Text style={[styles.noResultsTitle, { color: colors.foreground }]}>没有找到食物</Text><Text style={[styles.noResultsCopy, { color: colors.muted }]}>可以点击右上角手动新建并填写营养素。</Text></View>} /></View></ScreenContainer>;
}

const styles = StyleSheet.create({
  flex: { flex: 1, minHeight: 0 },
  scroll: { flex: 1, minHeight: 0 },
  header: { paddingHorizontal: 20, paddingTop: 4, flexDirection: "row", alignItems: "center", gap: 12 },
  listPage: { flex: 1, minHeight: 0, paddingHorizontal: 20 },
  listViewport: { flex: 1, minHeight: 0 },
  search: { height: 52, borderRadius: 16, borderWidth: 1, paddingHorizontal: 15, alignItems: "center", flexDirection: "row", gap: 10 },
  searchInput: { flex: 1, fontSize: 15, fontWeight: "600" },
  results: { paddingTop: 14, paddingBottom: 20, gap: 9 },
  listHint: { fontSize: 12, fontWeight: "600", marginBottom: 3 },
  resultRow: { minHeight: 70, borderWidth: 1, borderRadius: 18, padding: 12, flexDirection: "row", alignItems: "center", gap: 11 },
  resultIcon: { height: 40, width: 40, borderRadius: 14, backgroundColor: "#DDF2EB", alignItems: "center", justifyContent: "center" },
  foodGlyphText: { color: "#196C5B", fontWeight: "800", fontSize: 16 },
  resultCopy: { flex: 1, gap: 4 },
  resultName: { fontSize: 15, fontWeight: "800" },
  resultMeta: { fontSize: 12, fontWeight: "600" },
  pressed: { opacity: 0.7, transform: [{ scale: 0.985 }] },
  noResults: { marginTop: 28, padding: 24, borderRadius: 20, borderWidth: 1, alignItems: "center" },
  noResultsTitle: { fontSize: 16, fontWeight: "800" },
  noResultsCopy: { fontSize: 13, textAlign: "center", marginTop: 6 },
  confirmBody: { flexGrow: 1, padding: 20, paddingBottom: 32, gap: 15 },
  selectedCard: { borderWidth: 1, borderRadius: 22, padding: 17, gap: 19 },
  foodHeader: { flexDirection: "row", alignItems: "center", gap: 12 },
  foodGlyph: { width: 48, height: 48, borderRadius: 17, backgroundColor: "#DDF2EB", alignItems: "center", justifyContent: "center" },
  foodName: { fontSize: 18, fontWeight: "800" },
  foodMeta: { fontSize: 12, fontWeight: "600", marginTop: 4 },
  fieldLabel: { fontSize: 14, fontWeight: "800", marginTop: 7 },
  amountField: { height: 62, borderRadius: 18, borderWidth: 1, paddingHorizontal: 17, flexDirection: "row", alignItems: "center" },
  amountInput: { flex: 1, fontSize: 25, fontWeight: "800", fontVariant: ["tabular-nums"] },
  amountUnit: { fontSize: 15, fontWeight: "700" },
  stepper: { flexDirection: "row", gap: 10, justifyContent: "flex-end", marginTop: -5 },
  stepperButton: { borderWidth: 1, width: 42, height: 34, borderRadius: 12, alignItems: "center", justifyContent: "center" },
  stepperText: { fontSize: 21, fontWeight: "600" },
  mealPicker: { flexDirection: "row", gap: 8 },
  mealOption: { flex: 1, height: 62, borderWidth: 1, borderRadius: 15, justifyContent: "center", alignItems: "center", gap: 3 },
  mealOptionIcon: { fontSize: 16 },
  mealOptionText: { fontSize: 11, fontWeight: "800" },
  saveButton: { marginTop: 14 },
});
