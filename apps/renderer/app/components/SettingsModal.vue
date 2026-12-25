<script setup lang="ts">
import { defaults } from '#settings'

const { open, values, edit } = useSettings()

const fieldUi = { root: 'place-items-center px-4 py-3 sm:px-6', wrapper: 'min-w-0' }
</script>

<template>
  <UModal
    v-model:open="open"
    title="设置"
    :ui="{
      content: 'w-[70vw] max-w-none h-[70vh]',
      body: 'flex-1 min-h-0 p-0 sm:p-0',
    }"
  >
    <UButton
      icon="i-lucide-settings"
      color="neutral"
      variant="ghost"
      aria-label="设置"
      title="设置"
    />
    <template #body>
      <div class="h-full space-y-6 overflow-y-auto p-4 sm:p-6 scrollbar-none">
        <UCard :ui="{ body: 'p-0 sm:p-0' }">
          <template #header>
            <div class="flex items-center justify-between">
              <h2 class="font-semibold text-highlighted">
                通用
              </h2>
              <UButton
                icon="i-lucide-rotate-ccw"
                color="neutral"
                variant="ghost"
                size="xs"
                aria-label="重置通用设置"
                @click="edit({ general: defaults().general })"
              />
            </div>
          </template>
          <UFormField label="静默启动" orientation="horizontal" :ui="fieldUi">
            <USwitch
              :model-value="values.general.silentStart"
              @update:model-value="edit({ general: { silentStart: $event } })"
            />
          </UFormField>
        </UCard>

        <UCard :ui="{ body: 'divide-y divide-default p-0 sm:p-0' }">
          <template #header>
            <div class="flex items-center justify-between">
              <h2 class="font-semibold text-highlighted">
                示例
              </h2>
              <UButton
                icon="i-lucide-rotate-ccw"
                color="neutral"
                variant="ghost"
                size="xs"
                aria-label="重置示例设置"
                @click="edit({ example: defaults().example })"
              />
            </div>
          </template>
          <UFormField label="文本" orientation="horizontal" :ui="fieldUi">
            <UInput
              :model-value="values.example.text"
              class="w-64 shrink-0"
              @update:model-value="edit({ example: { text: $event } })"
            />
          </UFormField>
          <UFormField label="标签" orientation="horizontal" :ui="fieldUi">
            <UInputTags
              :model-value="values.example.tags"
              placeholder="输入内容后按回车添加"
              class="w-64 shrink-0"
              @update:model-value="edit({ example: { tags: $event } })"
            />
          </UFormField>
        </UCard>
      </div>
    </template>
  </UModal>
</template>
