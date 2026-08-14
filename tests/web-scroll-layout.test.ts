import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";

function source(path: string) {
  return readFileSync(resolve(process.cwd(), path), "utf8");
}

describe("web scroll layout", () => {
  it("keeps the application shell shrinkable so nested scroll views receive a viewport", () => {
    expect(source("components/screen-container.tsx")).toContain("minHeight: 0");
    expect(source("lib/theme-provider.tsx")).toContain("minHeight: 0");
    expect(source("global.css")).toContain("#root");
  });

  it("gives every long-form page or list a flex-bounded scroll viewport", () => {
    const scrollScreens = [
      "app/(tabs)/index.tsx",
      "app/(tabs)/history.tsx",
      "app/(tabs)/profile.tsx",
      "app/food-form.tsx",
      "app/onboarding.tsx",
      "app/add-entry.tsx",
    ];
    scrollScreens.forEach((path) => {
      const file = source(path);
      expect(file).toContain("minHeight: 0");
      expect(file).toContain("styles.scroll");
    });

    ["app/(tabs)/foods.tsx", "app/meal/[meal].tsx", "app/add-entry.tsx"].forEach((path) => {
      expect(source(path)).toContain("styles.listViewport");
    });
  });
});
