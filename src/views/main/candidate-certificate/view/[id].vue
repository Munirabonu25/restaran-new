<script setup>
import { CandidateService } from '@/services/main/candidate.service'
import { useRoute, useRouter } from 'vue-router';
import { onMounted, ref } from 'vue';
import Certificate from './modules/certificate.vue';

const router = useRouter()
const route = useRoute()

let baseUrl = import.meta.env.VITE_SERVICE_BASE_URL;

const usageData = ref(null)

const cancel = () => {
  router.back()
}

const printPage = () => {
  window.print()
}

const getUsageService = async () => {
  try {
    const { data: response } = await CandidateService.getUsageService(route?.params?.id);

    usageData.value = response.data;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
}

onMounted(() => {
  getUsageService()
})
</script>

<template>
  <div>
    <NCard class="card-wrapper no-print">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('cancel') }}
        </NButton>
        <NButton size="medium" type="info" :loading="loading" @click="printPage">
          {{ $t('print') }}
        </NButton>
      </div>
    </NCard>

    <div v-if="!usageData?.certificateUrl" class="h-[80vh]">
      <iframe :src="`${baseUrl}/${usageData?.certificateUrl}`" type="" class="w-full h-full" />
    </div>

    <div v-else class="print-area p-4">
      <div class="flex flex-row justify-center certificate">
        <Certificate :usageData="usageData" />
      </div>
    </div>

    <NCard class="card-wrapper no-print">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('cancel') }}
        </NButton>
        <NButton size="medium" type="info" :loading="loading" @click="printPage">
          {{ $t('print') }}
        </NButton>
      </div>
    </NCard>
  </div>
</template>

<style lang="scss">
@media print {
  .certificate {
    .shadow-md {
      box-shadow: none;
    }
  }
}
</style>
