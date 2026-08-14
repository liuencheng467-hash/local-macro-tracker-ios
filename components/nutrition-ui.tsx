import { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View, ViewStyle } from "react-native";
import Svg, { Circle } from "react-native-svg";

import { IconSymbol } from "@/components/ui/icon-symbol";
import { useColors } from "@/hooks/use-colors";
import { haptic } from "@/lib/haptics";
import { completion, formatCalories, formatGrams, Nutrients, round } from "@/lib/nutrition";

export const MACROS = [
  { key: "protein", label: "蛋白质", color: "#E97962" },
  { key: "carbs", label: "碳水", color: "#D89B2B" },
  { key: "fat", label: "脂肪", color: "#4F8CBF" },
] as const;

export function ScreenTitle({ eyebrow, title, right }: { eyebrow?: string; title: string; right?: ReactNode }) {
  const colors = useColors();
  return (
    <View style={styles.titleRow}>
      <View style={styles.titleCopy}>
        {eyebrow ? <Text style={[styles.eyebrow, { color: colors.primary }]}>{eyebrow}</Text> : null}
        <Text style={[styles.title, { color: colors.foreground }]}>{title}</Text>
      </View>
      {right}
    </View>
  );
}

export function IconButton({ name, onPress, accessibilityLabel, danger = false }: { name: Parameters<typeof IconSymbol>[0]["name"]; onPress: () => void; accessibilityLabel: string; danger?: boolean }) {
  const colors = useColors();
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      onPress={() => { haptic.light(); onPress(); }}
      style={({ pressed }) => [styles.iconButton, { backgroundColor: danger ? "#FCE9E8" : colors.surface, borderColor: danger ? "#F3C5C2" : colors.border }, pressed && styles.pressed]}
    >
      <IconSymbol name={name} size={20} color={danger ? colors.error : colors.foreground} />
    </Pressable>
  );
}

export function CircleProgress({ value, target, label = "已摄入" }: { value: number; target: number; label?: string }) {
  const colors = useColors();
  const size = 180;
  const strokeWidth = 15;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const ratio = Math.min(Math.max(completion(value, target), 0), 1);
  const remaining = Math.max(target - value, 0);
  return (
    <View style={styles.circleWrap}>
      <Svg width={size} height={size} style={{ transform: [{ rotate: "-90deg" }] }}>
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke="#DDF2EB" strokeWidth={strokeWidth} fill="none" />
        <Circle cx={size / 2} cy={size / 2} r={radius} stroke="#196C5B" strokeWidth={strokeWidth} fill="none" strokeLinecap="round" strokeDasharray={`${circumference} ${circumference}`} strokeDashoffset={circumference * (1 - ratio)} />
      </Svg>
      <View style={styles.circleContent}>
        <Text style={[styles.circleKicker, { color: colors.muted }]}>{label}</Text>
        <Text style={[styles.circleNumber, { color: colors.foreground }]}>{Math.round(value)}</Text>
        <Text style={[styles.circleUnit, { color: colors.muted }]}>/ {Math.round(target)} kcal</Text>
        <Text style={[styles.circleRemaining, { color: value > target ? colors.error : colors.primary }]}>{value > target ? `超出 ${Math.round(value - target)}` : `还可摄入 ${Math.round(remaining)}`}</Text>
      </View>
    </View>
  );
}

export function MacroProgress({ name, value, target, color }: { name: string; value: number; target: number; color: string }) {
  const colors = useColors();
  const percent = Math.min(completion(value, target), 1) * 100;
  return (
    <View style={styles.macroBlock}>
      <View style={styles.macroHeading}>
        <View style={styles.macroLabelRow}><View style={[styles.macroDot, { backgroundColor: color }]} /><Text style={[styles.macroName, { color: colors.foreground }]}>{name}</Text></View>
        <Text style={[styles.macroValue, { color: colors.muted }]}>{formatGrams(value)} <Text style={styles.macroTarget}>/ {round(target)} g</Text></Text>
      </View>
      <View style={[styles.progressTrack, { backgroundColor: colors.border }]}><View style={[styles.progressFill, { backgroundColor: color, width: `${percent}%` }]} /></View>
    </View>
  );
}

export function NutrientSummary({ nutrients, compact = false }: { nutrients: Nutrients; compact?: boolean }) {
  const colors = useColors();
  return (
    <View style={[styles.nutrientSummary, compact && styles.nutrientSummaryCompact]}>
      <View style={styles.nutrientItem}><Text style={[styles.nutrientValue, compact && styles.nutrientValueCompact, { color: colors.foreground }]}>{formatCalories(nutrients.calories)}</Text><Text style={[styles.nutrientLabel, { color: colors.muted }]}>热量</Text></View>
      {MACROS.map((macro) => <View style={styles.nutrientItem} key={macro.key}><Text style={[styles.nutrientValue, compact && styles.nutrientValueCompact, { color: macro.color }]}>{round(nutrients[macro.key])}g</Text><Text style={[styles.nutrientLabel, { color: colors.muted }]}>{macro.label}</Text></View>)}
    </View>
  );
}

export function PrimaryButton({ label, onPress, icon, disabled = false, style }: { label: string; onPress: () => void; icon?: Parameters<typeof IconSymbol>[0]["name"]; disabled?: boolean; style?: ViewStyle }) {
  return (
    <Pressable accessibilityRole="button" disabled={disabled} onPress={() => { haptic.light(); onPress(); }} style={({ pressed }) => [styles.primaryButton, disabled && styles.disabledButton, pressed && !disabled && styles.primaryPressed, style]}>
      {icon ? <IconSymbol name={icon} size={19} color="#FFFFFF" /> : null}
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

export function EmptyState({ title, description, actionLabel, onAction }: { title: string; description: string; actionLabel?: string; onAction?: () => void }) {
  const colors = useColors();
  return (
    <View style={[styles.emptyState, { backgroundColor: colors.surface, borderColor: colors.border }]}>
      <View style={styles.emptyIcon}><IconSymbol name="fork.knife" size={24} color="#196C5B" /></View>
      <Text style={[styles.emptyTitle, { color: colors.foreground }]}>{title}</Text>
      <Text style={[styles.emptyDescription, { color: colors.muted }]}>{description}</Text>
      {actionLabel && onAction ? <PrimaryButton label={actionLabel} onPress={onAction} icon="plus" style={{ alignSelf: "stretch", marginTop: 16 }} /> : null}
    </View>
  );
}

export function SectionLabel({ title, action }: { title: string; action?: ReactNode }) {
  const colors = useColors();
  return <View style={styles.sectionLabel}><Text style={[styles.sectionText, { color: colors.foreground }]}>{title}</Text>{action}</View>;
}

const styles = StyleSheet.create({
  titleRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 18 },
  titleCopy: { gap: 3 },
  eyebrow: { fontSize: 12, fontWeight: "800", letterSpacing: 0.9, textTransform: "uppercase" },
  title: { fontSize: 30, lineHeight: 36, fontWeight: "800", letterSpacing: -0.7 },
  iconButton: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: "center", justifyContent: "center" },
  pressed: { opacity: 0.65, transform: [{ scale: 0.96 }] },
  circleWrap: { width: 180, height: 180, alignSelf: "center", justifyContent: "center", alignItems: "center" },
  circleContent: { position: "absolute", alignItems: "center", justifyContent: "center", gap: 1 },
  circleKicker: { fontSize: 12, fontWeight: "600" },
  circleNumber: { fontSize: 33, lineHeight: 38, fontWeight: "800", letterSpacing: -0.9, fontVariant: ["tabular-nums"] },
  circleUnit: { fontSize: 11, fontWeight: "600" },
  circleRemaining: { marginTop: 6, fontSize: 11, fontWeight: "800" },
  macroBlock: { gap: 7 },
  macroHeading: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  macroLabelRow: { flexDirection: "row", alignItems: "center", gap: 7 },
  macroDot: { width: 8, height: 8, borderRadius: 4 },
  macroName: { fontSize: 14, fontWeight: "700" },
  macroValue: { fontSize: 13, fontWeight: "700", fontVariant: ["tabular-nums"] },
  macroTarget: { fontWeight: "500" },
  progressTrack: { height: 8, borderRadius: 8, overflow: "hidden" },
  progressFill: { height: 8, borderRadius: 8 },
  nutrientSummary: { flexDirection: "row", justifyContent: "space-between", gap: 8 },
  nutrientSummaryCompact: { gap: 4 },
  nutrientItem: { flex: 1, gap: 3 },
  nutrientValue: { fontSize: 16, fontWeight: "800", letterSpacing: -0.3, fontVariant: ["tabular-nums"] },
  nutrientValueCompact: { fontSize: 13 },
  nutrientLabel: { fontSize: 10, fontWeight: "600" },
  primaryButton: { minHeight: 52, borderRadius: 16, paddingHorizontal: 20, backgroundColor: "#196C5B", flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 8 },
  primaryText: { color: "#FFFFFF", fontSize: 16, fontWeight: "800" },
  disabledButton: { backgroundColor: "#A9B7B0" },
  primaryPressed: { transform: [{ scale: 0.98 }], opacity: 0.92 },
  emptyState: { borderWidth: 1, borderRadius: 22, padding: 24, alignItems: "center" },
  emptyIcon: { width: 48, height: 48, borderRadius: 24, alignItems: "center", justifyContent: "center", backgroundColor: "#DDF2EB", marginBottom: 14 },
  emptyTitle: { fontSize: 17, fontWeight: "800" },
  emptyDescription: { fontSize: 13, lineHeight: 19, textAlign: "center", marginTop: 6 },
  sectionLabel: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 10 },
  sectionText: { fontSize: 17, fontWeight: "800", letterSpacing: -0.2 },
});
