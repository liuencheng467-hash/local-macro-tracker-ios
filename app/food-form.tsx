import { router, useLocalSearchParams } from "expo-router";
import { useState } from "react";
import { Alert, KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { IconButton, PrimaryButton, ScreenTitle } from "@/components/nutrition-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppData } from "@/lib/app-data";
import { caloriesFromMacros, Food, Nutrients } from "@/lib/nutrition";

const categories = ["主食", "肉蛋奶", "蔬菜", "水果", "零食饮料", "调味品", "其他"];
const units: Food["unit"][] = ["g", "ml", "个", "份"];
const nutritionFields = [
  ["calories", "热量（自动计算）", "kcal", "#196C5B"],
  ["protein", "蛋白质", "g", "#E97962"],
  ["carbs", "碳水化合物", "g", "#D89B2B"],
  ["fat", "脂肪", "g", "#4F8CBF"],
] as const;

function numeric(value: string) { const result = Number(value); return Number.isFinite(result) && result >= 0 ? result : 0; }

export default function FoodFormScreen() {
  const colors = useColors();
  const { id } = useLocalSearchParams<{ id?: string }>();
  const { foods, saveFood, deleteFood } = useAppData();
  const existing = foods.find((food) => food.id === id);
  const [name, setName] = useState(existing?.name ?? "");
  const [category, setCategory] = useState(existing?.category ?? "主食");
  const [unit, setUnit] = useState<Food["unit"]>(existing?.unit ?? "g");
  const [baseAmount, setBaseAmount] = useState(String(existing?.baseAmount ?? 100));
  const [nutrients, setNutrients] = useState<Nutrients>(existing?.nutrients ?? { calories: 0, protein: 0, carbs: 0, fat: 0 });
  const calculatedNutrients: Nutrients = { ...nutrients, calories: caloriesFromMacros(nutrients) };
  const isValid = name.trim().length > 0 && numeric(baseAmount) > 0;
  const onSave = () => {
    if (!isValid) { Alert.alert("还差一点", "请填写食物名称和有效的基础份量。"); return; }
    saveFood({ id: existing?.id, name: name.trim(), category, unit, baseAmount: numeric(baseAmount), nutrients: calculatedNutrients, favorite: existing?.favorite ?? false, custom: true });
    router.back();
  };
  const onDelete = () => {
    if (!existing) return;
    Alert.alert("删除这个食物？", "此操作不会删除已经记录的历史餐食。", [{ text: "取消", style: "cancel" }, { text: "删除", style: "destructive", onPress: () => { deleteFood(existing.id); router.back(); } }]);
  };
  return (
    <ScreenContainer className="flex-1" edges={["top", "bottom", "left", "right"]}>
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.flex}>
        <View style={styles.header}><IconButton name="xmark" onPress={() => router.back()} accessibilityLabel="关闭" /><ScreenTitle eyebrow="本地食物库" title={existing ? "编辑食物" : "新建食物"} right={existing ? <IconButton name="trash" onPress={onDelete} accessibilityLabel="删除食物" danger /> : <View style={styles.placeholder} />} /></View>
        <ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
          <Text style={[styles.help, { color: colors.muted }]}>填写营养信息后，这个食物只保存在你的设备中。</Text>
          <Text style={[styles.label, { color: colors.foreground }]}>食物名称</Text><TextInput value={name} onChangeText={setName} placeholder="例如：自制鸡肉沙拉" placeholderTextColor={colors.muted} style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.foreground }]} returnKeyType="next" />
          <Text style={[styles.label, { color: colors.foreground }]}>分类</Text><View style={styles.chips}>{categories.map((item) => <Pressable key={item} onPress={() => setCategory(item)} style={({ pressed }) => [styles.chip, { borderColor: category === item ? "#196C5B" : colors.border, backgroundColor: category === item ? "#DDF2EB" : colors.surface }, pressed && styles.pressed]}><Text style={[styles.chipText, { color: category === item ? "#196C5B" : colors.muted }]}>{item}</Text></Pressable>)}</View>
          <View style={styles.referenceRow}><View style={styles.referenceHalf}><Text style={[styles.label, { color: colors.foreground }]}>基础份量</Text><TextInput value={baseAmount} onChangeText={setBaseAmount} keyboardType="decimal-pad" style={[styles.input, { backgroundColor: colors.surface, borderColor: colors.border, color: colors.foreground }]} /></View><View style={styles.referenceHalf}><Text style={[styles.label, { color: colors.foreground }]}>单位</Text><View style={styles.unitRow}>{units.map((item) => <Pressable key={item} onPress={() => setUnit(item)} style={({ pressed }) => [styles.unit, { backgroundColor: unit === item ? "#196C5B" : colors.surface, borderColor: unit === item ? "#196C5B" : colors.border }, pressed && styles.pressed]}><Text style={[styles.unitText, { color: unit === item ? "#FFFFFF" : colors.muted }]}>{item}</Text></Pressable>)}</View></View></View>
          <View style={[styles.divider, { backgroundColor: colors.border }]} />
          <Text style={[styles.label, { color: colors.foreground }]}>营养信息</Text><Text style={[styles.help, { color: colors.muted }]}>以下数值均按每 {baseAmount || "—"}{unit} 计算。热量会按蛋白质 4、碳水 4、脂肪 9 kcal/g 自动更新。</Text>
          <View style={styles.nutritionGrid}>{nutritionFields.map(([key, label, suffix, color]) => { const isCalories = key === "calories"; const value = isCalories ? calculatedNutrients.calories : nutrients[key]; return <View key={key} style={styles.nutritionInputWrap}><Text style={[styles.nutritionInputLabel, { color }]}>{label}</Text><View style={[styles.numberInput, { backgroundColor: colors.surface, borderColor: colors.border }, isCalories && styles.calculatedField]}><TextInput value={String(value)} editable={!isCalories} selectTextOnFocus={!isCalories} onChangeText={(input) => { if (!isCalories) setNutrients((previous) => ({ ...previous, [key]: numeric(input) })); }} keyboardType="decimal-pad" style={[styles.numberText, { color: colors.foreground }, isCalories && styles.calculatedValue]} /><Text style={[styles.suffix, { color: colors.muted }]}>{suffix}</Text></View></View>; })}</View>
          <PrimaryButton label={existing ? "保存修改" : "保存食物"} onPress={onSave} disabled={!isValid} style={{ marginTop: 14 }} />
        </ScrollView>
      </KeyboardAvoidingView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, minHeight: 0 }, scroll: { flex: 1, minHeight: 0 }, header: { paddingHorizontal: 20, paddingTop: 4, flexDirection: "row", alignItems: "center", gap: 12 }, placeholder: { width: 44 }, content: { padding: 20, paddingTop: 4, paddingBottom: 36 },
  help: { fontSize: 12, lineHeight: 18, marginBottom: 18, fontWeight: "600" }, label: { fontSize: 14, fontWeight: "800", marginBottom: 8 }, input: { minHeight: 50, borderWidth: 1, borderRadius: 14, paddingHorizontal: 14, fontSize: 16, fontWeight: "600", marginBottom: 18 }, chips: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginBottom: 20 }, chip: { minHeight: 35, paddingHorizontal: 12, borderRadius: 18, borderWidth: 1, justifyContent: "center" }, chipText: { fontSize: 12, fontWeight: "800" }, referenceRow: { flexDirection: "row", gap: 14 }, referenceHalf: { flex: 1 }, unitRow: { flexDirection: "row", gap: 4, flexWrap: "wrap" }, unit: { borderWidth: 1, minWidth: 35, minHeight: 36, borderRadius: 9, alignItems: "center", justifyContent: "center", paddingHorizontal: 7 }, unitText: { fontSize: 12, fontWeight: "800" }, divider: { height: 1, marginVertical: 22 }, nutritionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 }, nutritionInputWrap: { width: "47%", gap: 7 }, nutritionInputLabel: { fontSize: 12, fontWeight: "800" }, numberInput: { height: 48, borderWidth: 1, borderRadius: 13, paddingHorizontal: 12, flexDirection: "row", alignItems: "center" }, calculatedField: { borderColor: "#75BDAA" }, numberText: { flex: 1, fontSize: 16, fontWeight: "800" }, calculatedValue: { color: "#196C5B", opacity: 0.9 }, suffix: { fontSize: 12, fontWeight: "700" }, pressed: { opacity: 0.65, transform: [{ scale: 0.98 }] },
});
