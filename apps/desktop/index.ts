import { app, dialog } from 'electron'
import { registerIpcHandlers } from './ipc/index.ts'
import { startServer } from './server/index.ts'
import { createTray } from './tray/index.ts'
import { openHomeWindow } from './windows/index.ts'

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
      const { general } = await startServer()
      registerIpcHandlers()
      createTray()

      ready = true
      await openHomeWindow(showRequested || !general.silentStart)
    })
    .catch((error) => {
      dialog.showErrorBox('Startup failed', String(error))
      app.quit()
    })
}
