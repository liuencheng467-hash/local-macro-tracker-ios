import { readFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const template = JSON.parse(readFileSync(resolve(root, "template.json"), "utf8"));
const files = template.files ?? {};
const config = JSON.parse(files["app.json"] ?? "{}");
const packageJson = JSON.parse(files["package.json"] ?? "{}");
const eas = JSON.parse(files["eas.json"] ?? "{}");

const errors = [];
if (files["app.config.ts"] || files["app.config.js"]) errors.push("模板仍包含旧动态 Expo 配置");
if (config.expo?.slug !== "local-macro-tracker-ios") errors.push("模板中的 Expo slug 不正确");
if (config.expo?.ios?.bundleIdentifier !== "com.maxliu123.localmacrotrackerios") errors.push("模板中的 iOS Bundle Identifier 不正确");
if (config.expo?.extra?.eas?.projectId !== "ddcec94b-0ade-420a-a132-881dcd90a2ab") errors.push("模板中的 EAS projectId 不正确");
if (packageJson.name !== "local-macro-tracker-ios") errors.push("模板中的 package.json 名称不正确");
if (eas.cli?.appVersionSource !== "local") errors.push("模板中的 EAS 版本来源未设置");

if (errors.length) {
  console.error(errors.join("；"));
  process.exit(1);
}

console.log("模板构建配置验证通过：静态 app.json、EAS projectId、iOS Bundle Identifier 与包名称一致。");
