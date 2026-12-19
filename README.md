# kezi-desktop

壳子是基于 Electron Forge、Nuxt 和 Nuxt UI 的 Windows 桌面应用脚手架。内置单实例、托盘常驻、设置持久化和桌面通知。

## 使用

主页的 `Open Test Page` 打开独立窗口，`Send Notification` 发送桌面通知。点击标题栏的齿轮可查看 `Settings` 中的开关、文本和标签示例。

基于壳子开发的应用有 [jindao](https://github.com/serosme/jindao)（快捷启动）、[luozi](https://github.com/serosme/luozi)（语音输入）和 [tongzhi](https://github.com/serosme/tongzhi)（桌面通知）。

## 本地开发

使用 Node.js 24 和 pnpm 12，在仓库根目录运行以下命令。

```bash
pnpm install
pnpm dev
```

开发和打包后的桌面应用共用端口 `2070`，设置保存在 `~/.config/kezi/config.json`。关闭主页默认隐藏窗口，单击托盘图标可重新打开。

## 创建自己的应用

1. 修改 [桌面端](apps/desktop/package.json)、[渲染端](apps/renderer/package.json) 和[根目录](package.json)的包名、产品名及脚本过滤条件。
2. 为新应用分配独立端口，同步修改渲染端开发命令和[主进程服务](apps/desktop/server/index.ts)。
3. 替换图标、示例页面和设置项。按[复用指南](docs/customization.md)配置窗口、IPC 和发布流程。

## 检查与打包

```bash
pnpm lint
pnpm typecheck
pnpm build
```

Windows x64 压缩包输出到 `apps/desktop/out/make/zip/win32/x64/`。推送到 `main` 会触发[发布工作流](.github/workflows/release.yml)，更新 `latest` 和 Scoop 清单。
