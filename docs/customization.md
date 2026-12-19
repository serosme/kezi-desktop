# kezi-desktop 复用指南

## 修改应用名称

- 修改[桌面端](../apps/desktop/package.json)的 `productName` 和包名、[渲染端](../apps/renderer/package.json)的包名，以及[根目录](../package.json)的项目名和 `-F` 过滤条件。
- `productName` 决定应用名称、可执行文件名和设置路径 `~/.config/<productName>/config.json`。

## 修改端口

同步修改渲染端 `dev` 脚本的 `--port` 和[主进程服务](../apps/desktop/server/index.ts)的 `APP_PORT`。开发与打包使用同一端口。

## 替换图标

替换 `apps/desktop/assets/` 下的 `icon.ico`（应用和窗口）与 `tray.png`（32×32 透明托盘图标）。

## 新增页面

在 [pages](../apps/renderer/app/pages/) 下创建 Vue 页面。参考[主页](../apps/renderer/app/pages/index.vue)打开独立窗口或发送通知，参考[测试页](../apps/renderer/app/pages/test.vue)自定义标题栏。

窗口按名称复用。标题栏的 × 隐藏窗口，托盘菜单中的 `Close` 销毁窗口，`Quit` 结束应用。后台窗口保留 `backgroundThrottling: false`。

## 新增设置

在 [schema.ts](../apps/renderer/shared/settings/schema.ts) 的分组 `fields` 中添加字段，填写 `type`、`title` 和 `default`。[设置弹窗](../apps/renderer/app/components/SettingsModal.vue) 自动渲染并保存，`example` 分组可直接替换。

| 示例字段 | 类型 | 控件 |
| --- | --- | --- |
| `general.silentStart` | `boolean` | 静默启动开关，主进程启动时读取 |
| `example.text` | `string` | 文本输入框 |
| `example.tags` | `array`，元素为 `string` | 标签输入框 |

每个窗口常驻一个 `SettingsModal`，由它调用一次 `useSettings()`。页面用 `useSettingsOpen()` 控制弹窗，`useSettingsLoading()` 判断加载状态，`useSavedSettings()` 读取已保存的值。读取时补齐缺失字段，保存时写入当前 Schema 的全部字段。

## 新增 IPC

1. 在 [shared/ipc.ts](../apps/renderer/shared/ipc.ts) 定义参数和 `ElectronAPI` 方法。
2. 在 [preload.cjs](../apps/desktop/preload.cjs) 通过 `contextBridge` 暴露该方法。
3. 在 [ipc/index.ts](../apps/desktop/ipc/index.ts) 注册处理函数。保持上下文隔离，只传递可序列化的数据。

## 打包与发布

运行 `pnpm lint`、`pnpm typecheck` 和 `pnpm build`。

推送到 `main` 会触发[发布工作流](../.github/workflows/release.yml)，更新 Windows x64 ZIP 和 Scoop 清单。修改架构或输出目录时同步更新工作流。
