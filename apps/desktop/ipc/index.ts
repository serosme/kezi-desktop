import type { NotifyPayload, OpenWindowPayload } from '../../renderer/shared/ipc.ts'
import { BrowserWindow, ipcMain } from 'electron'
import { notify } from '../notify.ts'
import { openWindow } from '../windows/index.ts'

export function registerIpcHandlers() {
  ipcMain.handle('window:hide', event => BrowserWindow.fromWebContents(event.sender)?.hide())

  ipcMain.handle('window:open', (_event, payload: OpenWindowPayload) =>
    openWindow(payload.name, payload.path))

  ipcMain.on('notify:show', (_event, { title, body }: NotifyPayload) => notify(title, body))
}
