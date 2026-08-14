import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

import { AppDataProvider } from "@/lib/app-data";
import { ThemeProvider } from "@/lib/theme-provider";

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AppDataProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, animation: "slide_from_right" }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="food-form" options={{ presentation: "modal" }} />
          <Stack.Screen name="add-entry" options={{ presentation: "modal" }} />
          <Stack.Screen name="meal/[meal]" options={{ presentation: "card" }} />
          <Stack.Screen name="onboarding" options={{ presentation: "modal" }} />
        </Stack>
      </AppDataProvider>
    </ThemeProvider>
  );
}
