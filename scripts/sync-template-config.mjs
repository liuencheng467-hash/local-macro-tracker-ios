import { readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const root = resolve(import.meta.dirname, "..");
const read = (path) => readFileSync(resolve(root, path), "utf8");
const templatePath = resolve(root, "template.json");
const template = JSON.parse(readFileSync(templatePath, "utf8"));

for (const legacyConfig of ["app.config.ts", "app.config.js", "app.config.ts.disabled"]) {
  delete template.files[legacyConfig];
}

template.files["app.json"] = read("app.json");
template.files["eas.json"] = read("eas.json");
template.files["package.json"] = read("package.json");
template.files[".gitignore"] = read(".gitignore");

writeFileSync(templatePath, `${JSON.stringify(template, null, 2)}\n`);
console.log("已同步 template.json 中的 Expo、EAS、包名称与忽略规则配置。");
