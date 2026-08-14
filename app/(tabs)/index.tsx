import { router } from "expo-router";
import { ScrollView, StyleSheet, Text, View, Pressable } from "react-native";

import { CircleProgress, IconButton, MACROS, MacroProgress, PrimaryButton, ScreenTitle, SectionLabel } from "@/components/nutrition-ui";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppData } from "@/lib/app-data";
import { formatCalories, getLocalDate, MEALS, sumNutrients } from "@/lib/nutrition";

function currentMeal() {
  const hour = new Date().getHours();
  if (hour < 10) return "breakfast";
  if (hour < 15) return "lunch";
  if (hour < 20) return "dinner";
  return "snack";
}

export default function TodayScreen() {
  const colors = useColors();
  const { goals, entriesForDate, hydrated } = useAppData();
  const entries = entriesForDate(getLocalDate());
  const total = sumNutrients(entries);
  const dayLabel = new Intl.DateTimeFormat("zh-CN", { month: "long", day: "numeric", weekday: "short" }).format(new Date());

  if (!hydrated) return <ScreenContainer />;

  return (
    <ScreenContainer className="flex-1" edges={["top", "left", "right"]}>
      <ScrollView style={styles.scroll} contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
        <ScreenTitle eyebrow={dayLabel} title="今天，吃得怎样？" right={<IconButton name="calendar" onPress={() => router.push("/history" as never)} accessibilityLabel="查看历史记录" />} />

        {!goals.initialized ? <Pressable onPress={() => router.push("/onboarding")} style={({ pressed }) => [styles.goalPrompt, pressed && styles.pressed]}><View><Text style={styles.goalPromptTitle}>先设定你的每日目标</Text><Text style={styles.goalPromptCopy}>花 30 秒，让每一餐都有方向</Text></View><IconSymbol name="chevron.right" size={22} color="#196C5B" /></Pressable> : null}

        <View style={[styles.heroCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <CircleProgress value={total.calories} target={goals.calories} />
          <View style={styles.macroStack}>{MACROS.map((macro) => <MacroProgress key={macro.key} name={macro.label} color={macro.color} value={total[macro.key]} target={goals[macro.key]} />)}</View>
        </View>

        <View style={styles.quickRow}>
          <View style={[styles.quickInfo, { backgroundColor: "#DDF2EB" }]}><IconSymbol name="flame.fill" size={20} color="#196C5B" /><View><Text style={styles.quickLabel}>今日已记录</Text><Text style={styles.quickValue}>{entries.length} 项食物</Text></View></View>
          <PrimaryButton label="添加食物" icon="plus" onPress={() => router.push({ pathname: "/add-entry", params: { meal: currentMeal() } })} style={styles.quickButton} />
        </View>

        <SectionLabel title="今天的餐食" action={<Text style={[styles.muted, { color: colors.muted }]}>{entries.length ? `共 ${entries.length} 项` : "尚未记录"}</Text>} />
        <View style={styles.mealStack}>
          {MEALS.map((meal) => {
            const mealEntries = entries.filter((entry) => entry.meal === meal.id);
            const mealTotal = sumNutrients(mealEntries);
            return (
              <Pressable key={meal.id} onPress={() => router.push({ pathname: "/meal/[meal]", params: { meal: meal.id } })} style={({ pressed }) => [styles.mealCard, { backgroundColor: colors.surface, borderColor: colors.border }, pressed && styles.pressed]}>
                <View style={styles.mealIcon}><Text style={styles.mealIconText}>{meal.icon}</Text></View>
                <View style={styles.mealCopy}><Text style={[styles.mealTitle, { color: colors.foreground }]}>{meal.label}</Text><Text style={[styles.mealSubtitle, { color: colors.muted }]}>{mealEntries.length ? `${mealEntries.length} 项食物` : meal.subtitle}</Text></View>
                <View style={styles.mealRight}><Text style={[styles.mealCalories, { color: colors.foreground }]}>{formatCalories(mealTotal.calories)}</Text><IconSymbol name="chevron.right" size={18} color={colors.muted} /></View>
              </Pressable>
            );
          })}
        </View>
        <View style={{ height: 14 }} />
      </ScrollView>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, minHeight: 0 },
  content: { padding: 20, paddingBottom: 28, gap: 18 },
  heroCard: { borderWidth: 1, borderRadius: 28, padding: 20, gap: 22 },
  macroStack: { gap: 17 },
  goalPrompt: { backgroundColor: "#DDF2EB", borderRadius: 18, padding: 16, flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  goalPromptTitle: { fontSize: 15, fontWeight: "800", color: "#164E42" },
  goalPromptCopy: { color: "#337466", marginTop: 3, fontSize: 12, fontWeight: "600" },
  pressed: { opacity: 0.72, transform: [{ scale: 0.985 }] },
  quickRow: { flexDirection: "row", gap: 10 },
  quickInfo: { flex: 1, borderRadius: 18, padding: 14, flexDirection: "row", gap: 10, alignItems: "center" },
  quickLabel: { fontSize: 11, color: "#337466", fontWeight: "700" },
  quickValue: { fontSize: 14, color: "#164E42", fontWeight: "800", marginTop: 2 },
  quickButton: { flex: 1, minHeight: 62, borderRadius: 18, paddingHorizontal: 12 },
  muted: { fontSize: 12, fontWeight: "600" },
  mealStack: { gap: 10 },
  mealCard: { minHeight: 78, borderWidth: 1, borderRadius: 20, padding: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  mealIcon: { width: 43, height: 43, borderRadius: 15, backgroundColor: "#F2F5F1", alignItems: "center", justifyContent: "center" },
  mealIconText: { fontSize: 19 },
  mealCopy: { flex: 1, gap: 3 },
  mealTitle: { fontSize: 16, fontWeight: "800" },
  mealSubtitle: { fontSize: 12, fontWeight: "600" },
  mealRight: { alignItems: "flex-end", gap: 5, flexDirection: "row" },
  mealCalories: { fontSize: 13, fontWeight: "800" },
});
