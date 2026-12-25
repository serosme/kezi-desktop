import { app, dialog } from 'electron'
import { registerIpcHandlers } from './ipc.ts'
import { readSettings } from './settings.ts'
import { createTray } from './tray.ts'
import { openHomeWindow, waitForDevServer } from './windows.ts'

app.commandLine.appendSwitch('lang', 'zh-CN')

if (!app.requestSingleInstanceLock()) {
  app.quit()
}
else {
  let ready = false
  let showRequested = false
  app.on('second-instance', () => {
    if (ready)
      void openHomeWindow()
    else
      showRequested = true
  })

  app.whenReady()
    .then(async () => {
      if (!app.isPackaged)
        await waitForDevServer()

      const state = {
        settings: readSettings(),
      }
      registerIpcHandlers(state)
      createTray()

      ready = true
      await openHomeWindow(showRequested || !state.settings.general.silentStart)
    })
    .catch((error) => {
      dialog.showErrorBox('启动失败', String(error))
      app.quit()
    })
}
