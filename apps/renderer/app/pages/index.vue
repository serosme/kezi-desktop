<script setup lang="ts">
function openTestPage() {
  void window.electronAPI.openWindow({ name: '测试页', path: '/test' })
}

function sendNotification() {
  window.electronAPI.notify({ title: '测试通知', body: '这是一条桌面通知。' })
}
</script>

<template>
  <div class="relative h-screen">
    <AppTitleBar class="absolute inset-x-0 top-0 z-10" />
    <main class="flex h-full flex-col items-center justify-center gap-3 px-5">
      <UButton class="w-40 justify-start gap-2 pl-9" size="lg" icon="i-lucide-app-window" @click="openTestPage">
        打开页面
      </UButton>
      <UButton class="w-40 justify-start gap-2 pl-9" size="lg" color="neutral" variant="outline" icon="i-lucide-bell" @click="sendNotification">
        发送通知
      </UButton>
    </main>
  </div>
</template>
