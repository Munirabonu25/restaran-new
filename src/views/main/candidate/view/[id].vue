<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { CandidateService } from '@/services/main/candidate.service';
import { $t } from '@/locales';
import { useRoute, useRouter } from 'vue-router';
import { formatNumberWithSpaces } from '@/utils/helper';
import StatusTag from '@/components/custom/status-tag.vue';
import PaymentForm from '../modules/payment-form.vue';
import UploadForm from '../modules/upload-form.vue';
import CandidateForm from '../modules/form-modal.vue';

const router = useRouter()
const route = useRoute()

const paymentFormModal = ref(false)
const uploadFormModal = ref(false)
const activeTab = ref('profile')
const activeItem = ref(null)
const isOpen = ref(false)
const data = ref(null)

const tabs = [
  {
    name: 'profile',
    label: 'profile',
    icon: 'solar:user-circle-bold-duotone',
  },
]

const createOrUpdate = () => {
  router.push(`/main/candidate/update/${route.params?.id}`)
};

const print = (item) => {
  if (item?.laboratoryStatus === 'COMPLETED') {
    router.push(`/main/candidate-laboratory/view/${item?.id}`)
  } else if (['86', '83'].includes(item?.serviceTypeCode)) {
    router.push(`/main/candidate/print/${item?.id}`)
  }
}

const getData = async () => {
  try {
    const { data: response } = await CandidateService.get(route.params?.id)

    data.value = response.data
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const successUploadForm = () => {
  uploadFormModal.value = false
  getData()
}

const successPaymentForm = () => {
  paymentFormModal.value = false
  getData()
}

const succesForm = () => {
  isOpen.value = false
  getData()
}

onMounted(() => {
  getData()
})
</script>

<template>
  <NSpace vertical :size="16">
    <!-- <div class="min-h-500px flex-col-stretch gap-16px"> -->
    <NCard class="card-wrapper" :bordered="false" size="large">
      <template #header>
        <div class="flex items-center justify-between">
          <p class="text-lg font-semibold">{{ $t('candidate') }}</p>

          <div class="flex flex-row gap-2">
            <NButton v-if="$can('update candidate')" size="small" type="info" @click="isOpen = 'candidate-form'">
              <template #icon>
                <icon-solar-pen-bold-duotone class="text-icon" />
              </template>
              {{ $t('updateBtn') }}
            </NButton>
            <NButton v-if="$can('registration candidate')" size="small" type="primary" @click="createOrUpdate()">
              <template #icon>
                <icon-ic-round-plus class="text-icon" />
              </template>
              {{ $t('common.add') }}
            </NButton>
          </div>
        </div>
      </template>

      <!-- Profile Header -->
      <div class="flex flex-col pb-6 border-b lg:flex-row border-slate-200/60 dark:border-darkmode-400">
        <!-- Main Info -->
        <div class="flex items-center justify-center flex-1 lg:justify-start gap-6 px-4 lg:px-6">
          <div
            class="flex-none w-24 h-24 lg:w-32 lg:h-32 rounded-full overflow-hidden border-4 border-slate-50 dark:border-gray-800 shadow-sm relative">
            <img alt="Tibbiy ko'rik" class="w-full h-full object-cover"
              src="https://img.freepik.com/free-vector/isometric-credit-issue-template_1284-38434.jpg?t=st=1758897848~exp=1758901448~hmac=769253f55c1d9fcc3646ffb4bf5028cf958ffdb598a245e778bcf9eef99c6a38&w=1480" />
          </div>
          <div class="flex flex-col gap-1.5 overflow-hidden">
            <div
              class="text-xl font-bold max-w-[200px] sm:max-w-md xl:max-w-lg truncate text-gray-800 dark:text-gray-100 mb-1"
              :title="data?.name">
              {{ `${data?.lastName || ''} ${data?.firstName || ''} ${data?.parentName || ''}` }}
            </div>

            <NTag type="info" size="small" class="w-max mb-1" v-if="data?.pinfl">
              {{ $t('pinfl') }}: <span class="font-bold ml-1">{{ data?.pinfl }}</span>
            </NTag>

            <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400 text-[15px]">
              <SvgIcon icon="solar:buildings-2-bold-duotone" class="w-5 h-5 text-primary flex-shrink-0" />
              <span class="font-medium whitespace-nowrap">{{ $t('workplace') }}:</span>
              <span class="truncate" :title="data?.contractor?.name">{{ data?.contractor?.name || data?.workplace || '---' }}</span>
            </div>

            <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400 text-[15px]">
              <SvgIcon icon="solar:info-circle-bold-duotone" class="w-5 h-5 text-primary flex-shrink-0" />
              <span class="font-medium whitespace-nowrap">{{ $t('organizationInformation') }}:</span>
              <span class="max-w-[250px] sm:max-w-sm xl:max-w-lg truncate" :title="data?.contractor?.address">
                {{ data?.contractor?.address || '---' }}
              </span>
            </div>
          </div>
        </div>

        <!-- Extra Details -->
        <div
          class="flex-1 px-4 lg:px-6 pt-6 mt-6 border-t lg:border-l lg:mt-0 border-slate-200/60 dark:border-darkmode-400 lg:border-t-0 lg:pt-0">
          <div class="font-semibold text-gray-800 dark:text-gray-200 text-center lg:text-left text-base mb-4">
            {{ $t('details') }}
          </div>
          <div
            class="flex flex-col gap-3 items-center lg:items-start text-[15px] text-gray-600 dark:text-gray-400 w-full">
            <div class="flex items-center gap-3 w-full max-w-[320px]">
              <div
                class="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary flex-shrink-0">
                <SvgIcon icon="solar:phone-calling-rounded-bold-duotone" class="w-4 h-4" />
              </div>
              <span class="font-medium truncate" :title="data?.phoneNumber">{{ data?.phoneNumber || '---' }}</span>
            </div>
            <div class="flex items-center gap-3 w-full max-w-[320px]">
              <div
                class="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary flex-shrink-0">
                <SvgIcon icon="solar:phone-calling-rounded-bold-duotone" class="w-4 h-4" />
              </div>
              <span class="font-medium truncate" :title="data?.birthDate">{{ data?.birthDate || '---' }}</span>
            </div>
            <div class="flex items-center gap-3 w-full max-w-[320px]">
              <div
                class="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary flex-shrink-0">
                <SvgIcon icon="solar:map-point-wave-bold-duotone" class="w-4 h-4" />
              </div>
              <span class="font-medium truncate" :title="data?.address">{{ data?.address || '---' }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- Tabs -->
      <div class="pt-2">
        <n-tabs v-model:value="activeTab" type="line" animated size="large" class="custom-tabs">
          <n-tab v-for="tab in tabs" :key="tab.name" :name="tab.name">
            <div class="flex items-center gap-2 tab-content">
              <SvgIcon :icon="tab.icon" class="w-5 h-5 tab-icon transition-colors duration-300" />
              <span class="font-medium text-[15px]">{{ $t(tab.label) }}</span>
            </div>
          </n-tab>
        </n-tabs>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden overflow-x-auto" body-class="ht50">
      <n-table :single-line="false" size="small">
        <thead>
          <tr>
            <th>№</th>
            <th>
              {{ $t('createdDate') }}
            </th>
            <th>
              {{ $t('serviceName') }}
            </th>
            <th>
              {{ $t('laboratoryServiceType') }}
            </th>
            <th>
              {{ $t('licenseCategories') }}
            </th>
            <th>
              {{ $t('specialMarks') }}
            </th>
            <th>
              {{ $t('serviceAmount') }}
            </th>
            <th>
              {{ $t('discountAmount') }}
            </th>
            <th>
              {{ $t('status') }}
            </th>
            <th>
              {{ $t('action') }}
            </th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="(item, index) in data?.serviceUsages" :key="index">
            <td>
              {{ index + 1 }}
            </td>
            <td>
              {{ item?.createdDate }}
            </td>
            <td>
              {{ item?.serviceTypeName }}
            </td>
            <td>
              {{item?.laboratories?.map(item => item?.laboratoryServiceTypeName)?.join(', ')}}
            </td>
            <td>
              {{ item?.licenseCategories }}
            </td>
            <td>
              {{ item?.specialMarks }}
            </td>
            <td>
              {{ formatNumberWithSpaces(item?.servicePrice) }}
            </td>
            <td>
              {{ formatNumberWithSpaces(item?.afterServicePrice) }}
            </td>
            <td>
              <StatusTag :item="item" paramName="paymentStatus" />
            </td>
            <td>
              <div class="flex items-center justify-center gap-2">
                <ButtonIcon v-if="item?.paymentStatus === 'UNPAID' && $can('record payment')"
                  icon="solar:card-bold-duotone" iconClass="!text-success" :tooltipContent="$t('paymentBtn')"
                  @click="activeItem = item, paymentFormModal = true" size="small" />

                <ButtonIcon
                  v-if="(item?.medicalExaminationStatus === 'UNDER_EXAMINATION' && !item?.laboratoryStatus) && $can('upload certificate')"
                  icon="solar:cloud-upload-bold-duotone" iconClass="!text-primary" :tooltipContent="$t('paymentBtn')"
                  @click="activeItem = item, uploadFormModal = true" size="small" />

                <ButtonIcon v-if="item?.paymentStatus === 'PAID'" icon="solar:eye-bold-duotone" iconClass="!text-info"
                  :tooltipContent="$t('viewBtn')" @click="print(item)" size="small" />
              </div>
            </td>
          </tr>
        </tbody>
      </n-table>
    </NCard>
    <!-- </div> -->

    <payment-form :service-id="activeItem?.id" :isOpen="paymentFormModal" @cancel="paymentFormModal = false"
      @success="successPaymentForm" />

    <upload-form :service-id="activeItem?.id" :isOpen="uploadFormModal" @cancel="uploadFormModal = false"
      @success="successUploadForm" />

    <CandidateForm :is-open="Boolean(isOpen === 'candidate-form')" :item="data" @cancel="isOpen = false"
      @success="succesForm" />
  </NSpace>
</template>

<style lang="scss" scoped>
:deep(.el-card) {
  .ht50 {
    height: calc(100% - 50px);
  }
}

:deep(.custom-tabs) {
  .n-tabs-tab {
    .tab-icon {
      color: var(--n-tab-text-color);
    }
  }

  .n-tabs-tab:hover {
    .tab-icon {
      color: var(--n-tab-text-color-hover);
    }
  }

  .n-tabs-tab--active {
    .tab-icon {
      color: var(--n-tab-text-color-active);
    }
  }
}
</style>
