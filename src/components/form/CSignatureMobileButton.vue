<script setup>
import { ref, onMounted, onUnmounted, computed, watch } from 'vue'
import { EImzoService } from '@/services/eimzo-mobile.service'

const qrTextHtml = ref('')
const isOpen = ref(false)
const qrImg = ref(null)

let eim = null

const isMobileDevice = () =>
  /Android|iPhone|iPad|iPod/i.test(navigator.userAgent)

const splitHashToHtml = (hash) => {
  const chunks = hash.match(/.{1,16}/g) || []
  return chunks
    .map(chunk => {
      return `<div class="text-monospace">${[...chunk]
        .map(c => {
          const color = /^\d$/.test(c) ? '#333' : '#00C68E'
          return `<span style="color:${color}">${c}</span>`
        })
        .join('')}</div>`
    })
    .join('')
}

const callDeeplink = (url) => {
  window.open(url, '_blank')
}

const checkStatus = async (documentId, callback) => {
  try {
    const { data: response } = await EImzoService.mobileStatus({ documentId })

    if (response.status === 1) {
      callback(true, response.message)
    } else if (response.status === 2) {
      if (secondsLeft.value <= 0) {
        callback(false, t('qr-code-time-end'))
      } else {
        setTimeout(() => checkStatus(documentId, callback), 1000)
      }
    } else {
      callback(false, response.message)
    }
  } catch (error) {
    callback(false, t('error-check-status'))
  }
}

const makeAuth = async () => {
  try {
    const { data: response } = await EImzoService.mobileAuth()

    if (response.status === 1) {
      const { challange, documentId, siteId } = response

      if (!eim) eim = new EIMZOMobile(siteId)

      const [hashed, qr] = eim.makeQRCode(documentId, challange)

      if (isMobileDevice()) {
        callDeeplink('eimzo://sign?qc=' + qr)
      } else {
        qrTextHtml.value = splitHashToHtml(hashed)
        qrImg.value = qr
        isOpen.value = true
        startCountdown()
      }

      setTimeout(() => {
        checkStatus(documentId, (success, msg) => {
          if (!isMobileDevice()) isOpen.value = false

          if (success) {
            console.log(success);
          } else {
            window.$message?.error(msg);
          }
        })
      }, 1000)
    }
  } catch (error) {
    console.log(error);
  }
}

const secondsLeft = ref(duration)
const intervalId = ref(null)
const duration = 90

const percentage = computed(() => (secondsLeft.value / duration) * 100)
const progressLabel = computed(() => `${secondsLeft.value} s`)

const startCountdown = () => {
  resetCountdown()
  intervalId.value = setInterval(() => {
    if (secondsLeft.value > 0) {
      secondsLeft.value--
    } else {
      stopCountdown()
    }
  }, 1000)
}

const stopCountdown = () => {
  if (intervalId.value !== null) {
    clearInterval(intervalId.value)
    intervalId.value = null
  }
}

const resetCountdown = () => {
  stopCountdown()
  secondsLeft.value = duration
}

const qrSize = ref(280)

const updateQrSize = () => {
  const w = window.innerWidth
  if (w < 480) qrSize.value = 200
  else if (w < 768) qrSize.value = 240
  else qrSize.value = 280
}

watch(isOpen, (val) => {
  if (!val) {
    stopCountdown()
  }
})

onMounted(() => {
  updateQrSize()
  window.addEventListener('resize', updateQrSize)
})

onUnmounted(() => {
  window.removeEventListener('resize', updateQrSize)
})
</script>

<template>
  <div>
    <NButton type="success" size="large" class="w-full mt-2" @click="makeAuth()">
      {{ $t('sign') }}
    </NButton>

    <NModal class="w-md" v-model:show="isOpen" preset="dialog" :title="$t('scan-qrcode')">
      <div class="flex flex-col gap-2 mt-6">
        <div class="flex flex-row justify-center">
          <NQrCode :value="qrImg" :size="qrSize" style="padding: 0;" />
        </div>
        <div class="flex flex-row justify-center mt-4">
          <div class="qr-code-text" v-html="qrTextHtml"></div>
        </div>
        <div>
          <n-progress type="line" :percentage="percentage" :indicator-placement="'inside'" :height="20" color="primary">
            {{ progressLabel }}
          </n-progress>
        </div>
      </div>
    </NModal>
  </div>
</template>

<style scoped></style>
