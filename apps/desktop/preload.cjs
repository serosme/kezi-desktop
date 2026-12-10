// @ts-check
const { contextBridge, ipcRenderer } = require('electron')

/** @type {import('../renderer/shared/ipc.ts').ElectronAPI} */
const api = {
  openWindow: payload => ipcRenderer.invoke('window:open', payload),
  hideWindow: () => ipcRenderer.invoke('window:hide'),
}

contextBridge.exposeInMainWorld('electronAPI', api)
