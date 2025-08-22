<script setup>
import { loadEimzoKeys, getChallenge, checkEimzoVersion, signDataWithEIMZO } from '@/services/eimzo.service'
import { computed, h, inject, onMounted, reactive } from 'vue'
import { useI18n } from 'vue-i18n'
import SvgIcon from '../custom/svg-icon.vue'
import { formatDate } from '@/utils/helper'

const { t } = useI18n()

const props = defineProps({
  loading: Boolean,
  signText: String,
  selectedDoc: Object,
  withComment: Boolean,
  signersPinfl: Array,
  show: { type: Boolean },
  isOnlyChallenge: { type: Boolean, default: true },
})

const emits = defineEmits(['success', 'update:show'])

const state = reactive({
  comment: '',
  keysList: [],
  loading: false,
  modalTitle: '',
  signModal: false,
  selectedKey: null,
  challengeData: null,
  loadingButton: false,
  loadingChallenge: false,
})

const computedKeysList = computed(() => {
  if (props?.signersPinfl && props?.signersPinfl?.length) {
    return state.keysList?.filter(item => props.signersPinfl?.includes(item?.userKey || item?.PINFL))
  } else {
    return state.keysList
  }
})

const selectedKeyComputed = computed(() => computedKeysList.value?.find(item => item?.name === state.selectedKey))

const showError = (message, isRaw = false) => {
  if (message.isTrusted) {
    window.$message?.error($t('esp-not-installed'));
  } else {
    window.$message?.error(isRaw ? message : t(message));
  }
}

const sendToBackendSignedData = async (signedData) => {
  try {
    const payload = {
      signedContent: signedData,
      inn: selectedKeyComputed?.TIN,
      pnfl: selectedKeyComputed?.PINFL,
    }

    if (props.withComment) {
      emits('success', {
        ...payload,
        comment: state.comment,
      })
    } else {
      emits('success', payload)
    }
  } catch (error) {
    console.error(error)
  }
}

const keySelected = async () => {
  try {
    state.loadingChallenge = true

    const { data: response } = await getChallenge()

    state.challengeData = response?.result

    await openSignModal(selectedKeyComputed.value)
  } catch (error) {
    console.error(error)
  } finally {
    state.loadingChallenge = false
  }
}

const openSignModal = async (key) => {
  state.modalTitle = `${key.serialNumber} - ${key.CN}`

  if (!state.challengeData) return

  const data = props.isOnlyChallenge
    ? state.challengeData.challenge
    : JSON.stringify({ ...props.selectedDoc, challenge: state.challengeData.challenge })

  try {
    state.loadingButton = true

    const signedData = await signDataWithEIMZO(data, key)

    await sendToBackendSignedData(signedData)
  } catch (error) {
    console.error(error)

    showError(error)
  } finally {
    state.loadingButton = false
    state.signModal = false
  }
}

const appLoad = async () => {
  try {
    state.loading = true

    const isValid = await checkEimzoVersion()

    if (!isValid) {
      showError(
        'ВНИМАНИЕ !!! Установите новую версию приложения E-IMZO или Браузера E-IMZO.<br /><a href="https://e-imzo.uz/main/downloads/" role="button">Скачать ПО E-IMZO</a>',
        true
      )
      return
    }
    const keys = await loadEimzoKeys()
    state.keysList = keys
  } catch (err) {
    showError('Ошибка соединения с E-IMZO. Возможно у вас не установлен модуль E-IMZO или Браузер E-IMZO.')
  } finally {
    state.loading = false
  }
}

const renderImzoOptions = (item) => {
  const option = item?.option || item

  return h('div', { class: 'flex flex-col p-1' }, [
    // CN (F.I.Sh)
    h('h3', {
      class: 'flex items-center text-[16px] font-semibold text-gray-900 dark:text-white text-wrap'
    }, option?.CN),

    // Yuridik yoki jismoniy foydalanuvchi
    option?.TIN?.length > 0
      ? [
        // Yur - User
        h('div', {
          class: 'flex items-center text-[16px] mb-1 font-normal leading-none text-gray-500 dark:text-gray-300 font-normal'
        }, [
          h(SvgIcon, { icon: 'solar:user-bold-duotone', class: 'mr-1' }),
          `${t('user-yur')}`
        ]),
        // Organization (O)
        h('div', {
          class: 'flex items-center text-[16px] mb-1 font-normal leading-none text-gray-500 dark:text-gray-300 font-normal'
        }, [
          h(SvgIcon, { icon: 'solar:buildings-2-bold-duotone', class: 'mr-1' }),
          option?.O
        ]),
        // INN
        h('div', {
          class: 'flex items-center text-[16px] mb-1 font-normal leading-none text-gray-500 dark:text-gray-300 font-normal'
        }, [
          h(SvgIcon, { icon: 'solar:card-2-bold-duotone', class: 'mr-1' }),
          `${t('inn')}: ${option?.TIN}`
        ])
      ]
      : [
        // Fiz - User
        h('div', {
          class: 'flex items-center text-[16px] mb-1 font-normal leading-none text-gray-500 dark:text-gray-300 font-normal'
        }, [
          h(SvgIcon, { icon: 'solar:user-bold-duotone', class: 'mr-1' }),
          `${t('user-fiz')}`
        ]),
        // PINFL
        h('div', {
          class: 'flex items-center text-[16px] mb-1 font-normal leading-none text-gray-500 dark:text-gray-300 font-normal'
        }, [
          h(SvgIcon, { icon: 'solar:card-2-bold-duotone', class: 'mr-1' }),
          `${t('pinfl')} ${option?.PINFL}`
        ])
      ],

    h('div', {
      class: 'flex items-center text-[16px] mb-1 font-normal leading-none text-gray-500 dark:text-gray-300'
    }, [
      h(SvgIcon, { icon: 'solar:calendar-bold-duotone', class: 'mr-1' }),
      `${formatDate(option?.validFrom, 'DD-MM-YYYY')} - ${formatDate(option?.validTo, 'DD-MM-YYYY')}`
    ]),
  ])
}

onMounted(() => {
  appLoad()
})
</script>
<template>
  <div :class="{ 'select-class': state.selectedKey }">
    <NSelect size="large" v-model:value="state.selectedKey" :options="computedKeysList" value-field="name" label-field="name"
      :placeholder="$t('select-esp')" :render-label="renderImzoOptions" :render-tag="renderImzoOptions" clearable
      :disabled="state.loadingChallenge || state.loadingChallenge" />

    <NButton size="large" type="primary" class="w-full mt-2" @click="keySelected()"
      :loading="state.loadingChallenge || state.loadingChallenge" :disabled="!state.selectedKey">
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
        stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"
        class="lucide lucide-signature-icon lucide-signature w-4 h-4 mr-2">
        <path
          d="m21 17-2.156-1.868A.5.5 0 0 0 18 15.5v.5a1 1 0 0 1-1 1h-2a1 1 0 0 1-1-1c0-2.545-3.991-3.97-8.5-4a1 1 0 0 0 0 5c4.153 0 4.745-11.295 5.708-13.5a2.5 2.5 0 1 1 3.31 3.284" />
        <path d="M3 21h18" />
      </svg>
      {{ signText || $t('sign') }}
    </NButton>
  </div>
</template>
<style lang="scss">
.select-class {
  .n-base-selection-label {
    height: auto;
  }
}
</style>
