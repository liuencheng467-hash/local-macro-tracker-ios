import { router } from "expo-router";
import { useMemo, useState } from "react";
import { Alert, FlatList, Platform, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

import { IconButton, ScreenTitle } from "@/components/nutrition-ui";
import { IconSymbol } from "@/components/ui/icon-symbol";
import { ScreenContainer } from "@/components/screen-container";
import { useColors } from "@/hooks/use-colors";
import { useAppData } from "@/lib/app-data";
import { formatCalories } from "@/lib/nutrition";

export default function FoodsScreen() {
  const colors = useColors();
  const { foods, toggleFavorite, deleteFood } = useAppData();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<"all" | "custom" | "favorite">("all");
  const filteredFoods = useMemo(() => foods.filter((food) => {
    const matchedQuery = food.name.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()) || food.category.includes(query.trim());
    const matchedFilter = filter === "all" || (filter === "custom" ? food.custom : food.favorite);
    return matchedQuery && matchedFilter;
  }), [filter, foods, query]);
  const confirmDelete = (id: string, name: string) => {
    const message = "该食物会从本地食物库移除；已记录到餐次中的历史营养数据会完整保留。";
    if (Platform.OS === "web" && typeof window !== "undefined") {
      if (window.confirm(`删除「${name}」？\n\n${message}`)) deleteFood(id);
      return;
    }
    Alert.alert(
      `删除「${name}」？`,
      message,
      [
        { text: "取消", style: "cancel" },
        { text: "删除", style: "destructive", onPress: () => deleteFood(id) },
      ],
    );
  };

  return (
    <ScreenContainer className="flex-1" edges={["top", "left", "right"]}>
      <View style={styles.page}>
        <ScreenTitle eyebrow="本地食物库" title="食物" right={<IconButton name="plus" onPress={() => router.push("/food-form")} accessibilityLabel="手动新建食物" />} />
        <View style={[styles.search, { backgroundColor: colors.surface, borderColor: colors.border }]}><IconSymbol name="magnifyingglass" size={20} color={colors.muted} /><TextInput value={query} onChangeText={setQuery} placeholder="搜索食物、品牌或分类" placeholderTextColor={colors.muted} style={[styles.searchInput, { color: colors.foreground }]} returnKeyType="done" /></View>
        <View style={styles.segmented}>{([ ["all", "全部"], ["custom", "我的食物"], ["favorite", "收藏"] ] as const).map(([id, label]) => <Pressable key={id} onPress={() => setFilter(id)} style={({ pressed }) => [styles.segment, filter === id && styles.segmentActive, pressed && styles.pressed]}><Text style={[styles.segmentText, { color: filter === id ? "#FFFFFF" : colors.muted }]}>{label}</Text></Pressable>)}</View>
        <FlatList
          style={styles.listViewport}
          data={filteredFoods}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.list}
          ListHeaderComponent={<Text style={[styles.count, { color: colors.muted }]}>{filter === "custom" ? "手动录入的本地食物" : `共 ${filteredFoods.length} 种食物`}</Text>}
          renderItem={({ item }) => <View style={[styles.foodCard, { backgroundColor: colors.surface, borderColor: colors.border }]}>
            <Pressable onPress={() => router.push({ pathname: "/add-entry", params: { foodId: item.id } })} style={({ pressed }) => [styles.foodMain, pressed && styles.pressed]}><View style={[styles.categoryMark, { backgroundColor: item.custom ? "#DDF2EB" : "#F2F3EF" }]}><Text style={[styles.categoryMarkText, { color: item.custom ? "#196C5B" : colors.muted }]}>{item.category.slice(0, 1)}</Text></View><View style={styles.foodCopy}><View style={styles.foodNameRow}><Text style={[styles.foodName, { color: colors.foreground }]}>{item.name}</Text>{item.custom ? <Text style={styles.customBadge}>我的</Text> : null}</View><Text style={[styles.foodMeta, { color: colors.muted }]}>每 {item.baseAmount}{item.unit} · {formatCalories(item.nutrients.calories)}</Text></View></Pressable>
            <View style={styles.foodActions}>
              <Pressable accessibilityRole="button" accessibilityLabel={`收藏 ${item.name}`} onPress={() => toggleFavorite(item.id)} style={({ pressed }) => [styles.starButton, pressed && styles.pressed]}><IconSymbol name="bookmark.fill" size={20} color={item.favorite ? "#196C5B" : "#C9D1CC"} /></Pressable>
              <Pressable accessibilityRole="button" accessibilityLabel={`删除 ${item.name}`} onPress={() => confirmDelete(item.id, item.name)} style={({ pressed }) => [styles.deleteButton, pressed && styles.pressed]}><IconSymbol name="trash" size={19} color={colors.error} /></Pressable>
            </View>
          </View>}
          ListEmptyComponent={<View style={[styles.empty, { backgroundColor: colors.surface, borderColor: colors.border }]}><Text style={[styles.emptyTitle, { color: colors.foreground }]}>没有找到食物</Text><Text style={[styles.emptyCopy, { color: colors.muted }]}>试试换个关键词，或在右上角手动新建。</Text></View>}
        />
      </View>
    </ScreenContainer>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, minHeight: 0, paddingHorizontal: 20 },
  search: { height: 52, borderRadius: 16, borderWidth: 1, paddingHorizontal: 15, alignItems: "center", flexDirection: "row", gap: 10 },
  searchInput: { flex: 1, fontSize: 15, fontWeight: "600" },
  segmented: { flexDirection: "row", backgroundColor: "#EAEFEA", padding: 4, borderRadius: 14, marginTop: 14, gap: 4 },
  segment: { flex: 1, minHeight: 34, borderRadius: 10, justifyContent: "center", alignItems: "center" },
  segmentActive: { backgroundColor: "#196C5B" },
  segmentText: { fontSize: 12, fontWeight: "800" },
  listViewport: { flex: 1, minHeight: 0 },
  list: { paddingVertical: 14, paddingBottom: 28, gap: 9 },
  count: { fontSize: 12, fontWeight: "700", marginBottom: 2 },
  foodCard: { minHeight: 72, borderRadius: 18, borderWidth: 1, paddingHorizontal: 13, paddingVertical: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  foodMain: { flexDirection: "row", alignItems: "center", flex: 1, gap: 11 },
  categoryMark: { width: 42, height: 42, borderRadius: 14, alignItems: "center", justifyContent: "center" },
  categoryMarkText: { fontSize: 16, fontWeight: "800" },
  foodCopy: { flex: 1, gap: 4 },
  foodNameRow: { flexDirection: "row", gap: 7, alignItems: "center" },
  foodName: { fontSize: 15, fontWeight: "800" },
  customBadge: { backgroundColor: "#DDF2EB", color: "#196C5B", paddingHorizontal: 6, paddingVertical: 2, borderRadius: 6, overflow: "hidden", fontSize: 10, fontWeight: "800" },
  foodMeta: { fontSize: 12, fontWeight: "600" },
  foodActions: { flexDirection: "row", alignItems: "center", gap: 2 },
  starButton: { width: 32, height: 40, justifyContent: "center", alignItems: "center" },
  deleteButton: { width: 32, height: 40, justifyContent: "center", alignItems: "center" },
  pressed: { opacity: 0.68, transform: [{ scale: 0.98 }] },
  empty: { marginTop: 28, padding: 22, borderWidth: 1, borderRadius: 20, alignItems: "center" },
  emptyTitle: { fontSize: 16, fontWeight: "800" },
  emptyCopy: { fontSize: 13, textAlign: "center", marginTop: 6 },
});
