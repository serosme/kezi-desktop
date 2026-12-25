import type { ForgeConfig } from '@electron-forge/shared-types'
import path from 'node:path'
import MakerZIP from '@electron-forge/maker-zip'

// 正式版仅加载静态页面。
const rendererOutput = path.resolve(import.meta.dirname, '../renderer/.output/public')

export default {
  packagerConfig: {
    icon: path.resolve(import.meta.dirname, 'assets/icon.ico'),
    extraResource: [rendererOutput],
  },

  makers: [
    new MakerZIP({}, ['win32']),
  ],
} satisfies ForgeConfig
