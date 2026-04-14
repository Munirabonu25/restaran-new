<script setup>
import { CandidateService } from '@/services/main/candidate.service'
import { useRoute, useRouter } from 'vue-router';
import { computed, onMounted, ref } from 'vue';
import uploadForm from '@/views/main/candidate/modules/upload-form.vue';
import DiagnosedIllnessForm from '../modules/diagnosed-illness-form.vue';
import { $t } from '@/locales';

const router = useRouter()
const route = useRoute()

let baseUrl = import.meta.env.VITE_SERVICE_BASE_URL;

const diagnosedIllnessFormModal = ref(false)
const uploadFormModal = ref(false)
const usageData = ref(null)

const is83 = computed(() => usageData.value?.serviceTypeCode === '83')
const is90 = computed(() => usageData.value?.serviceTypeCode === '90')
const is86 = computed(() => usageData.value?.serviceTypeCode === '86')

const cancel = () => {
  router.back()
}

const getUsageService = async () => {
  try {
    const { data: response } = await CandidateService.getUsageService(route?.params?.id);

    usageData.value = {
      ...response.data,
      laboratoryTests: response.data?.laboratoryTests?.filter(item => item?.forLaboratory)
    };
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const bacteriologicLaboratoryIssued = async () => {
  try {
    await CandidateService.bacteriologicLaboratoryIssued(route?.params?.id);

    getUsageService()
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const successUploadForm = () => {
  diagnosedIllnessFormModal.value = false
  uploadFormModal.value = false
  getUsageService()
  cancel()
}

const getStatusType = (status) => {
  switch (status) {
    case 'COMPLETED':
      return 'success'
    case 'IN_PROGRESS':
      return 'warning'
    case 'PENDING':
      return 'info'
    case 'REJECTED':
      return 'error'
    default:
      return 'default'
  }
}

const isDisabled = computed(() => [...usageData.value?.laboratories, ...usageData.value?.laboratoryTests]?.some(item => item?.laboratoryStatus !== 'COMPLETED'))

const confirmAction = () => {
  if (is90.value) {
    window.$dialog?.info({
      title: $t('confirmation'),
      content: $t('areYouSure'),
      positiveText: $t('confirm'),
      negativeText: $t('cancel'),
      onPositiveClick: () => {
        bacteriologicLaboratoryIssued()
      }
    });
  } else {
    uploadFormModal.value = true
  }
}

onMounted(() => {
  getUsageService()
})
</script>

<template>
  <div class="flex flex-col gap-2">
    <NCard class="card-wrapper">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('candidate') }}</p>
        </div>
      </template>

      <div class="flex flex-col lg:flex-row">
        <div class="flex items-center justify-center flex-1 px-5 lg:justify-start">
          <div class="relative flex-none w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 image-fit">
            <img alt="Tibbiy ko'rik" class="rounded-full"
              src="https://img.freepik.com/free-vector/doctor-with-patient-characters-vector_53876-169029.jpg?t=st=1751887228~exp=1751890828~hmac=1f41ca07e5dc3611be684ffce32f3c6757cbee85a06da469040c3e698141c0d2&w=1380" />
          </div>
          <div class="ml-5">
            <div class="w-24 text-lg font-medium truncate sm:w-40 sm:whitespace-normal">
              {{ `${usageData?.candidate?.lastName || ''} ${usageData?.candidate?.firstName || ''}
              ${usageData?.candidate?.parentName || ''}` }}
            </div>
            <div class="text-slate-500">{{ $t('pinfl') }}: {{ usageData?.candidate?.pinfl }}</div>
          </div>
        </div>
        <div
          class="flex-1 px-5 pt-5 mt-6 border-t border-l border-r lg:mt-0 border-slate-200/60 dark:border-darkmode-400 lg:border-t-0 lg:pt-0">
          <div class="font-medium text-center lg:text-left lg:mt-3">
            {{ $t('details') }}
          </div>
          <div class="flex flex-col items-center justify-center mt-4 lg:items-start">
            <div class="flex items-center truncate sm:whitespace-normal">
              <SvgIcon icon="solar:phone-calling-rounded-bold-duotone" class="w-6 h-6 mr-2" />
              {{ usageData?.candidate?.phoneNumber }}
            </div>
            <div class="flex items-center mt-3 truncate sm:whitespace-normal">
              <SvgIcon icon="solar:calendar-bold-duotone" class="w-6 h-6 mr-2" />
              {{ usageData?.candidate?.birthDate }}
            </div>
            <div class="flex items-center mt-3 truncate sm:whitespace-normal">
              <SvgIcon icon="solar:map-point-wave-bold-duotone" class="w-6 h-6 mr-2" />
              {{ usageData?.candidate?.address }}
            </div>
          </div>
        </div>
      </div>
    </NCard>


    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-12 font-semibold">
          {{ $t('laboratory') }}
        </div>
        <div
          class="col-span-12 md:col-span-4 lg:col-span-3 flex flex-col w-full gap-2 p-3 bg-[#F6F6F6] dark:bg-[#454F5B] rounded-lg"
          v-for="(item, index) in usageData?.laboratories" :key="index">
          <span class="font-semibold">{{ `${item?.labTestName || item?.laboratoryServiceTypeName}` }}</span>
          <span>
            {{ $t(`laboratoryStatus.${item?.laboratoryStatus}`) }}
          </span>
          <span>
            {{ item?.laboratoryReceivedDate }}

            {{ item?.laboratoryCompletedDate ? `/ ${item?.laboratoryCompletedDate} ` : '' }}
          </span>

          <div v-if="item?.laboratoryAnswer?.name"
            class="text-sm font-medium text-blue-600 dark:text-blue-400 truncate">
            {{ item?.laboratoryAnswer?.name }}
          </div>
        </div>
      </div>
    </NCard>

    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <div v-for="(item, index) in usageData?.laboratoryTests" :key="index"
          class="col-span-12 md:col-span-4 lg:col-span-3">
          <div class="flex flex-col w-full gap-2 p-4 bg-[#F6F6F6] dark:bg-[#454F5B] rounded-xl">
            <!-- Header: test name -->
            <div class="flex justify-between items-center">
              <span class="font-semibold text-gray-800 dark:text-gray-100 text-sm line-clamp-1">
                {{ item?.labTestName || item?.laboratoryServiceTypeName }}
              </span>
              <n-tag size="small" :type="getStatusType(item?.laboratoryStatus)" round class="capitalize">
                {{ $t(`laboratoryStatus.${item?.laboratoryStatus}`) }}
              </n-tag>
            </div>

            <!-- Dates -->
            <div class="text-xs text-gray-600 dark:text-gray-400">
              <div>
                <i class="i-heroicons-calendar-days mr-1"></i>
                {{ item?.laboratoryReceivedDate }}
              </div>
              <div v-if="item?.laboratoryCompletedDate">
                <i class="i-heroicons-check-badge mr-1 text-green-500"></i>
                {{ item?.laboratoryCompletedDate }}
              </div>
            </div>

            <!-- Answer -->
            <div v-if="item?.laboratoryAnswer?.name"
              class="text-sm font-medium text-blue-600 dark:text-blue-400 truncate">
              {{ item?.laboratoryAnswer?.name }}
            </div>
          </div>
        </div>

      </div>
    </NCard>

    <NCard class="card-wrapper no-print">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton
          v-if="usageData?.medicalExaminationStatus === 'UNDER_EXAMINATION' && $can('set diagnosed-illness-status') && (is86 || is83)"
          :disabled="isDisabled" size="medium" type="warning" :loading="loading"
          @click="diagnosedIllnessFormModal = true">
          {{ $t('reject') }}
        </NButton>
        <NButton v-if="usageData?.medicalExaminationStatus === 'UNDER_EXAMINATION' && $can('medical document-upload')"
          :disabled="isDisabled" size="medium" type="primary" :loading="loading" @click="confirmAction">
          {{ $t('accept') }}
        </NButton>
      </div>
    </NCard>

    <diagnosed-illness-form :service-id="route.params?.id" :isOpen="diagnosedIllnessFormModal"
      @cancel="diagnosedIllnessFormModal = false" @success="successUploadForm" />

    <upload-form :service-id="route.params?.id" :isOpen="uploadFormModal" @cancel="uploadFormModal = false"
      @success="successUploadForm" />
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
