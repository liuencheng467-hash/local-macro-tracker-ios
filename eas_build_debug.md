# EAS 构建关联排查记录

构建错误为 `eas_project_id_missing`。当前 `app.config.ts` 已配置应用名称、slug 和原生包名，但缺少 `extra.eas.projectId`。沙盒中的 EAS CLI 未登录，因此不能从命令行自动执行 `eas init`。

已在用户已登录的 Expo 账户 `max2002` 中创建名称为“食刻”、slug 为 `local-macro-tracker-ios` 的项目。项目 UUID 为 `ddcec94b-0ade-420a-a132-881dcd90a2ab`，已写入 `app.config.ts` 的 `extra.eas.projectId` 字段，待重新验证 Expo 配置解析结果。

由于自动构建服务可能不使用用户的默认 Expo 账户上下文，`app.config.ts` 同时显式声明 `owner: "max2002"`，保证 owner、slug 和 projectId 指向同一 Expo 项目。
