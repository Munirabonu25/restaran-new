<script setup>
import { computed, ref } from 'vue'
import { assetURL } from '@/enum'
import { $t } from '@/locales'

const props = defineProps({
  attachment: {
    type: Object,
    default: null
  },
  size: {
    type: Number,
    default: 40
  }
})

const showModal = ref(false)

const href = computed(() => {
  const url = props.attachment?.url
  if (!url) return ''
  return url.startsWith('http') ? url : `${assetURL}${url}`
})

const fileName = computed(() => props.attachment?.name || props.attachment?.modifiedName || '')

const isImage = computed(() => {
  const type = props.attachment?.contentType || ''
  if (type.startsWith('image/')) return true
  return /\.(png|jpe?g|gif|bmp|webp|svg)$/i.test(fileName.value)
})

const isPdf = computed(() => {
  const type = props.attachment?.contentType || ''
  if (type === 'application/pdf') return true
  return /\.pdf$/i.test(fileName.value)
})

const fileIcon = computed(() => {
  if (isPdf.value) return 'solar:file-text-bold-duotone'
  return 'solar:file-bold-duotone'
})

const tileStyle = computed(() => ({
  width: `${props.size}px`,
  height: `${props.size}px`
}))

const open = () => {
  if (href.value) showModal.value = true
}
</script>

<template>
  <div v-if="href" class="inline-flex">
    <!-- tiny tile in the cell -->
    <button
      type="button"
      class="group relative flex items-center justify-center overflow-hidden rounded border border-gray-200 transition-colors hover:border-primary dark:border-gray-700"
      :style="tileStyle"
      :title="fileName"
      @click="open"
    >
      <img v-if="isImage" :src="href" :alt="fileName" class="h-full w-full object-cover" />
      <NIcon v-else :size="size * 0.55" :depth="2">
        <SvgIcon :icon="fileIcon" />
      </NIcon>

      <span
        class="absolute inset-0 flex items-center justify-center bg-black/0 transition-colors group-hover:bg-black/40"
      >
        <SvgIcon icon="solar:eye-bold" class="text-white opacity-0 transition-opacity group-hover:opacity-100" />
      </span>
    </button>

    <!-- preview modal -->
    <NModal v-model:show="showModal" preset="card" class="w-4xl" :title="fileName">
      <NImage v-if="isImage" :src="href" object-fit="contain" class="max-h-[75vh] w-full" :alt="fileName" />
      <iframe v-else :src="href" class="h-[75vh] w-full rounded border-none" :title="fileName" />

      <template #footer>
        <div class="flex justify-end">
          <a :href="href" target="_blank" rel="noopener noreferrer">
            <NButton type="primary" size="small">
              <template #icon>
                <SvgIcon icon="solar:square-top-down-bold" />
              </template>
              {{ $t('open') }}
            </NButton>
          </a>
        </div>
      </template>
    </NModal>
  </div>
  <span v-else>-</span>
</template>
