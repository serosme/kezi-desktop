<script setup lang="ts">
const { displayName } = useAppConfig()
const api = window.electronAPI
</script>

<template>
  <div class="grid min-h-screen grid-rows-[auto_1fr_3.5rem]">
    <header class="flex items-center gap-2 px-5 py-3 [app-region:drag]">
      <span class="mr-auto font-semibold tracking-wide">{{ displayName }}</span>
      <button aria-label="隐藏到托盘" class="size-8 rounded-md hover:bg-elevated [app-region:no-drag]" @click="api.hideWindow()">
        <svg viewBox="0 0 16 16" class="mx-auto size-4" stroke="currentColor"><path d="M3 3L13 13M13 3L3 13" /></svg>
      </button>
    </header>
    <p class="flex items-center justify-center gap-1.5 text-sm text-muted">
      连按两次 <UKbd value="shift" /> 打开命令面板
    </p>
  </div>
</template>
