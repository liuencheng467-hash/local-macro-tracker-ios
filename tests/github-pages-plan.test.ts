import { describe, expect, it } from "vitest";

describe("GitHub Pages 部署方案配置", () => {
  it("注入占位配置并可调用本地健康检查接口", async () => {
    const configValue = process.env.GITHUB_PAGES_PLAN_ONLY;
    expect(configValue).toBe("not-required");

    const response = await fetch("http://127.0.0.1:3000/api/health", {
      headers: { "x-config-check": configValue ?? "" },
    });
    expect(response.ok).toBe(true);
  });
});

