import { router } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";

import { IconButton, PrimaryButton, ScreenTitle } from "@/components/nutrition-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppData } from "@/lib/app-data";
import { DailyGoals } from "@/lib/nutrition";

const goalTypes: DailyGoals["goalType"][] = ["减脂", "维持", "增肌"];
const presets: Record<DailyGoals["goalType"], Pick<DailyGoals, "calories" | "protein" | "carbs" | "fat">> = {
  减脂: { calories: 1700, protein: 125, carbs: 165, fat: 55 },
  维持: { calories: 2000, protein: 120, carbs: 230, fat: 65 },
  增肌: { calories: 2350, protein: 140, carbs: 285, fat: 72 },
};

function inputNumber(value: string) { const number = Number(value); return Number.isFinite(number) ? Math.max(number, 0) : 0; }

export default function OnboardingScreen() {
  const colors = useColors();
  const { goals, updateGoals } = useAppData();
  const [goalType, setGoalType] = useState<DailyGoals["goalType"]>(goals.goalType);
  const [values, setValues] = useState<Pick<DailyGoals, "calories" | "protein" | "carbs" | "fat">>({ calories: goals.calories, protein: goals.protein, carbs: goals.carbs, fat: goals.fat });
  const selectGoal = (type: DailyGoals["goalType"]) => { setGoalType(type); setValues(presets[type]); };
  const save = () => { updateGoals({ ...values, goalType, initialized: true }); router.back(); };
  return <ScreenContainer className="flex-1" edges={["top", "bottom", "left", "right"]}><KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} style={styles.flex}><View style={styles.header}><IconButton name="xmark" onPress={() => router.back()} accessibilityLabel="关闭" /><ScreenTitle eyebrow="每日营养目标" title="给今天一个方向" right={<View style={styles.placeholder} />} /></View><ScrollView style={styles.scroll} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled"><Text style={[styles.intro, { color: colors.muted }]}>先选择一个目标，我们会填入可编辑的默认热量和三大营养素。所有数据只保存在这台设备。</Text><Text style={[styles.label, { color: colors.foreground }]}>你的目标</Text><View style={styles.goalOptions}>{goalTypes.map((type) => <Pressable key={type} onPress={() => selectGoal(type)} style={({ pressed }) => [styles.goalOption, { borderColor: goalType === type ? "#196C5B" : colors.border, backgroundColor: goalType === type ? "#DDF2EB" : colors.surface }, pressed && styles.pressed]}><Text style={[styles.goalOptionTitle, { color: goalType === type ? "#196C5B" : colors.foreground }]}>{type}</Text><Text style={[styles.goalOptionCopy, { color: goalType === type ? "#337466" : colors.muted }]}>{type === "减脂" ? "控制热量，优先蛋白" : type === "维持" ? "稳定、均衡地吃" : "为训练补充更多能量"}</Text></Pressable>)}</View><View style={styles.sectionHeading}><Text style={[styles.label, { color: colors.foreground }]}>每日目标</Text><Text style={[styles.editHint, { color: colors.muted }]}>可随时修改</Text></View><View style={styles.goalGrid}>{([ ["calories", "热量", "kcal", "#196C5B"], ["protein", "蛋白质", "g", "#E97962"], ["carbs", "碳水化合物", "g", "#D89B2B"], ["fat", "脂肪", "g", "#4F8CBF"] ] as const).map(([key, label, unit, color]) => <View key={key} style={styles.goalField}><Text style={[styles.goalFieldLabel, { color }]}>{label}</Text><View style={[styles.goalInput, { borderColor: colors.border, backgroundColor: colors.surface }]}><TextInput value={String(values[key])} onChangeText={(value) => setValues((previous) => ({ ...previous, [key]: inputNumber(value) }))} keyboardType="decimal-pad" style={[styles.goalInputText, { color: colors.foreground }]} /><Text style={[styles.goalUnit, { color: colors.muted }]}>{unit}</Text></View></View>)}</View><PrimaryButton label="保存每日目标" onPress={save} style={{ marginTop: 28 }} /></ScrollView></KeyboardAvoidingView></ScreenContainer>;
}

const styles = StyleSheet.create({
  flex: { flex: 1, minHeight: 0 }, scroll: { flex: 1, minHeight: 0 }, header: { paddingHorizontal: 20, paddingTop: 4, flexDirection: "row", alignItems: "center", gap: 12 }, placeholder: { width: 44 }, content: { padding: 20, paddingTop: 4, paddingBottom: 36 }, intro: { fontSize: 13, lineHeight: 20, fontWeight: "600", marginBottom: 24 }, label: { fontSize: 15, fontWeight: "800", marginBottom: 10 }, goalOptions: { gap: 9 }, goalOption: { borderWidth: 1, borderRadius: 17, padding: 14 }, goalOptionTitle: { fontSize: 15, fontWeight: "800" }, goalOptionCopy: { fontSize: 12, fontWeight: "600", marginTop: 4 }, sectionHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: 26 }, editHint: { fontSize: 12, fontWeight: "600", marginBottom: 10 }, goalGrid: { flexDirection: "row", flexWrap: "wrap", gap: 12 }, goalField: { width: "47%", gap: 7 }, goalFieldLabel: { fontSize: 12, fontWeight: "800" }, goalInput: { height: 52, borderRadius: 14, borderWidth: 1, paddingHorizontal: 12, flexDirection: "row", alignItems: "center" }, goalInputText: { flex: 1, fontSize: 18, fontWeight: "800" }, goalUnit: { fontSize: 12, fontWeight: "700" }, pressed: { opacity: 0.7, transform: [{ scale: 0.985 }] },
});
