import { useMemo, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

import { EmptyState, NutrientSummary, ScreenTitle, SectionLabel } from "@/components/nutrition-ui";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppData } from "@/lib/app-data";
import { getLocalDate, Nutrients, sumNutrients } from "@/lib/nutrition";

type Period = 7 | 30;

function dateKey(offset: number) {
  const date = new Date();
  date.setDate(date.getDate() - offset);
  return getLocalDate(date);
}

function weekdayLabel(date: Date) {
  return new Intl.DateTimeFormat("zh-CN", { weekday: "short" }).format(date).replace("周", "");
}

export default function HistoryScreen() {
  const colors = useColors();
  const { entries, goals } = useAppData();
  const [period, setPeriod] = useState<Period>(7);
  const days = useMemo(() => Array.from({ length: period }, (_, index) => {
    const offset = period - index - 1;
    const date = new Date();
    date.setDate(date.getDate() - offset);
    const key = dateKey(offset);
    const dayEntries = entries.filter((entry) => entry.date === key);
    return { key, date, total: sumNutrients(dayEntries), count: dayEntries.length };
  }), [entries, period]);
  const activeDays = days.filter((day) => day.count > 0);
  const total = sumNutrients(days.map((day) => day.total));
  const divisor = activeDays.length || 1;
  const average: Nutrients = {
    calories: total.calories / divisor,
    protein: total.protein / divisor,
    carbs: total.carbs / divisor,
    fat: total.fat / divisor,
  };
  const maxCalories = Math.max(goals.calories, ...days.map((day) => day.total.calories), 1);
  const consecutive = useMemo(() => {
    let result = 0;
    for (let offset = 0; offset < 365; offset += 1) {
      if (entries.some((entry) => entry.date === dateKey(offset))) result += 1;
      else break;
    }
    return result;
  }, [entries]);

  return (
    <ScreenContainer className="flex-1" edges={["top", "left", "right"]}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenTitle
          eyebrow="本地记录"
          title="历史"
          right={<View style={styles.streak}><Text style={styles.streakNumber}>{consecutive}</Text><Text style={styles.streakLabel}>连续记录</Text></View>}
        />
        <View style={styles.segmented}>
          {([ [7, "近 7 天"], [30, "近 30 天"] ] as const).map(([value, label]) => (
            <Pressable key={value} onPress={() => setPeriod(value)} style={({ pressed }) => [styles.segment, period === value && styles.segmentActive, pressed && styles.pressed]}>
              <Text style={[styles.segmentText, { color: period === value ? "#FFFFFF" : colors.muted }]}>{label}</Text>
            </Pressable>
          ))}
        </View>
        {activeDays.length ? <>
          <View style={[styles.chartCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <View style={styles.chartHeader}>
              <View><Text style={[styles.cardEyebrow, { color: colors.muted }]}>每日热量</Text><Text style={[styles.cardTitle, { color: colors.foreground }]}>最近 {period} 天</Text></View>
              <Text style={[styles.goalNote, { color: colors.primary }]}>目标 {goals.calories} kcal</Text>
            </View>
            <View style={styles.chart}>
              {days.map((day) => {
                const height = Math.max((day.total.calories / maxCalories) * 134, day.count ? 5 : 2);
                const isToday = day.key === getLocalDate();
                return <View key={day.key} style={styles.barGroup}><View style={styles.barSpace}><View style={[styles.bar, { height, backgroundColor: isToday ? "#196C5B" : day.count ? "#82BDAE" : "#E1E6E1" }]} /></View><Text style={[styles.barLabel, { color: isToday ? colors.primary : colors.muted }]}>{period === 7 ? weekdayLabel(day.date) : day.date.getDate()}</Text></View>;
              })}
            </View>
          </View>
          <SectionLabel title="平均摄入" action={<Text style={[styles.periodNote, { color: colors.muted }]}>{activeDays.length} 天有记录</Text>} />
          <View style={[styles.averageCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><NutrientSummary nutrients={average} /></View>
          <SectionLabel title="目标完成" />
          <View style={styles.completionGrid}>
            {([ ["热量", average.calories, goals.calories, "#196C5B"], ["蛋白质", average.protein, goals.protein, "#E97962"], ["碳水", average.carbs, goals.carbs, "#D89B2B"], ["脂肪", average.fat, goals.fat, "#4F8CBF"] ] as const).map(([label, value, goal, color]) => (
              <View key={label} style={[styles.completionCard, { backgroundColor: colors.surface, borderColor: colors.border }]}><Text style={[styles.completionLabel, { color }]}>{label}</Text><Text style={[styles.completionRate, { color: colors.foreground }]}>{Math.round((value / goal) * 100)}%</Text><Text style={[styles.completionCopy, { color: colors.muted }]}>平均每日</Text></View>
            ))}
          </View>
        </> : <EmptyState title="还没有历史记录" description="从今天的餐食开始记录，7 天后就能在这里查看趋势。" />}
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, minHeight: 0 },
  content: { padding: 20, paddingBottom: 30, gap: 18 },
  streak: { minWidth: 68, alignItems: "flex-end" },
  streakNumber: { color: "#196C5B", fontSize: 23, lineHeight: 25, fontWeight: "800", fontVariant: ["tabular-nums"] },
  streakLabel: { color: "#69736E", fontSize: 10, fontWeight: "700", marginTop: 2 },
  segmented: { flexDirection: "row", backgroundColor: "#EAEFEA", padding: 4, borderRadius: 14, gap: 4, marginTop: -5 },
  segment: { flex: 1, height: 35, borderRadius: 10, alignItems: "center", justifyContent: "center" },
  segmentActive: { backgroundColor: "#196C5B" },
  segmentText: { fontSize: 12, fontWeight: "800" },
  pressed: { opacity: 0.7, transform: [{ scale: 0.985 }] },
  chartCard: { borderWidth: 1, borderRadius: 24, padding: 18 },
  chartHeader: { flexDirection: "row", justifyContent: "space-between", alignItems: "flex-end" },
  cardEyebrow: { fontSize: 12, fontWeight: "700" },
  cardTitle: { fontSize: 19, fontWeight: "800", marginTop: 3 },
  goalNote: { fontSize: 11, fontWeight: "800", paddingBottom: 3 },
  chart: { height: 175, flexDirection: "row", gap: 5, alignItems: "flex-end", paddingTop: 19 },
  barGroup: { flex: 1, alignItems: "center", gap: 7 },
  barSpace: { height: 139, justifyContent: "flex-end", width: "100%" },
  bar: { borderRadius: 5, width: "100%", minWidth: 3 },
  barLabel: { fontSize: 10, fontWeight: "700" },
  averageCard: { borderWidth: 1, borderRadius: 20, padding: 16 },
  periodNote: { fontSize: 12, fontWeight: "600" },
  completionGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  completionCard: { width: "47%", borderWidth: 1, borderRadius: 18, padding: 14, gap: 3 },
  completionLabel: { fontSize: 12, fontWeight: "800" },
  completionRate: { fontSize: 24, fontWeight: "800", letterSpacing: -0.5 },
  completionCopy: { fontSize: 11, fontWeight: "600" },
});
