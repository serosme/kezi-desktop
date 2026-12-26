import type { ForgeConfig } from '@electron-forge/shared-types'
import { readdir, unlink } from 'node:fs/promises'
import path from 'node:path'
import MakerZIP from '@electron-forge/maker-zip'

export default {
  hooks: {
    async packageAfterExtract(_config, buildPath) {
      const locales = path.join(buildPath, 'locales')
      for (const file of await readdir(locales)) {
        if (file.endsWith('.pak') && !['zh-CN.pak', 'en-US.pak'].includes(file))
          await unlink(path.join(locales, file))
      }
    },
  },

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
