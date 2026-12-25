import type { Settings, SettingsPatch } from '../../desktop/schema.ts'

export interface State {
  settings: Settings
}

export interface OpenWindowPayload {
  name: string
  path: string
}

export interface NotifyPayload {
  title: string
  body: string
}

export interface ElectronAPI {
  notify: (payload: NotifyPayload) => void
  openWindow: (payload: OpenWindowPayload) => Promise<void>
  hideWindow: () => Promise<void>
  getState: () => Promise<State>
  onState: (listener: (changes: Partial<State>) => void) => () => void
  saveSettings: (changes?: SettingsPatch) => Promise<void>
}
