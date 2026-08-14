# EAS 构建关联排查记录

构建错误为 `eas_project_id_missing`。当前 `app.config.ts` 已配置应用名称、slug 和原生包名，但缺少 `extra.eas.projectId`。沙盒中的 EAS CLI 未登录，因此不能从命令行自动执行 `eas init`。

已在用户已登录的 Expo 账户 `max2002` 中创建名称为“食刻”、slug 为 `local-macro-tracker-ios` 的项目。项目 UUID 为 `ddcec94b-0ade-420a-a132-881dcd90a2ab`，已写入 `app.config.ts` 的 `extra.eas.projectId` 字段，待重新验证 Expo 配置解析结果。

由于自动构建服务可能不使用用户的默认 Expo 账户上下文，配置显式声明 `owner: "max2002"`，保证 owner、slug 和 projectId 指向同一 Expo 项目。构建日志显示 EAS 在读取动态 `app.config.ts` 时发生 CommonJS 兼容性错误，因此已等价迁移为静态 `app.json`，以避免 EAS 在非交互容器中加载 TypeScript 配置失败。

后续构建日志显示项目 slug 被解析为 `app-template`。根因是 `package.json` 仍保留模板包名称；已更新为 `local-macro-tracker-ios`，与 Expo slug 和远程 EAS 项目一致。同时，在 `eas.json` 中设置 `cli.appVersionSource: "local"`，消除未来版本要求的配置警告。

当云端构建流程询问 iOS Bundle Identifier 时，已在静态 `app.json` 中显式设置为 `com.maxliu123.localmacrotrackerios`，避免后续构建因等待交互输入而停滞。
