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
- `productName` 不只影响显示名：它还决定 `app.getName()`、设置目录 `~/.config/<productName>/config.json`、打包后的 exe 与 ZIP 名。改名后旧配置不会自动迁移，需要手动复制 `config.json`。

主页标题栏、托盘提示和 Scoop 快捷方式会将产品名的首字母大写，其余字符保持原样。例如 `kezi` 显示为 `Kezi`，配置目录和可执行文件仍使用 `kezi` 和 `kezi.exe`。

### 窗口与托盘

- 点击窗口的关闭按钮或在托盘选择「隐藏」，窗口会留在后台。「关闭」会销毁该窗口，应用继续驻留托盘。单击托盘图标可再次打开主页。
- 再次启动应用会唤起已有实例的主页。如果首次启动还在加载设置，主进程会等服务就绪后再显示主页。托盘「重启」启动的新进程同样会申请单实例锁。

### 端口

- `apps/renderer/package.json` 的 dev 脚本：`nuxt dev --no-tui --strictPort --port 2070`。
- `apps/desktop/server/index.ts` 的 `APP_PORT = 2070`。

两处必须一致：开发时主进程轮询这个地址，打包后主进程也在这个端口启动内置服务。`--strictPort` 会让端口被占用时直接启动失败。

### 图标

- `apps/desktop/assets/icon.ico`：应用图标，Forge 打包进 exe，同时作为 `BrowserWindow` 的窗口图标（dev 下也生效）。建议包含多种尺寸（16/24/32/48/64/128/256），并保留 SVG 等源文件。
- `apps/desktop/assets/tray.png`：托盘图标，32×32，透明背景。

当前只配了 Windows 打包；跨平台需要补 `.icns`/PNG 以及对应 Forge maker。

默认主页的标题栏可拖动，右上角按钮隐藏当前窗口。替换主页时保留标题栏的 `[app-region:drag]`，按钮等交互元素使用 `[app-region:no-drag]`，这样点击时不会拖动窗口。

### 页面与设置

- `apps/renderer/app/pages/index.vue`、`apps/renderer/app/pages/test.vue`：占位/演示页，换成自己的页面。
- `apps/renderer/app/components/AppCommandPalette.vue` 的「打开测试页」依赖 `window:open` IPC；删掉测试页时同步删掉这个入口。
- `apps/renderer/shared/settings/schema.ts`：顶层属性是一张卡片，第二层是一行字段；`type` 支持 `boolean`、`string`、`array`（分别渲染为开关、输入框、标签输入）。
- `apps/renderer/app/components/settings/SettingsModal.vue` 会按 schema 自动渲染，新增字段会自动进入持久化流程。
- 当前 `asr` 组是示例业务字段，换成自己的字段。
- `general.silentStart` 是与壳子耦合的示例字段：主进程启动时读取它，决定是否隐藏主页窗口。保留它就能继续使用静默启动。
- `apps/renderer/app/app.vue` 挂载了 `SettingsModal` 与 `AppCommandPalette`，界面语言是 `zh_cn`。

`app.vue` 在每个窗口中调用一次 `useSettings()`，负责加载设置、管理表单草稿和自动保存。其他组件通过 `useSavedSettings()` 读取当前窗口的共享状态，例如读取示例热词列表：

```ts
const settings = useSavedSettings()
const loading = useSettingsLoading()
const hotwords = computed(() => settings.value.asr.hotwords)
```

首次加载完成前，组件会读到默认值。显示「尚未配置」等提示时，先等 `loading.value` 变为 `false`，避免打开窗口时闪过错误提示。加载失败时也会结束等待，由 API 插件显示错误。子组件只需读取共享状态，无需再次调用 `useSettings()`。

主进程在 `await startServer()` 后可从 `apps/desktop/server/index.ts` 导入 `getSettings`。每次 `await getSettings()` 都会读取当前已保存的设置。

编辑停止 500 毫秒后提交草稿，保存成功后用接口返回的设置更新共享状态。多个窗口之间不会自动同步。业务组件应通过设置表单修改配置，直接修改共享状态不会保存到磁盘。

### 新增 IPC

渲染进程需要主进程能力时，需要改三处：

1. `apps/renderer/shared/ipc.ts` 定义类型并加入 `ElectronAPI`；
2. `apps/desktop/preload.cjs` 用 `contextBridge` 暴露方法；
3. `apps/desktop/ipc/index.ts` 注册对应的 `ipcMain` handler。

不要关闭 `contextIsolation` 或打开 `nodeIntegration`；`preload` 新增的方法要同步更新共享类型。

### 主进程向窗口推送状态

例如，主进程可在任务进度改变时调用 `win.webContents.send('task:progress', percent)`。只向需要该数据的应用窗口发送。将下面的方法签名加入 `ElectronAPI`。

```ts
export interface ElectronAPI {
  onProgress: (callback: (percent: number) => void) => () => void
}
```

在 `preload.cjs` 的 `api` 对象中实现该方法。只传递进度数值，通道名固定在 preload 内。取消订阅时用同一个函数引用移除监听。

```js
const api = {
  onProgress(callback) {
    /** @param {Electron.IpcRendererEvent} _event @param {number} percent */
    const listener = (_event, percent) => callback(percent)
    ipcRenderer.on('task:progress', listener)
    return () => ipcRenderer.removeListener('task:progress', listener)
  },
}
```

在 Vue 组件的 `<script setup>` 中订阅，组件销毁时自动清理。

```ts
const progress = ref(0)
const unsubscribe = window.electronAPI.onProgress(value => progress.value = value)
onScopeDispose(unsubscribe)
```

此示例只接收后续变化。如果重开窗口时也要显示当前进度，先注册监听，再通过固定的 IPC 通道请求主进程返回当前值。

### 通知

- 内置通知链路：`window.electronAPI.notify({ title, body })` → `preload.cjs` 的 `notify:show` → `ipc/index.ts` 用 Electron `Notification` 弹出。
- 命令面板的「发送测试通知」可用于验证；替换产品时改 `apps/renderer/app/components/AppCommandPalette.vue` 里的标题/正文，或删掉这一项。
- 通知目前是单向触发（`ipcRenderer.send`），不返回是否成功；是否支持弹出由主进程的 `Notification.isSupported()` 判断。需要点击通知后聚焦主页、定制通知图标等行为时，再扩展这条链路。

### 打包

- `apps/desktop/forge.config.ts`：`icon` 指向应用图标；`extraResource: [renderer/.output]` 依赖渲染进程先构建完成。
- 主进程直接运行 TypeScript（`apps/desktop/package.json` 的 `main` 是 `index.ts`）；preload 必须是 `.cjs`，由 `@ts-check` 校验。不要随意加需要额外编译步骤的 TS 配置。
- 主页窗口 `backgroundThrottling: false` 禁止 Chromium 在窗口隐藏时降频，供后台计时器/网络使用；如果新应用隐藏后不需要跑后台任务，可以去掉。
- 若新应用不需要托盘常驻，需同时调整 `apps/desktop/windows/index.ts` 的关闭拦截、`windows` 的 `window-all-closed` 处理，以及 `apps/desktop/tray/index.ts`，否则关闭窗口后进程不会退出。

#### 检查提升到工作区根目录的依赖

本项目使用 `nodeLinker: hoisted`。桌面进程在开发时能从根目录的 `node_modules` 加载模块，但 Forge 从 `apps/desktop` 打包，ZIP 生成成功也可能缺少这些模块。

1. 把运行时依赖声明在 `apps/desktop/package.json` 的 `dependencies` 中。构建后检查 `apps/desktop/out/<productName>-win32-x64/resources/app/node_modules/`，包括间接依赖和目标平台的原生二进制。
2. 如果有依赖被提升且漏打包，可在 `apps/desktop/forge.config.ts` 的 `hooks.packageAfterPrune` 中用 `node:fs/promises` 的 `cp` 递归复制所需模块到 `buildPath/node_modules`。按目标平台和架构选择对应的原生包，升级依赖后重新核对。
3. 把 ZIP 解压到仓库外，启动 exe 并实际调用相关功能，避免误用开发目录中的依赖。

### 发布配置

推送到 `main` 会触发 `.github/workflows/release.yml`，构建 Windows x64 ZIP 并更新 `latest` 发布。创建衍生项目时，通常只需按「应用身份」修改包名与产品名。

- 工作流从 `apps/desktop/package.json` 读取 `productName`，生成 `<productName>.json`，快捷方式指向 `<productName>.exe`。
- 清单的下载地址使用当前 GitHub 服务器、仓库和 ZIP 文件名，SHA-256 由同一个 ZIP 计算。版本号取北京时间，格式为 `yyyyMMddHHmmss`。
- 如果修改打包架构或输出目录，请同步调整清单的架构及 ZIP 查找路径 `apps/desktop/out/make/zip/win32/x64/*.zip`。

### 改完品牌后的自查

```bash
git grep -nE "kezi|Kezi|2070|主页|测试页"
pnpm lint
pnpm typecheck
pnpm build
```

`productName` 派生的名字（托盘 tooltip、配置目录、exe/ZIP 名）不会出现在静态字符串里，改完后再跑一次 `pnpm dev`，确认托盘提示、设置文件位置和产物名。
