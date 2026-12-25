import type { ForgeConfig } from '@electron-forge/shared-types'
import path from 'node:path'
import MakerZIP from '@electron-forge/maker-zip'

export default {
  packagerConfig: {
    icon: path.resolve(import.meta.dirname, 'assets/icon.ico'),
    // 正式版仅加载静态页面。
    extraResource: [
      path.resolve(import.meta.dirname, '../renderer/.output/public'),
    ],
  },

  makers: [
    new MakerZIP({}, ['win32']),
  ],
} satisfies ForgeConfig
