<script setup lang="ts">
function openTestPage() {
  void window.electronAPI.openWindow({ name: 'Test Page', path: '/test' })
}

function sendNotification() {
  window.electronAPI.notify({ title: 'Test Notification', body: 'This is a desktop notification.' })
}
</script>

<template>
  <div class="relative h-screen">
    <AppTitleBar class="absolute inset-x-0 top-0 z-10" />
    <main class="flex h-full flex-col items-center justify-center gap-3 px-5">
      <UButton class="w-52 justify-start gap-2 pl-7" size="lg" icon="i-lucide-app-window" @click="openTestPage">
        Open Test Page
      </UButton>
      <UButton class="w-52 justify-start gap-2 pl-7" size="lg" color="neutral" variant="outline" icon="i-lucide-bell" @click="sendNotification">
        Send Notification
      </UButton>
    </main>
  </div>
</template>
