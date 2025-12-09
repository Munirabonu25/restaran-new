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

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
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
    <NCard class="card-wrapper">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('candidate') }}</p>

          <div class="flex flex-col md:flex-row gap-2">
            <NButton v-if="$can('update candidate')" size="small" ghost type="info" @click="isOpen = 'candidate-form'">
              <template #icon>
                <icon-solar-pen-bold-duotone class="text-icon" />
              </template>
              {{ $t('updateBtn') }}
            </NButton>
            <NButton v-if="$can('registration candidate')" size="small" ghost type="primary" @click="createOrUpdate()">
              <template #icon>
                <icon-ic-round-plus class="text-icon" />
              </template>
              {{ $t('common.add') }}
            </NButton>
          </div>
        </div>
      </template>

      <div class="flex flex-col pb-5 -mx-5 border-b lg:flex-row border-slate-200/60 dark:border-darkmode-400">
        <div class="flex items-center justify-center flex-1 px-5 lg:justify-start">
          <div class="relative flex-none w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 image-fit">
            <img alt="Tibbiy ko'rik" class="rounded-full"
              src="https://img.freepik.com/free-vector/doctor-with-patient-characters-vector_53876-169029.jpg?t=st=1751887228~exp=1751890828~hmac=1f41ca07e5dc3611be684ffce32f3c6757cbee85a06da469040c3e698141c0d2&w=1380" />
          </div>
          <div class="ml-5">
            <div class="w-24 text-lg font-medium truncate sm:w-40 sm:whitespace-normal">
              {{ `${data?.lastName || ''} ${data?.firstName || ''} ${data?.parentName || ''}` }}
            </div>
            <div class="text-slate-500">{{ $t('pinfl') }}: {{ data?.pinfl }}</div>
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
              {{ data?.phoneNumber }}
            </div>
            <div class="flex items-center mt-3 truncate sm:whitespace-normal">
              <SvgIcon icon="solar:calendar-bold-duotone" class="w-6 h-6 mr-2" />
              {{ data?.birthDate }}
            </div>
            <div class="flex items-center mt-3 truncate sm:whitespace-normal">
              <SvgIcon icon="solar:map-point-wave-bold-duotone" class="w-6 h-6 mr-2" />
              {{ data?.address }}
            </div>
          </div>
        </div>
      </div>

      <n-tabs v-model:value="activeTab" type="line" animated>
        <n-tab name="profile">
          <SvgIcon icon="solar:user-circle-bold-duotone" class="w-6 h-6 mr-2"
            :class="{ '!text-primary': activeTab === 'profile' }" />
          {{ $t('profile') }}
        </n-tab>
      </n-tabs>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <n-table :single-line="false">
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
</style>
