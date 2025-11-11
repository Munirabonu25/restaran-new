<script setup>
import { CandidateService } from '@/services/main/candidate.service'
import { AttachmentService } from '@/services/main/attachment.service'
import { useRoute, useRouter } from 'vue-router';
import { computed, onMounted, ref } from 'vue';
import Certificate from './modules/certificate.vue';
import { $t } from '@/locales';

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

const is83 = computed(() => usageData.value?.serviceTypeCode === '83')
const is86 = computed(() => usageData.value?.serviceTypeCode === '86')

const downloadFile = async (url) => {
  // const link = document.createElement('a');
  // link.href = `${baseUrl}/${url}`;
  // link.download = `${baseUrl}/${url}`;
  // link.target = "_blank";
  // link.click();

  try {
    const response = await AttachmentService.download(url);

    var fileURL = window.URL.createObjectURL(new Blob([response.data], response.headers));

    var fileLink = document.createElement('a');

    fileLink.href = fileURL;
    fileLink.setAttribute('download', url);

    fileLink.click();
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
};

onMounted(() => {
  getUsageService()
})
</script>

<template>
  <div>
    <NCard v-if="is83" class="card-wrapper no-print">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton size="medium" type="info" :loading="loading" @click="printPage">
          {{ $t('print') }}
        </NButton>
      </div>
    </NCard>

    <template v-if="is83">
      <div class="print-area p-4">
        <div class="flex flex-row justify-center certificate">
          <Certificate :usageData="usageData" />
        </div>
      </div>
    </template>

    <template v-if="is86">
      <NCard class="card-wrapper mb-2">
        <div class="flex flex-col gap-2">
          <div v-for="(url, index) in usageData?.fileUrls" :key="index"
            class="flex items-center justify-between border rounded ps-2 bg-gray-50 dark:bg-gray-800">
            <div class="flex items-center flex-row space-x-2">
              <SvgIcon icon="el:paper-clip" />
              <span class="truncate">
                {{ $t('file') }} - {{ index + 1 }}
              </span>
            </div>
            <ButtonIcon icon="solar:download-bold-duotone" iconClass="!text-success" :tooltipContent="$t('download')"
              size="small" @click="downloadFile(url)" />
          </div>
        </div>
      </NCard>
    </template>

    <NCard class="card-wrapper no-print">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton v-if="is83" size="medium" type="info" :loading="loading" @click="printPage">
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
