# kezi-desktop

壳子是基于 Electron Forge、Nuxt 和 Nuxt UI 的 Windows 桌面应用脚手架。内置单实例、托盘常驻、设置持久化和桌面通知，可生成 Windows x64 ZIP 压缩包。

## 本地开发

在仓库根目录运行以下命令，启动 Nuxt 渲染进程和 Electron 主进程。

```bash
pnpm install
pnpm dev
```

开发和打包后的应用都使用 `2070` 端口。关闭主页默认隐藏窗口，单击托盘图标可重新打开。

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

构建结果在 `apps/desktop/out/make/zip/win32/x64/`。推送到 `main` 会触发[发布工作流](.github/workflows/release.yml)，更新 `latest` 和 Scoop 清单。
