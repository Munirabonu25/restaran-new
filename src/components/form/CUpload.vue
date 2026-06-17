<script setup>
import { computed, ref } from 'vue'
import { useI18n } from 'vue-i18n'
import { AttachmentService } from '@/services/main/attachment.service.js'
import { assetURL } from '@/enum'

const props = defineProps({
  value: {
    type: Object,
    default: null
  },
  label: {
    type: String,
    default: ''
  },
  schema: {
    type: Object,
    default: null
  },
  disabled: {
    type: Boolean,
    default: false
  },
  accept: {
    type: String,
    default: 'image/*,.pdf,.doc,.docx,.xls,.xlsx'
  },
  maxSize: {
    type: Number,
    default: 10485760 // 10 MB
  },
  errorText: {
    type: Boolean,
    default: true
  },
  size: {
    type: String,
    default: ''
  }
})

const emits = defineEmits(['update:value'])

const { t } = useI18n()

const uploading = ref(false)
const showPreview = ref(false)

const hasFile = computed(() => Boolean(props.value?.id))

const fileName = computed(() => props.value?.modifiedName || props.value?.name || '')

const isImage = computed(() => {
  const type = props.value?.contentType || ''
  if (type.startsWith('image/')) return true
  return /\.(png|jpe?g|gif|bmp|webp|svg)$/i.test(fileName.value)
})

const previewUrl = computed(() => {
  const url = props.value?.url
  if (!url) return ''
  return url.startsWith('http') ? url : `${assetURL}${url}`
})

const handleUpload = async ({ file }) => {
  const f = file?.file
  if (!f) return false

  if (f.size > props.maxSize) {
    window.$message?.error(t('error.file-too-large'))
    return false
  }

  try {
    uploading.value = true

    const formData = new FormData()
    formData.append('file', f)

    const { data: response } = await AttachmentService.create(formData)

    emits('update:value', response?.data)
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error)
    window.$message?.error(error.response?.data?.error || error.response?.data?.message || t('errorMessage'))
  } finally {
    uploading.value = false
  }

  return false // block naive-ui default upload
}

const handleDelete = () => {
  emits('update:value', null)
}

const handleDownload = async () => {
  try {
    const { data } = await AttachmentService.download(props.value.id)
    const blobUrl = URL.createObjectURL(data)
    const link = document.createElement('a')
    link.href = blobUrl
    link.download = fileName.value || 'attachment'
    document.body.appendChild(link)
    link.click()
    document.body.removeChild(link)
    URL.revokeObjectURL(blobUrl)
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error)
    window.$message?.error(error.response?.data?.error || error.response?.data?.message || t('errorMessage'))
  }
}
</script>

<template>
  <div class="c-upload">
    <div v-if="props.label" class="mb-1 text">
      {{ props.label }}
      <span v-if="props.schema?.required" class="text-error">*</span>
    </div>

    <!-- selected file -->
    <div v-if="hasFile"
      class="flex items-center gap-2 rounded-md border border-gray-200 px-3 py-2 dark:border-gray-700"
      :class="{ 'border-error': schema?.$error }">
      <NIcon size="22" :depth="3">
        <SvgIcon :icon="isImage ? 'solar:gallery-bold-duotone' : 'solar:file-text-bold-duotone'" />
      </NIcon>
      <span class="flex-1 truncate text-sm" :title="fileName">{{ fileName }}</span>

      <NButton v-if="isImage && previewUrl" quaternary circle size="small" :title="$t('view')"
        @click="showPreview = true">
        <template #icon>
          <SvgIcon icon="solar:eye-bold" />
        </template>
      </NButton>
<!--      <NButton quaternary circle size="small" type="success" :title="$t('download')" @click="handleDownload">-->
<!--        <template #icon>-->
<!--          <SvgIcon icon="solar:download-bold" />-->
<!--        </template>-->
<!--      </NButton>-->
      <NButton v-if="!disabled" quaternary circle size="small" type="error" :title="$t('delete')" @click="handleDelete">
        <template #icon>
          <SvgIcon icon="solar:trash-bin-trash-bold" />
        </template>
      </NButton>
    </div>

    <!-- uploader -->
    <NSpin v-else :show="uploading">
      <NUpload :disabled="props.disabled || uploading" :accept="props.accept" :max="1" :default-upload="false"
        :show-file-list="false" :on-before-upload="handleUpload" directory-dnd>
        <NUploadDragger :class="{ 'border-error': schema?.$error }">
          <div class="flex flex-col items-center justify-center py-2">
            <NIcon size="40" :depth="3">
              <SvgIcon icon="solar:cloud-upload-bold-duotone" />
            </NIcon>
            <NText class="mt-1 text-sm">{{ $t('upload') }}</NText>
          </div>
        </NUploadDragger>
      </NUpload>
    </NSpin>

    <p v-if="schema?.$error && errorText" class="mt-[2px] text-sm text-error"
      :class="[size === 'small' ? 'text-xs' : '']">
      {{ $t('error.empty') }}
    </p>

    <NModal v-model:show="showPreview">
      <div class="flex items-center justify-center outline-none">
        <img :src="previewUrl"
          class="max-h-[90vh] max-w-[90vw] rounded-md bg-white object-contain shadow-lg dark:bg-gray-800" />
      </div>
    </NModal>
  </div>
</template>

<style lang="scss" scoped>
.c-upload {
  :deep(.n-upload-dragger.border-error) {
    border-color: rgb(var(--error-color));
  }
}
</style>
