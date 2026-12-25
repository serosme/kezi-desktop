import { execFile } from 'node:child_process'
import process from 'node:process'
import { appTitle } from './name.ts'

const script = `
$ErrorActionPreference = 'Stop'
$manager = [Windows.UI.Notifications.ToastNotificationManager, Windows.UI.Notifications, ContentType=WindowsRuntime]
$xml = $manager::GetTemplateContent('ToastText02')
$text = $xml.GetElementsByTagName('text')
[void]$text.Item(0).AppendChild($xml.CreateTextNode($env:TOAST_TITLE))
[void]$text.Item(1).AppendChild($xml.CreateTextNode($env:TOAST_BODY))
$toast = [Windows.UI.Notifications.ToastNotification]::new($xml)
$manager::CreateToastNotifier($env:TOAST_APP).Show($toast)
`

export function notify(title: string, body: string) {
  const env = {
    ...process.env,
    TOAST_APP: appTitle,
    TOAST_TITLE: title,
    TOAST_BODY: body,
  }
  execFile('powershell.exe', [
    '-NoProfile',
    '-NonInteractive',
    '-Command',
    script,
  ], { env, windowsHide: true }, (error) => {
    if (error)
      console.warn(error.message)
  })
}
