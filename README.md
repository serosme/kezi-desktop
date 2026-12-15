# kezi-desktop

基于 Electron Forge + Nuxt + @nuxt/ui 的 Windows 桌面应用壳，包含托盘常驻、单实例、设置持久化、桌面通知、Electron 打包和 GitHub 自动发布。

## 快速开始

以下命令均在仓库根目录执行。先安装依赖并启动开发环境：

```bash
pnpm install
pnpm dev
```

`pnpm dev` 并行启动：

- `apps/renderer`：Nuxt 开发服务器，监听 `http://localhost:2070`
- `apps/desktop`：Electron（`electron-forge start`）

检查与打包：

```bash
pnpm lint
pnpm typecheck
pnpm build
```

`pnpm build` 先构建渲染进程，再用 Electron Forge 生成 ZIP；产物位于 `apps/desktop/out/make/zip/win32/x64/`。

## 作为脚手架复用

按下面的子节顺序逐项替换，最后执行「改完品牌后的自查」即可。

### 应用身份

- `apps/desktop/package.json`：修改 `name`（`@kezi/desktop`）和 `productName`（`kezi`）。
- `apps/renderer/package.json`：修改 `name`（`@kezi/renderer`）。
- 根 `package.json`：修改 `name`，以及 `dev:*`、`build:*` 里的 `-F @kezi/...` 过滤条件。
- 窗口名与托盘菜单显示名在 `apps/desktop/windows/index.ts` 的 `openHomeWindow()` 中，当前为「主页」，改这一处即可。
- `productName` 不只影响显示名：它还决定 `app.getName()`（托盘 tooltip）、设置目录 `~/.config/<productName>/config.json`、打包后的 exe 与 ZIP 名。改名后旧配置不会自动迁移，需要手动复制 `config.json`。

### 端口

- `apps/renderer/package.json` 的 dev 脚本：`nuxt dev --no-tui --strictPort --port 2070`。
- `apps/desktop/server/index.ts` 的 `APP_PORT = 2070`。

两处必须一致：开发时主进程轮询这个地址，打包后主进程也在这个端口启动内置服务。`--strictPort` 会让端口被占用时直接启动失败。

### 图标

- `apps/desktop/assets/icon.ico`：应用图标，Forge 打包进 exe，同时作为 `BrowserWindow` 的窗口图标（dev 下也生效）。建议包含多种尺寸（16/24/32/48/64/128/256），并保留 SVG 等源文件。
- `apps/desktop/assets/tray.png`：托盘图标，32×32，透明背景。

当前只配了 Windows 打包；跨平台需要补 `.icns`/PNG 以及对应 Forge maker。

### 页面与设置

- `apps/renderer/app/pages/index.vue`、`apps/renderer/app/pages/test.vue`：占位/演示页，换成自己的页面。
- `apps/renderer/app/components/AppCommandPalette.vue` 的「打开测试页」依赖 `window:open` IPC；删掉测试页时同步删掉这个入口。
- `apps/renderer/shared/settings/schema.ts`：顶层属性是一张卡片，第二层是一行字段；`type` 支持 `boolean`、`string`、`array`（分别渲染为开关、输入框、标签输入）。
- `apps/renderer/app/components/settings/SettingsModal.vue` 会按 schema 自动渲染，新增字段会自动进入持久化流程。
- 当前 `asr` 组是示例业务字段，换成自己的字段。
- `general.silentStart` 是与壳子耦合的示例字段：主进程启动时读取它，决定是否隐藏主页窗口。保留它就能继续使用静默启动。
- `apps/renderer/app/app.vue` 挂载了 `SettingsModal` 与 `AppCommandPalette`，界面语言是 `zh_cn`。

### 新增 IPC

渲染进程需要主进程能力时，需要改三处：

1. `apps/renderer/shared/ipc.ts` 定义类型并加入 `ElectronAPI`；
2. `apps/desktop/preload.cjs` 用 `contextBridge` 暴露方法；
3. `apps/desktop/ipc/index.ts` 注册对应的 `ipcMain` handler。

不要关闭 `contextIsolation` 或打开 `nodeIntegration`；`preload` 新增的方法要同步更新共享类型。

### 通知

- 内置通知链路：`window.electronAPI.notify({ title, body })` → `preload.cjs` 的 `notify:show` → `ipc/index.ts` 用 Electron `Notification` 弹出。
- 命令面板的「发送测试通知」可用于验证；替换产品时改 `apps/renderer/app/components/AppCommandPalette.vue` 里的标题/正文，或删掉这一项。
- 通知目前是单向触发（`ipcRenderer.send`），不返回是否成功；是否支持弹出由主进程的 `Notification.isSupported()` 判断。需要点击通知后聚焦主页、定制通知图标等行为时，再扩展这条链路。

### 打包

- `apps/desktop/forge.config.ts`：`icon` 指向应用图标；`extraResource: [renderer/.output]` 依赖渲染进程先构建完成。
- 主进程直接运行 TypeScript（`apps/desktop/package.json` 的 `main` 是 `index.ts`）；preload 必须是 `.cjs`，由 `@ts-check` 校验。不要随意加需要额外编译步骤的 TS 配置。
- 主页窗口 `backgroundThrottling: false` 禁止 Chromium 在窗口隐藏时降频，供后台计时器/网络使用；如果新应用隐藏后不需要跑后台任务，可以去掉。
- 若新应用不需要托盘常驻，需同时调整 `apps/desktop/windows/index.ts` 的关闭拦截、`windows` 的 `window-all-closed` 处理，以及 `apps/desktop/tray/index.ts`，否则关闭窗口后进程不会退出。

### 发布配置

`.github/workflows/release.yml` 里的项目相关值：

- 更新清单里的仓库地址：当前为 `serosme/kezi-desktop`；
- 更新清单文件名：`kezi.json`；
- 清单里的可执行文件与快捷键：`kezi.exe`、`Kezi`；
- ZIP 产物路径：`apps/desktop/out/make/zip/win32/x64/*.zip`。

如果新项目不使用这个更新清单格式，删掉「Generate manifest」步骤以及最后上传清单的参数即可。

### 改完品牌后的自查

```bash
git grep -nE "kezi|Kezi|2070|主页|测试页"
pnpm lint
pnpm typecheck
pnpm build
```

`productName` 派生的名字（托盘 tooltip、配置目录、exe/ZIP 名）不会出现在静态字符串里，改完后再跑一次 `pnpm dev`，确认托盘提示、设置文件位置和产物名。
