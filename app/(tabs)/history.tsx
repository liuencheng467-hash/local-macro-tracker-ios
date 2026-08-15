import { useMemo, useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { router } from "expo-router";

import { EmptyState, NutrientSummary, ScreenTitle, SectionLabel } from "@/components/nutrition-ui";
import { ScreenContainer } from "@/components/screen-container";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { useAppData } from "@/lib/app-data";
import { dailyHistories, entryNutrients, formatCalories, getLocalDate, MEALS, Nutrients, round, sumNutrients } from "@/lib/nutrition";

type Period = 7 | 30;

function dateKey(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() - offset);
  return getLocalDate(date);
}

function weekdayLabel(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", { weekday: "short" }).format(date).replace("周", "");
}

function formatHistoryDate(date: string) {
  return new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "short" }).format(new Date(`${date}T12:00:00`));
}

export default function HistoryScreen() {
  const colors = useColors();
  const { entries, goals, deleteEntriesForDate, deleteEntry, updateEntry } = useAppData();
  const [period, setPeriod] = useState<Period>(7);
  const [selectedDate, setSelectedDate] = useState(getLocalDate());
  const days = useMemo(() => Array.from({ length: period }, (_, index) => {
    const offset = period - index - 1;
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const key = dateKey(offset);
    const dayEntries = entries.filter((entry) => entry.date === key);
    return { key, date, total: sumNutrients(dayEntries), count: dayEntries.length };
  }), [entries, period]);
  const histories = useMemo(() => dailyHistories(entries), [entries]);
  const activeDays = days.filter((day) => day.count > 0);
  const total = sumNutrients(days.map((day) => day.total));
  const divisor = activeDays.length || 1;
  const average: Nutrients = { calories: total.calories / divisor, protein: total.protein / divisor, carbs: total.carbs / divisor, fat: total.fat / divisor };
  const maxCalories = Math.max(goals.calories, ...days.map((day) => day.total.calories), 1);
  const consecutive = useMemo(() => {
    let result = 0;
    for (let offset = 0; offset < 365; offset += 1) {
      if (entries.some((entry) => entry.date === dateKey(offset))) result += 1;
      else break;
    }
    return result;
  }, [entries]);
  const selectedHistory = histories.find((day) => day.date === selectedDate) ?? histories[0];
  const selectedMeals = selectedHistory ? MEALS.map((meal) => ({ meal, entries: selectedHistory.entries.filter((entry) => entry.meal === meal.id) })).filter((group) => group.entries.length) : [];
  const confirm = (title: string, message: string, onConfirm: () => void) => {
    if (Platform.OS === "web" && typeof window !== "undefined") {
      if (window.confirm(`${title}\n\n${message}`)) onConfirm();
      return;
    }
    Alert.alert(title, message, [{ text: "取消", style: "cancel" }, { text: "确认删除", style: "destructive", onPress: onConfirm }]);
  };
  const deleteDay = () => {
    if (!selectedHistory) return;
    confirm(`删除${formatHistoryDate(selectedHistory.date)}的全部记录？`, "当天所有餐次和食物条目都会删除，且无法撤销。", () => deleteEntriesForDate(selectedHistory.date));
  };
  const deleteFood = (entryId: string, foodName: string) => confirm(`删除${foodName}？`, "删除后当天营养汇总会自动更新。", () => deleteEntry(entryId));

  return (
    <ScreenContainer className="flex-1" edges={["top", "left", "right"]}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenTitle eyebrow="本地记录" title="历史" right={<View style={styles.streak}><Text style={styles.streakNumber}>{consecutive}</Text><Text style={styles.streakLabel}>连续记录</Text></View>} />
        <View style={styles.segmented}>{([ [7, "近 7 天"], [30, "近 30 天"] ] as const).map(([value, label]) => <Pressable key={value} onPress={() => setPeriod(value)} style={({ pressed }) => [styles.segment, period === value && styles.segmentActive, pressed && styles.pressed]}><Text style={[styles.segmentText, { color: period === value ? "#FFFFFF" : colors.muted }]}>{label}</Text></Pressable>)}</View>
        {histories.length ? <>
          {activeDays.length ? <>
            <View style={[styles.chartCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><View style={styles.chartHeader}><View><Text style={[styles.cardEyebrow, { color: colors.muted }]}>每日热量</Text><Text style={[styles.cardTitle, { color: colors.foreground }]}>最近 {period} 天</Text></View><Text style={[styles.goalNote, { color: colors.primary }]}>目标 {goals.calories} kcal</Text></View><View style={styles.chart}>{days.map((day) => { const height = Math.max((day.total.calories / maxCalories) * 134, day.count ? 5 : 2); const isToday = day.key === getLocalDate(); return <View key={day.key} style={styles.barGroup}><View style={styles.barSpace}><View style={[styles.bar, { height, backgroundColor: isToday ? "#196C5B" : day.count ? "#82BDAE" : "#E1E6E1" }]} /></View><Text style={[styles.barLabel, { color: isToday ? colors.primary : colors.muted }]}>{period === 7 ? weekdayLabel(day.date) : day.date.getDate()}</Text></View>; })}</View></View>
            <SectionLabel title="平均摄入" action={<Text style={[styles.periodNote, { color: colors.muted }]}>{activeDays.length} 天有记录</Text>} />
            <View style={[styles.averageCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><NutrientSummary nutrients={average} /></View>
            <SectionLabel title="目标完成" />
            <View style={styles.completionGrid}>{([ ["热量", average.calories, goals.calories, "#196C5B"], ["蛋白质", average.protein, goals.protein, "#E97962"], ["碳水", average.carbs, goals.carbs, "#D89B2B"], ["脂肪", average.fat, goals.fat, "#4F8CBF"] ] as const).map(([label, value, goal, color]) => <View key={label} style={[styles.completionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><Text style={[styles.completionLabel, { color }]}>{label}</Text><Text style={[styles.completionRate, { color: colors.foreground }]}>{Math.round((value / goal) * 100)}%</Text><Text style={[styles.completionCopy, { color: colors.muted }]}>平均每日</Text></View>)}</View>
          </> : <View style={[styles.rangeEmpty, { backgroundColor: colors.surface, borderColor: colors.border }]}><Text style={[styles.rangeEmptyTitle, { color: colors.foreground }]}>当前区间暂无记录</Text><Text style={[styles.rangeEmptyCopy, { color: colors.muted }]}>下方仍可回看此前保存的每日饮食记录。</Text></View>}
          <SectionLabel title="每日记录" action={<Text style={[styles.periodNote, { color: colors.muted }]}>{histories.length} 天</Text>} />
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.dateStrip}>{histories.map((day) => { const selected = day.date === selectedHistory?.date; return <Pressable key={day.date} onPress={() => setSelectedDate(day.date)} style={({ pressed }) => [styles.dateChip, { backgroundColor: selected ? "#196C5B" : colors.surface, borderColor: selected ? "#196C5B" : colors.border }, pressed && styles.pressed]}><Text style={[styles.dateChipDate, { color: selected ? "#FFFFFF" : colors.foreground }]}>{formatHistoryDate(day.date).replace("周", "周")}</Text><Text style={[styles.dateChipCalories, { color: selected ? "#DDF2EB" : colors.muted }]}>{Math.round(day.total.calories)} kcal</Text></Pressable>; })}</ScrollView>
          {selectedHistory ? <View style={[styles.dayCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><View style={styles.dayHeader}><View><Text style={[styles.dayEyebrow, { color: colors.muted }]}>当天摄入</Text><Text style={[styles.dayTitle, { color: colors.foreground }]}>{formatHistoryDate(selectedHistory.date)}</Text></View><View style={styles.dayHeaderActions}><Text style={[styles.dayCount, { color: colors.primary }]}>{selectedHistory.entries.length} 项</Text><Pressable onPress={deleteDay} accessibilityLabel="删除当天全部记录" style={({ pressed }) => [styles.dayDelete, pressed && styles.pressed]}><IconSymbol name="trash" size={18} color={colors.error} /></Pressable></View></View><NutrientSummary nutrients={selectedHistory.total} compact /><View style={styles.addMealRow}>{MEALS.map((meal) => <Pressable key={meal.id} onPress={() => router.push({ pathname: "/add-entry", params: { meal: meal.id, date: selectedHistory.date } })} style={({ pressed }) => [styles.addMealButton, { borderColor: colors.border, backgroundColor: "#F7FAF8" }, pressed && styles.pressed]}><Text style={styles.addMealIcon}>{meal.icon}</Text><Text style={[styles.addMealText, { color: colors.primary }]}>加{meal.label}</Text></Pressable>)}</View>{selectedMeals.map(({ meal, entries: mealEntries }) => <View key={meal.id} style={styles.mealSection}><View style={[styles.mealLabel, { backgroundColor: "#EAF5F0" }]}><Text style={styles.mealIcon}>{meal.icon}</Text><Text style={styles.mealName}>{meal.label}</Text></View>{mealEntries.map((entry) => { const nutrients = entryNutrients(entry); const step = Math.max(entry.foodBaseAmount / 2, 0.1); return <View key={entry.id} style={[styles.entryRow, { borderTopColor: colors.border }]}><View style={styles.entryCopy}><Text style={[styles.entryName, { color: colors.foreground }]}>{entry.foodName}</Text><Text style={[styles.entryMeta, { color: colors.muted }]}>{round(entry.amount)} {entry.foodUnit} · {formatCalories(nutrients.calories)}</Text></View><View style={styles.entryActions}><Pressable onPress={() => updateEntry(entry.id, { amount: Math.max(0.1, entry.amount - step) })} accessibilityLabel={`减少 ${entry.foodName} 份量`} style={({ pressed }) => [styles.entryControl, { borderColor: colors.border }, pressed && styles.pressed]}><Text style={[styles.entryControlText, { color: colors.foreground }]}>−</Text></Pressable><Pressable onPress={() => updateEntry(entry.id, { amount: entry.amount + step })} accessibilityLabel={`增加 ${entry.foodName} 份量`} style={({ pressed }) => [styles.entryControl, { borderColor: colors.border }, pressed && styles.pressed]}><Text style={[styles.entryControlText, { color: colors.foreground }]}>＋</Text></Pressable><Pressable onPress={() => deleteFood(entry.id, entry.foodName)} accessibilityLabel={`删除 ${entry.foodName}`} style={({ pressed }) => [styles.entryDelete, pressed && styles.pressed]}><IconSymbol name="trash" size={17} color={colors.error} /></Pressable></View></View>; })}</View>)}</View> : null}
        </> : <EmptyState title="还没有历史记录" description="从今天的餐食开始记录，之后可按日期回看每天的饮食明细。" />}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, minHeight: 0 }, content: { padding: 20, paddingBottom: 30, gap: 18 }, streak: { minWidth: 68, alignItems: "flex-end" }, streakNumber: { color: "#196C5B", fontSize: 23, lineHeight: 25, fontWeight: "800", fontVariant: ["tabular-nums"] }, streakLabel: { color: "#69736E", fontSize: 10, fontWeight: "700", marginTop: 2 }, segmented: { flexDirection: "row", backgroundColor: "#EAEFEA", padding: 4, borderRadius: 14, gap: 4, marginTop: -5 }, segment: { flex: 1, height: 35, borderRadius: 10, alignItems: "center", justifyContent: "center" }, segmentActive: { backgroundColor: "#196C5B" }, segmentText: { fontSize: 12, fontWeight: "800" }, pressed: { opacity: 0.7, transform: [{ scale: 0.985 }] }, chartCard: { borderWidth: 1, borderRadius: 24, padding: 18 }, chartHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }, cardEyebrow: { fontSize: 12, fontWeight: "700" }, cardTitle: { fontSize: 19, fontWeight: "800", marginTop: 3 }, goalNote: { fontSize: 11, fontWeight: "800", paddingBottom: 3 }, chart: { height: 175, flexDirection: "row", gap: 5, alignItems: "flex-end", paddingTop: 19 }, barGroup: { flex: 1, alignItems: "center", gap: 7 }, barSpace: { height: 139, justifyContent: "flex-end", width: "100%" }, bar: { borderRadius: 5, width: "100%", minWidth: 3 }, barLabel: { fontSize: 10, fontWeight: "700" }, averageCard: { borderWidth: 1, borderRadius: 20, padding: 16 }, periodNote: { fontSize: 12, fontWeight: "600" }, completionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 }, completionCard: { width: "47%", borderWidth: 1, borderRadius: 18, padding: 14, gap: 3 }, completionLabel: { fontSize: 12, fontWeight: "800" }, completionRate: { fontSize: 24, fontWeight: "800", letterSpacing: -0.5 }, completionCopy: { fontSize: 11, fontWeight: "600" }, rangeEmpty: { borderWidth: 1, borderRadius: 20, padding: 18 }, rangeEmptyTitle: { fontSize: 15, fontWeight: "800" }, rangeEmptyCopy: { fontSize: 12, fontWeight: "600", marginTop: 4 }, dateStrip: { gap: 9, paddingRight: 20 }, dateChip: { width: 104, borderWidth: 1, borderRadius: 16, padding: 12, gap: 5 }, dateChipDate: { fontSize: 12, lineHeight: 17, fontWeight: "800" }, dateChipCalories: { fontSize: 11, fontWeight: "700" }, dayCard: { borderWidth: 1, borderRadius: 22, padding: 16, gap: 14 }, dayHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" }, dayHeaderActions: { flexDirection: "row", alignItems: "center", gap: 7 }, dayEyebrow: { fontSize: 11, fontWeight: "700" }, dayTitle: { fontSize: 18, fontWeight: "800", marginTop: 3 }, dayCount: { fontSize: 12, fontWeight: "800" }, dayDelete: { width: 34, height: 34, alignItems: "center", justifyContent: "center" }, addMealRow: { flexDirection: "row", flexWrap: "wrap", gap: 7 }, addMealButton: { borderWidth: 1, borderRadius: 10, minHeight: 35, paddingHorizontal: 8, flexDirection: "row", alignItems: "center", gap: 3 }, addMealIcon: { fontSize: 12 }, addMealText: { fontSize: 11, fontWeight: "800" }, mealSection: { gap: 7, marginTop: 4 }, mealLabel: { alignSelf: "flex-start", borderRadius: 9, paddingHorizontal: 9, paddingVertical: 6, flexDirection: "row", alignItems: "center", gap: 5 }, mealIcon: { fontSize: 13 }, mealName: { color: "#196C5B", fontSize: 12, fontWeight: "800" }, entryRow: { borderTopWidth: 1, paddingTop: 10, flexDirection: "row", justifyContent: "space-between", alignItems: "center", gap: 8 }, entryCopy: { flex: 1, gap: 3 }, entryName: { fontSize: 14, fontWeight: "800" }, entryMeta: { fontSize: 12, fontWeight: "600" }, entryActions: { flexDirection: "row", alignItems: "center", gap: 4 }, entryControl: { borderWidth: 1, width: 28, height: 28, borderRadius: 8, alignItems: "center", justifyContent: "center" }, entryControlText: { fontSize: 16, fontWeight: "700" }, entryDelete: { width: 30, height: 30, alignItems: "center", justifyContent: "center" },
});
