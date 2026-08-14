# EAS 构建关联排查记录

构建错误为 `eas_project_id_missing`。当前 `app.config.ts` 已配置应用名称、slug 和原生包名，但缺少 `extra.eas.projectId`。沙盒中的 EAS CLI 未登录，因此不能从命令行自动执行 `eas init`。

已在用户已登录的 Expo 账户 `max2002` 中创建名称为“食刻”、slug 为 `local-macro-tracker-ios` 的项目。项目 UUID 为 `ddcec94b-0ade-420a-a132-881dcd90a2ab`，已写入 `app.config.ts` 的 `extra.eas.projectId` 字段，待重新验证 Expo 配置解析结果。

由于自动构建服务可能不使用用户的默认 Expo 账户上下文，配置显式声明 `owner: "max2002"`，保证 owner、slug 和 projectId 指向同一 Expo 项目。构建日志显示 EAS 在读取动态 `app.config.ts` 时发生 CommonJS 兼容性错误，因此已等价迁移为静态 `app.json`，以避免 EAS 在非交互容器中加载 TypeScript 配置失败。

后续构建日志显示项目 slug 被解析为 `app-template`。根因是 `package.json` 仍保留模板包名称；已更新为 `local-macro-tracker-ios`，与 Expo slug 和远程 EAS 项目一致。同时，在 `eas.json` 中设置 `cli.appVersionSource: "local"`，消除未来版本要求的配置警告。

当云端构建流程询问 iOS Bundle Identifier 时，已在静态 `app.json` 中显式设置为 `com.maxliu123.localmacrotrackerios`，避免后续构建因等待交互输入而停滞。

## 2026-08-14 全链路审计

本地以与云端相同的生产环境变量解析 `app.json`，可得到一致的 `slug: local-macro-tracker-ios`、`ios.bundleIdentifier: com.maxliu123.localmacrotrackerios` 与 EAS `projectId`。静态配置、`eas.json` 与 `package.json` 已被 Git 跟踪；项目没有 `.easignore`，`.gitignore` 也未排除 `app.json`。

然而，Expo 的远程 Builds 页面没有任何已创建的远程构建，且 Manus 构建日志始终在本地执行 `eas build` 的 Bundle Identifier 问答之前停滞。这表明问题发生在构建提交给 Expo 之前。后续审计将核对构建服务是否从 `template.json` 的陈旧模板文件清单重建源代码；该文件仍嵌入模板默认 `package.json` 和动态 `app.config.ts`，而没有当前静态 `app.json`。

## 网页备用入口

为替代不稳定的 Expo Go 连接，生产 `build` 流程现在先执行 `expo export --platform web` 并生成 `web-build`，再编译 Node 服务。服务检测到静态产物后会托管网页资源，并为非 API 路由返回应用入口，从而使已发布域名可在手机 Safari 中访问。
