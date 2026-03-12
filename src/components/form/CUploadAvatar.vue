<script setup lang="ts">
import { ref, watch, computed } from 'vue'
import { NUpload, NUploadDragger, NImage, NIcon, NButton, NModal, useMessage } from 'naive-ui'
import { useI18n } from 'vue-i18n'
import SvgIcon from '../custom/svg-icon.vue'
import { assetURL } from '@/enum';

const props = withDefaults(
  defineProps<{
    modelValue?: string | File | null
    label?: string
    schema?: any
    message?: string
    disabled?: boolean
    maxSize?: number
    accept?: string
    helperText?: string
    size?: string
    errorText?: boolean
  }>(),
  {
    modelValue: null,
    disabled: false,
    maxSize: 3145728,
    accept: 'image/*',
    helperText: '',
    errorText: true
  }
)

const emits = defineEmits<{
  (e: 'update:modelValue', value: string | null): void
}>()

const { t } = useI18n()
const message = useMessage()
const preview = ref<string>('')
const showPreview = ref(false)

const handleDelete = () => {
  emits('update:modelValue', null)
  preview.value = ''
}

const handleDownload = () => {
  if (!preview.value) return
  const link = document.createElement('a')
  link.href = preview.value
  link.download = props.modelValue instanceof File ? props.modelValue.name : 'downloaded_image'
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
}

watch(
  () => props.modelValue,
  async (val) => {
    if (typeof val === 'string' && val.startsWith('data:image/')) {
      preview.value = val
    } else if (typeof val === 'string') {
      preview.value = val.startsWith('http')
        ? val
        : `${assetURL}${val}`
    } else if (val instanceof File) {
      preview.value = URL.createObjectURL(val)
    } else {
      preview.value = ''
    }
  },
  { immediate: true }
)

const hasFile = computed(() => !!preview.value)

async function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.readAsDataURL(file)
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = (error) => reject(error)
  })
}

const handleUpload = async ({ file }: any) => {
  const f = file.file
  if (f?.size > props.maxSize) {
    message.error(t('error.file-too-large'))
    return false
  }
  const base64 = await fileToBase64(f)
  emits('update:modelValue', base64)
  return false // bloklash
}
</script>

<template>
  <div class="upload-avatar">
    <div v-if="props.label" class="mb-1 text-sm font-medium text-gray-700">
      {{ props.label }}
      <span v-if="props.schema?.required" class="text-error">*</span>
    </div>

    <NUpload :disabled="props.disabled" :accept="props.accept" :max="1" :default-upload="false" :show-file-list="false"
      :on-before-upload="handleUpload" class="upload-box group" :style="{ width: '210px', height: '256px' }"
      :class="{ 'error': schema?.$error }">
      <NUploadDragger>
        <div class="relative w-full h-full flex items-center justify-center overflow-hidden rounded-md">
          <template v-if="hasFile">
            <NImage :src="preview" alt="avatar" object-fit="cover" width="100%" height="100%" class="rounded-md"
              preview-disabled />
            <div
              class="upload-box-photo absolute inset-0 flex flex-col items-center justify-center bg-black/50 text-white opacity-0 group-hover:opacity-100 transition-opacity">

              <div class="pointer-events-none flex flex-col items-center justify-center mb-3">
                <NIcon size="32">
                  <SvgIcon icon="solar:camera-add-bold" />
                </NIcon>
                <span class="text-xs mt-1">{{ t('update-photo') }}</span>
              </div>

              <div class="flex items-center gap-2">
                <NButton circle size="small" type="info" @click.stop="showPreview = true" :title="$t('view')">
                  <template #icon>
                    <SvgIcon icon="solar:eye-bold" class="!text-white"/>
                  </template>
                </NButton>
                <NButton circle size="small" type="success" @click.stop="handleDownload" :title="$t('download')">
                  <template #icon>
                    <SvgIcon icon="solar:download-bold"class="!text-white" />
                  </template>
                </NButton>
                <NButton circle size="small" type="error" @click.stop="handleDelete" :title="$t('delete')">
                  <template #icon>
                    <SvgIcon icon="solar:trash-bin-trash-bold"class="!text-white" />
                  </template>
                </NButton>
              </div>

            </div>
          </template>

          <template v-else>
            <div
              class="upload-box-photo absolute inset-0 flex flex-col items-center justify-center text-gray-500 bg-gray-100 dark:bg-[rgba(145_158_171_/_0.08)] group-hover:opacity-[0.72] transition-colors">
              <NIcon size="32">
                <SvgIcon icon="solar:camera-add-bold" />
              </NIcon>
              <span class="text-xs mt-1">{{ t('upload-photo') }}</span>
            </div>
          </template>
        </div>
      </NUploadDragger>
    </NUpload>

    <!-- helper text -->
    <p v-if="props.helperText" class="text-gray-400 text-xs mt-2 text-center">
      {{ props.helperText }}
    </p>

    <!-- error -->
    <p v-if="schema?.$error && errorText" class="mt-[2px] text-sm text-error"
      :class="[size === 'small' ? 'text-xs' : '']">
      {{ $t('error.empty') }}
    </p>

    <NModal v-model:show="showPreview">
      <div class="flex items-center justify-center outline-none">
        <img :src="preview"
          class="max-w-[90vw] max-h-[90vh] object-contain rounded-md shadow-lg bg-white dark:bg-gray-800" />
      </div>
    </NModal>
  </div>
</template>

<style lang="scss">
.upload-avatar {
  display: flex;
  flex-direction: column;
  align-items: center;

  .upload-box {
    &.error {
      .upload-box-photo {
        @apply bg-error/10
      }

      .n-upload-dragger {
        border-color: rgb(var(--error-color));
      }
    }

    .n-upload-trigger {
      height: 100% !important;

      .n-upload-dragger {
        padding: 10px;
        height: 100%;
        background: transparent;
      }
    }

  }
}
</style>
