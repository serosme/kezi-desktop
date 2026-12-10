<script setup lang="ts">
function hide() {
  void window.electronAPI.hideWindow()
}
</script>

<template>
  <div class="flex h-screen items-center justify-center">
    <UButton color="neutral" variant="subtle" label="隐藏窗口" @click="hide" />
  </div>
</template>
