<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { $t } from '@/locales';
import { useRoute, useRouter } from 'vue-router';
import { formatNumberWithSpaces } from '@/utils/helper';
import CandidateForm from '@/views/main/candidate/modules/form-modal.vue';
import { ContractorService } from '@/services/main/contractor.service';
import CandidateIndex from '@/views/main/candidate/index.vue';
import History from '../modules/history.vue';

const route = useRoute()

const activeTab = ref('candidates')
const isOpen = ref(false);
const data = ref(null)

const tabs = [
  {
    name: 'candidates',
    label: 'candidates',
    icon: 'solar:users-group-two-rounded-bold-duotone',
  },
  {
    name: 'history',
    label: 'history',
    icon: 'uim:history-alt',
  },
  {
    name: 'act-view',
    label: 'act-view',
    icon: 'uim:history-alt',
  },
  {
    name: 'act-history',
    label: 'act-history',
    icon: 'uim:history-alt',
  },
]

const getData = async () => {
  try {
    const { data: response } = await ContractorService.get(route.params?.id)

    data.value = response.data
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
}

const succesForm = () => {
  getData()

  isOpen.value = false;
};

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
          <p>{{ $t('BUYER') }}</p>

          <NButton size="small" ghost type="primary" @click="isOpen = 'candidate-form'">
            <template #icon>
              <icon-ic-round-plus class="text-icon" />
            </template>
            {{ $t('common.add') }}
          </NButton>
        </div>
      </template>

      <div class="flex flex-col pb-5 border-b lg:flex-row border-slate-200/60 dark:border-darkmode-400">
        <div class="flex items-center justify-center flex-1 px-5 lg:justify-start">
          <div class="relative flex-none w-20 h-20 sm:w-24 sm:h-24 lg:w-32 lg:h-32 image-fit">
            <img alt="Tibbiy ko'rik" class="rounded-full"
              src="https://img.freepik.com/free-vector/isometric-credit-issue-template_1284-38434.jpg?t=st=1758897848~exp=1758901448~hmac=769253f55c1d9fcc3646ffb4bf5028cf958ffdb598a245e778bcf9eef99c6a38&w=1480" />
          </div>
          <div class="ml-5">
            <div class="w-24 text-lg font-medium truncate sm:w-40 sm:whitespace-normal">
              {{ `${data?.name || ''}` }}
            </div>
            <div class="text-md truncate text-[16px]">{{ $t('inn') }}: {{ data?.inn }}</div>
            <div class="text-md truncate text-[16px]">{{ $t('departmentName') }}: {{ data?.departmentName }}</div>
            <div class="text-md truncate text-[16px]">{{ $t('organizationInformation') }}: {{
              data?.organizationInformation }}
            </div>
          </div>
        </div>
        <div
          class="flex-1 px-5 pt-5 mt-6 border-t border-l lg:mt-0 border-slate-200/60 dark:border-darkmode-400 lg:border-t-0 lg:pt-0">
          <div class="font-medium text-center lg:text-left lg:mt-3">
            {{ $t('details') }}
          </div>
          <div class="flex flex-col items-center justify-center mt-4 lg:items-start">
            <div class="flex items-center truncate sm:whitespace-normal">
              <SvgIcon icon="solar:phone-calling-rounded-bold-duotone" class="w-6 h-6 mr-2" />
              {{ data?.phoneNumber }}
            </div>
            <div class="flex items-center mt-3 truncate sm:whitespace-normal">
              <SvgIcon icon="solar:wallet-money-bold-duotone" class="w-6 h-6 mr-2" />
              {{ formatNumberWithSpaces(data?.balance) }}
            </div>
            <div class="flex items-center mt-3 truncate sm:whitespace-normal">
              <SvgIcon icon="solar:map-point-wave-bold-duotone" class="w-6 h-6 mr-2" />
              {{ data?.address }}
            </div>
          </div>
        </div>
      </div>

      <n-tabs v-model:value="activeTab" type="line" animated>
        <n-tab v-for="tab in tabs" :key="tab.name" :name="tab.name">
          <SvgIcon :icon="tab.icon" class="w-6 h-6 mr-2" :class="{ '!text-primary': activeTab === tab.name }" />
          {{ $t(tab.label) }}
        </n-tab>
      </n-tabs>
    </NCard>

    <CandidateIndex v-if="activeTab === 'candidates'" :contractorId="route.params.id" />

    <History v-if="activeTab === 'history'" :contractorId="route.params.id" />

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
