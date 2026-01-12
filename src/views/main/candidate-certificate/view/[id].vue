<script setup>
import { CandidateService } from '@/services/main/candidate.service'
import { AttachmentService } from '@/services/main/attachment.service'
import { useRoute, useRouter } from 'vue-router';
import QRCodeStyling from "qr-code-styling";
import { computed, onMounted, ref } from 'vue';
import { $t } from '@/locales';
import pdfDocument from './modules/pdf';
import { blobToBase64 } from '@/utils/helper';

const router = useRouter()
const route = useRoute()

let baseUrl = import.meta.env.VITE_SERVICE_BASE_URL;
let qrUrl = import.meta.env.VITE_SERVICE_QR_URL;

const usageData = ref(null)
const loading = ref(false)
const base64 = ref(null)

const cancel = () => {
  router.back()
}

const printPage = () => {
  window.print()
}

const getQrCodeBase64 = async (usageData) => {
  const qrCode = new QRCodeStyling({
    width: 150,
    height: 150,
    data: `${qrUrl}/check/${usageData?.uuid}`,
    image: "/logo-full.png",
    dotsOptions: {
      color: "#333333",
      type: "rounded"
    },
    backgroundOptions: {
      color: "#ffffff"
    },
    cornersSquareOptions: {
      color: "#000000",
      type: "extra-rounded"
    },
    cornersDotOptions: {
      color: "#2563eb"
    }
  });

  const blob = await qrCode.getRawData("png");

  return await blobToBase64(blob);
}

const getPdf = async () => {
  try {
    const payload = {
      body: pdfDocument.getHtml({
        usageData: usageData.value,
        qrBase64: await getQrCodeBase64(usageData.value),
      }),
    }

    const { data: response } = await AttachmentService.convertPdf(payload);

    base64.value = response?.data;

    // downloadPdfFromBase64(
    //   response,
    //   `tibbiy-malumotnoma-${usageData.value?.orderNumber}.pdf`
    // );

  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
}

const getUsageService = async () => {
  try {
    loading.value = true;

    const { data: response } = await CandidateService.getUsageService(route?.params?.id);

    usageData.value = response.data;

    getPdf();
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  } finally {
    loading.value = false;
  }
}

const is83 = computed(() => usageData.value?.serviceTypeCode === '83')
const is86 = computed(() => usageData.value?.serviceTypeCode === '86')

const fields = computed(() => is86.value ? [
  { field: 'medicalCertificate' },
  { field: 'narcologyCertificate' },
  { field: 'psychiatricCertificate' },
  { field: 'additionalFile' },
] : [
  { field: 'medicalCertificate' },
  { field: 'additionalFile' },
])

const downloadFile = async (file) => {
  // const link = document.createElement('a');
  // link.href = `${baseUrl}/${url}`;
  // link.download = `${baseUrl}/${url}`;
  // link.target = "_blank";
  // link.click();

  try {
    const response = await AttachmentService.download(file?.id);

    var fileURL = window.URL.createObjectURL(new Blob([response.data], response.headers));

    var fileLink = document.createElement('a');

    fileLink.href = fileURL;
    fileLink.setAttribute('download', file?.name);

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
      </div>
    </NCard>

    <NCard class="card-wrapper my-2 no-print">
      <div v-for="item in fields" :key="item.field">
        <h3 class="font-semibold">
          {{ $t(item.field) }}
        </h3>

        <div v-if="usageData?.[item.field]"
          class="flex items-center justify-between border rounded ps-2 bg-gray-50 dark:bg-gray-800">
          <div class="flex items-center gap-2 min-w-0">
            <SvgIcon icon="el:paper-clip" />

            <span class="truncate">
              {{ usageData[item.field]?.name || $t('fileNotFound') }}
            </span>
          </div>

          <ButtonIcon icon="solar:download-bold-duotone" iconClass="!text-success" :tooltipContent="$t('download')"
            size="small" :disabled="!usageData[item.field]?.id" @click="downloadFile(usageData[item.field])" />
        </div>

        <div v-else class="text-sm text-gray-400 italic">
          {{ $t('noFile') }}
        </div>
      </div>
    </NCard>

    <NCard v-if="is83">
      <Loader :loading="loading" />

      <div v-if="base64">
        <embed class="w-full h-[800px]" :src="`data:application/pdf;base64,` + base64" />
      </div>
    </NCard>

    <!-- <template v-if="is83">
      <div class="print-area p-4">
        <div class="flex flex-row justify-center certificate">
          <Certificate :usageData="usageData" />
        </div>
      </div>
    </template> -->

    <template v-if="is86">
      <NCard class="card-wrapper">
        <h3 class="font-semibold">
          {{ $t('candidateCertificate') }}
        </h3>
        <div class="flex flex-col gap-2">
          <div v-for="(url, index) in usageData?.attachments" :key="index"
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

    <NCard class="card-wrapper no-print mt-2">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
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
