# kezi-desktop 复用指南

kezi 是基于 Electron Forge、Nuxt 和 Nuxt UI 的 Windows 桌面应用脚手架，内置单实例、托盘常驻、设置持久化和桌面通知。

## 本地开发

使用 Node.js 24 和 pnpm 12。在仓库根目录执行 `pnpm install` 安装依赖，执行 `pnpm dev` 启动开发环境。开发环境下 Nuxt 监听默认端口 `3000`，正式版从本地文件加载静态页面。设置保存在 `~/.config/kezi/config.json`。

## 创建新应用

从 kezi 派生新应用时，通常按以下顺序调整：

1. 修改三个 `package.json` 中的包名、`productName` 和脚本过滤条件。
2. 保持默认开发端口 `3000`，需要与其他应用同时开发时再调整端口。
3. 替换 `icon.ico` 和 `tray.png` 图标。
4. 按业务需要调整主题、页面、设置和通知功能。
5. 删除不再使用的示例页面和示例设置。
6. 更新 README 中的使用说明和设置路径。
7. 执行 `pnpm lint`、`pnpm typecheck` 和 `pnpm build` 验证。

## 修改应用名称

- 修改[桌面端](../apps/desktop/package.json)的包名和 `productName`、[渲染端](../apps/renderer/package.json)的包名，以及[根目录](../package.json)的项目名和四个 `-F` 过滤条件。
- `productName` 使用小写，作为主进程和构建使用的默认名称，决定可执行文件名和设置路径 `~/.config/<productName>/config.json`。
- 托盘、界面、通知和 Scoop 快捷方式使用首字母大写形式。小写名称和首字母大写名称统一由 `productName` 派生，不再分别配置。
- 名称派生逻辑位于 [name.ts](../apps/desktop/name.ts) 和 [nuxt.config.ts](../apps/renderer/nuxt.config.ts)。修改 `productName` 后无需同步修改这两个文件。
- 发布工作流从桌面端 `package.json` 读取 `productName`，自动生成 `${productName}.json` 清单和首字母大写的快捷方式名称。修改应用名称时不需要修改工作流。

## 修改端口

开发环境默认使用 Nuxt 的 `3000` 端口，窗口通过[窗口模块](../apps/desktop/windows.ts)中的 `devUrl` 访问，渲染端 `dev` 脚本不重复配置端口。只有多个应用需要同时开发时，才需要更换端口；更换时同步修改 `devUrl` 和渲染端 `dev` 脚本的 `--port`。正式版通过 `nuxt generate` 生成静态文件，Forge 仅复制 `.output/public`，窗口统一加载 `public/index.html`，不需要配置端口。

## 替换图标

图标源文件统一使用 [Lucide](https://lucide.dev/icons/) 的 SVG，再分别转换为 Windows 图标和托盘图标。需要替换 `apps/desktop/assets/` 下的两个文件。

### `icon.ico`

- 用途：应用图标、可执行文件图标和窗口图标。
- 来源：从 Lucide 选择一个图标并下载 SVG。
- 格式：多尺寸 Windows ICO，通常包含 16、20、24、32、40、48、64、96、128 和 256 像素。
- 引用位置：[forge.config.ts](../apps/desktop/forge.config.ts) 的 `icon` 和 [windows.ts](../apps/desktop/windows.ts) 的窗口 `icon`。

### `tray.png`

- 用途：系统托盘图标。
- 尺寸：32×32 像素，透明背景，图标居中并保留适当边距。
- 建议确认缩放到 16×16 后线条仍然清晰，避免使用过细的描边或过多细节。
- 引用位置：[tray.ts](../apps/desktop/tray.ts) 的托盘图标路径。

### 转换方式

1. 从 [Lucide](https://lucide.dev/icons/) 选择一个图标，下载 SVG。Lucide SVG 默认使用 `viewBox="0 0 24 24"`。
2. 渲染时只把 SVG 根元素的 `width` 和 `height` 设为目标尺寸，保持 `viewBox="0 0 24 24"` 不变。不要在外面再套一层 SVG，也不要把一张大图缩放到所有尺寸。
3. 为每个目标尺寸单独从 SVG 渲染透明背景 PNG，再把各尺寸的 PNG 组装为 `icon.ico`。`tray.png` 直接使用 32×32 的渲染结果。
4. 当前图标使用白色图形和透明背景，适合深色主题。需要其他配色时，在渲染前修改 SVG 中的 `currentColor` 或描边颜色即可。

示例 SVG 结构：

```html
<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24">
  <!-- Lucide SVG 内容 -->
</svg>
```

可以使用 Electron Canvas、ImageMagick 或其他支持 SVG 直接输出的工具完成转换。转换后检查 `icon.ico` 是否包含多个尺寸，并确认 `tray.png` 为 32×32 且背景透明。

### 界面图标

页面图标统一使用 Lucide 的 `i-lucide-*` 名称，依赖 `@iconify-json/lucide`。`nuxt.config.ts` 中设置 `icon.provider: 'none'` 和 `icon.clientBundle.scan: true`，构建时扫描并内联渲染端 `.vue` 等文件中的图标，正式版不会请求 Iconify API。

图标名称应直接写在 `.vue` 文件中，例如模板的 `icon` 属性或组件脚本中的常量。不要把界面图标放在主进程或普通 `.ts` 文件中，`scan: true` 不会扫描这些位置。确实需要从主进程或动态数据返回图标时，才需要在 `icon.clientBundle.icons` 中显式列出，格式为 `lucide:图标名`：

```ts
export default defineNuxtConfig({
  icon: {
    provider: 'none',
    clientBundle: {
      icons: ['lucide:server'],
      scan: true,
    },
  },
})
```

## 修改主题

[app.config.ts](../apps/renderer/app/app.config.ts) 集中定义界面配色。Nuxt UI 默认使用 Slate 中性色和蓝色、绿色、蓝色、黄色、红色状态色。`ui.colors` 将 `primary` 设为内置的 `neutral` 色阶，供主色渐变和透明度使用；黑色无法作为多档色板配置，因此在 `main.css` 中通过 `--ui-primary: black` 和 `.dark` 下的 `--ui-primary: white` 定义黑白主色。修改 `ui.colors` 可以更换色板，应用主题随系统明暗模式切换，组件使用 Nuxt UI 语义色。

## 替换示例功能

主页提供打开测试页和发送桌面通知的示例，点击标题栏的齿轮按钮可以查看设置示例。

kezi 自带一些示例功能，新应用可以按需保留或删除：

- 通知功能：如需移除，删除 `apps/desktop/notify.ts`，移除 [ipc.ts](../apps/desktop/ipc.ts) 中的 `notify:show` 处理、[preload.cjs](../apps/desktop/preload.cjs) 中的 `notify` 方法、[shared/ipc.ts](../apps/renderer/shared/ipc.ts) 中的 `NotifyPayload` 和 `notify` 类型，并移除主页中的发送通知按钮。
- 示例设置：`apps/desktop/schema.ts` 中 `general.silentStart` 是启动流程使用的核心设置，通常保留。`example` 分组、[SettingsModal.vue](../apps/renderer/app/components/SettingsModal.vue) 和 [useSettings.ts](../apps/renderer/app/composables/useSettings.ts) 是示例设置，可以替换为业务页面或删除。
- 示例页面：[test.vue](../apps/renderer/app/pages/test.vue) 仅用于演示独立窗口。不需要测试页时可以直接删除，窗口复用和动态托盘能力仍然保留。
- 删除示例功能后，同步更新 README 中的使用说明和目录说明。

## 新增页面

在 [pages](../apps/renderer/app/pages/) 目录下创建 Vue 页面。可以参考[主页](../apps/renderer/app/pages/index.vue)实现打开独立窗口或发送通知，参考[测试页](../apps/renderer/app/pages/test.vue)自定义标题栏。

窗口按名称复用。开发版和正式版均使用哈希路由，`openWindow({ name: '测试页', path: '/test' })` 会加载 `#/test`。传入应用内路径即可，无需拼接地址。

静默启动会创建并加载隐藏主页。标题栏的 ×、Alt+F4 和托盘子菜单中的 `隐藏` 仅隐藏窗口，`显示` 恢复显示，`关闭` 释放对应窗口，`开发者工具` 打开对应窗口的开发者工具。最后一个窗口关闭后程序仍驻留托盘，`退出` 结束应用。后台窗口保留 `backgroundThrottling: false`。

## 新增设置

在 [schema.ts](../apps/desktop/schema.ts) 的 `defaults()` 中按业务分组声明初始值。`general` 用于静默启动等通用设置，其他分组由应用自定义。TypeScript 从默认值推导类型，空数组需要指定元素类型，例如 `[] as string[]`。

[设置弹窗](../apps/renderer/app/components/SettingsModal.vue) 手动绑定字段，标题、控件、布局和重置操作均由页面决定，新增字段不会自动生成界面。可以删除示例组，也可以直接在业务页面中使用设置。

```vue
<script setup lang="ts">
const state = useAppState()
const save = useSaveSettings()
</script>

<template>
  <USwitch
    :model-value="state.settings.general.silentStart"
    @update:model-value="save({ general: { silentStart: $event } })"
  />
</template>
```

每个窗口在应用入口读取一次状态并订阅变更。页面通过 `useAppState()` 获取状态，通过 `useSaveSettings()` 提交修改。主进程合并并写入设置后，将变更广播到所有窗口。只有 `settings` 会写入磁盘。

需要在运行期间保存其他数据时，在 [shared/ipc.ts](../apps/renderer/shared/ipc.ts) 的 `State` 中加入字段，在 [index.ts](../apps/desktop/index.ts) 中初始化，并通过 `publishState()` 广播变更。渲染端仍通过 `useAppState()` 读取，不需要额外订阅。最近应用列表等运行态数据可以按这种方式实现。

标题栏通过 `title` 和 `icon` 指定文字和图标。将 `<SettingsModal />` 放入标题栏的默认插槽后即可显示设置按钮，页面也可以提供其他操作。示例弹窗使用 `useSettings()` 暂存修改，并在停止编辑 500 毫秒或关闭弹窗时提交。

## 新增 IPC

1. 在 [shared/ipc.ts](../apps/renderer/shared/ipc.ts) 定义参数和 `ElectronAPI` 方法。
2. 在 [preload.cjs](../apps/desktop/preload.cjs) 通过 `contextBridge` 暴露该方法。
3. 在 [ipc.ts](../apps/desktop/ipc.ts) 注册处理函数。保持上下文隔离，仅传递可序列化的数据。

## 打包与发布

执行 `pnpm lint`、`pnpm typecheck` 和 `pnpm build`。Windows x64 压缩包输出到 `apps/desktop/out/make/zip/win32/x64/`。

桌面端依赖被 pnpm 提升到仓库根目录，Forge 打包时不会自动复制。使用原生模块时，需要在 `forge.config.ts` 的 `packageAfterPrune` 中把模块和平台包复制到 `buildPath/node_modules`。如有需要，可以配置 `rebuildConfig.ignoreModules` 跳过重编译，并在 `pnpm-workspace.yaml` 的 `allowBuilds` 中声明构建策略。

推送到 `main` 分支会触发[发布工作流](../.github/workflows/release.yml)，更新 `latest` 和 Scoop 清单。工作流默认读取桌面端 `productName` 生成压缩包、清单文件和快捷方式名称。修改架构、输出目录或发布方式时，同步更新工作流。
