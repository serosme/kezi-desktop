import type { OpenWindowPayload } from '../../renderer/shared/ipc.ts'
import { BrowserWindow, ipcMain } from 'electron'
import { openWindow } from '../windows/index.ts'

export function registerIpcHandlers() {
  ipcMain.handle('window:hide', event => BrowserWindow.fromWebContents(event.sender)?.hide())

  // 不能把 BrowserWindow 返回给 invoke：无法结构化克隆
  ipcMain.handle('window:open', (_event, payload: OpenWindowPayload) =>
    openWindow(payload.name, payload.path, payload.show))
}
