<script setup>
import { CandidateService } from '@/services/main/candidate.service'
import { useRoute, useRouter } from 'vue-router';
import { onMounted, ref } from 'vue';
import { computed } from 'vue';
import { AttachmentService } from '@/services/main/attachment.service'
import { getSelectLabel } from '@/utils/helper';
import { TokenService } from '@/services/token.service';
import { assetURL } from '@/enum';

const router = useRouter()
const route = useRoute()

let baseUrl = import.meta.env.VITE_SERVICE_BASE_URL;

const departmentId = ref(TokenService.getDepartmentId())
const usageData = ref(null)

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

const cancel = () => {
  router.push(`/main/candidate`)
}

const printPage = () => {
  window.print()
}

const getUsageService = async () => {
  try {
    const { data: response } = await CandidateService.getUsageService(route?.params?.id);

    usageData.value = {
      ...response.data,
      laboratoryTests: response.data?.laboratoryTests?.map(item => ({
        ...item,
        laboratoryTestConclusion: departmentId.value ? item.laboratoryTestConclusions?.find(foo => foo.departmentIds.includes(departmentId.value)) : item.laboratoryTestConclusions?.[0]
      }))
    };
    console.log(usageData.value);
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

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

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
};

onMounted(() => {
  getUsageService()
})
</script>

<template>
  <div>
    <NCard class="card-wrapper no-print">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton v-if="!usageData?.certificateUrl" size="medium" type="info" :loading="loading" @click="printPage">
          {{ $t('print') }}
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

    <div v-if="usageData?.certificateUrl" class="h-[80vh]">
      <iframe :src="`${baseUrl}/${usageData?.certificateUrl}`" type="" class="w-full h-full" />
    </div>

    <div v-else class="print-area p-4">
      <div class="flex flex-row justify-center certificate">
        <div class="shadow-md certificate-body"
          style="width: 200mm; min-height: 287mm; background-color: #fff; padding: 12mm; color:#000; display:flex; flex-direction:column; font-family:Arial, sans-serif;">
          <div class="flex flex-row justify-between items-start gap-4">
            <div class="w-[320px]">
              O'zbekiston Respublikasi Sog'liqni Saqlash vazirligining 2022-yil 17-yanvardagi 16-sonli buyruq bilan
              tasdiqlangan 025 – x/sh sonli tibbiy hujjat shakli
            </div>

            <img alt="Tibbiy ko'rik" class="w-[200px]" src="/logo-full.png" />
          </div>

          <div class="text-center font-medium text-[22px] mt-2 font-semibold">
            {{ usageData?.serviceTypeName }} № {{ usageData?.orderNumber }}
          </div>

          <div class="font-semibold text-[18px] mt-4">
            {{ `${usageData?.candidate?.lastName || ''} ${usageData?.candidate?.firstName || ''}
            ${usageData?.candidate?.parentName || ''}` }}
          </div>

          <div class="grid grid-cols-12 gap-x-4 gap-y-3 mt-6">
            <div class="col-span-3 flex flex-col">
              <span>JSHSHIR</span>
              <span class="font-medium">{{ usageData?.candidate?.pinfl }}</span>
            </div>
            <div class="col-span-3 flex flex-col">
              <span>Passport (ID karta)  seriyasi va raqami</span>
              <span class="font-medium">{{ usageData?.candidate?.passportNumber }}</span>
            </div>
            <div class="col-span-3 flex flex-col">
              <span>Tug'ilgan sana</span>
              <span class="font-medium">{{ usageData?.candidate?.birthDate }}</span>
            </div>
            <div class="col-span-3 flex flex-col">
              <span>Yashash manzili</span>
              <span class="font-medium">{{ usageData?.candidate?.address }}</span>
            </div>
            <div class="col-span-3 flex flex-col">
              <span>Telefon raqami</span>
              <span class="font-medium">{{ usageData?.candidate?.phoneNumber }}</span>
            </div>
            <div class="col-span-3 flex flex-col">
              <span>Ish/o'qish joyi</span>
              <span class="font-medium">
                {{ usageData?.candidate?.contractor?.name || usageData?.candidate?.workplace }}
              </span>
            </div>
            <div v-if="is86" class="col-span-3 flex flex-col">
              <span>Toifa</span>
              <span class="font-medium">{{ usageData?.licenseCategories }}</span>
            </div>
            <div v-if="is86" class="col-span-3 flex flex-col">
              <span>Alohida belgilari</span>
              <span class="font-medium">
                {{usageData?.distinctiveTraits?.map(item => getSelectLabel(item, 'name', true))?.join(', ')}}
              </span>
            </div>
          </div>

          <div class="intro-y my-4">
            <div class="intro-y my-4">
              <table class="custom-table">
                <thead>
                  <tr>
                    <th>Mutaxassis</th>
                    <th>Sana</th>
                    <th>Tibbiy ko'rik xulosasi</th>
                  </tr>
                </thead>
                <tbody>
                  <tr v-for="(item, index) in usageData?.laboratoryTests" :key="index">
                    <td>{{ item?.labTestName }}</td>
                    <td>
                      <template v-if="item?.laboratoryTestConclusion && !item?.labTestName?.toLowerCase().includes('xulosa')">
                        {{ usageData?.paymentDate?.slice(0, 10) }}
                      </template>
                    </td>
                    <td>
                      <div class="flex flex-row justify-between" v-if="item?.laboratoryTestConclusion">
                        {{ item?.laboratoryTestConclusion?.comment }}
                        <img v-if="item?.laboratoryTestConclusion?.attachment"
                          :src="`${assetURL}${item?.laboratoryTestConclusion?.attachment?.url}`" alt=""
                          class="w-[50px] h-[38px]">
                      </div>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>

          </div>

<!--          <div class="flex flex-row justify-between">-->
<!--            <div class="font-medium">-->

<!--            </div>-->
<!--            <div>-->
<!--              Sana:-->
<!--              <span class="font-medium">-->
<!--                {{ usageData?.createdDate }}-->
<!--              </span>-->
<!--            </div>-->
<!--          </div>-->
        </div>
      </div>
    </div>

    <NCard class="card-wrapper no-print">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton v-if="!usageData?.certificateUrl" size="medium" type="info" :loading="loading" @click="printPage">
          {{ $t('print') }}
        </NButton>
      </div>
    </NCard>
  </div>
</template>

<style lang="scss">
@media print {
  /* Uniform margins on every printed page (incl. page 2+) */
  @page {
    size: A4;
    margin: 12mm;
  }

  .print-area {
    padding: 0 !important;
  }

  .certificate {
    .shadow-md {
      box-shadow: none !important;
    }

    /* Let the body fill the printable area and grow to its natural height so
       extra rows spill onto following pages instead of overflowing one page.
       The fixed 200mm width / 287mm min-height are screen-only. */
    .certificate-body {
      width: 100% !important;
      min-height: 0 !important;
      padding: 0 !important;
    }

    /* Table pagination: allow the table to break across pages and never split
       a single row. The header is shown only once (no repeat on later pages). */
    table {
      page-break-inside: auto;
    }

    thead {
      display: table-row-group;
    }

    tr {
      page-break-inside: avoid;
    }
  }
}

.custom-table {
  width: 100%;
  border-collapse: collapse;
  background-color: #fff;
  font-family: Arial, sans-serif;
  font-size: 14px;
  border-radius: 10px;

  th,
  td {
    border: 1px solid rgba(145, 158, 171, 0.4);
    padding: 12px;
    text-align: left;
    vertical-align: middle;
    color: #000;
  }

  td:nth-child(3) {
    padding: 2px;
    font-size: 12px;
  }

  th {
    background-color: rgba(145, 158, 171, 0.1);
    font-weight: 600;
  }

  tr:nth-child(even) {
    background-color: rgba(145, 158, 171, 0.05);
  }

  tr:hover {
    background-color: rgba(145, 158, 171, 0.1);
  }

  /* Print paytida chiroyli chiqishi uchun */
  @media print {

    th,
    td {
      border: 1px solid #000 !important;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }

    tr:nth-child(even),
    th {
      background: #fff !important;
    }
  }
}
</style>
