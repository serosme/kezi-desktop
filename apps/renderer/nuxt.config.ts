import desktop from '../desktop/package.json'

export default defineNuxtConfig({
  compatibilityDate: '2026-10-05',

  /** 产品名只在 desktop/package.json 定义，也决定设置文件目录 */
  runtimeConfig: {
    appName: desktop.productName,
  },

  appConfig: {
    displayName: desktop.productName.charAt(0).toUpperCase() + desktop.productName.slice(1),
  },

  ssr: false,

  nitro: {
    preset: 'node-listener',
    serveStatic: true,
  },

  ui: {
    fonts: false,
  },

  css: ['~/assets/css/main.css'],

  modules: ['@nuxt/ui'],

  devtools: {
    enabled: false,
  },
})
