<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { $t } from '@/locales';
import { useRoute, useRouter } from 'vue-router';
import { formatNumberWithSpaces } from '@/utils/helper';
import CandidateForm from '@/views/main/candidate/modules/form-modal.vue';
import { ContractorService } from '@/services/main/contractor.service';
import CandidateIndex from '@/views/main/candidate/index.vue';
import History from '../modules/history.vue';
import ActView from '../modules/act-view.vue';
import ActHistory from '../modules/act-history.vue';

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
    icon: 'solar:document-add-bold-duotone',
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

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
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
    <NCard class="card-wrapper" :bordered="false" size="large">
      <template #header>
        <div class="flex items-center justify-between">
          <p class="text-lg font-semibold">{{ $t('BUYER') }}</p>

          <NButton size="small" type="primary" @click="isOpen = 'candidate-form'">
            <template #icon>
              <icon-ic-round-plus class="text-icon" />
            </template>
            {{ $t('common.add') }}
          </NButton>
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
              {{ data?.name || '---' }}
            </div>

            <NTag type="info" size="small" class="w-max mb-1" v-if="data?.inn">
              {{ $t('inn') }}: <span class="font-bold ml-1">{{ data?.inn }}</span>
            </NTag>

            <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400 text-[15px]">
              <SvgIcon icon="solar:buildings-2-bold-duotone" class="w-5 h-5 text-primary flex-shrink-0" />
              <span class="font-medium whitespace-nowrap">{{ $t('departmentName') }}:</span>
              <span class="truncate" :title="data?.departmentName">{{ data?.departmentName || '---' }}</span>
            </div>

            <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400 text-[15px]">
              <SvgIcon icon="solar:info-circle-bold-duotone" class="w-5 h-5 text-primary flex-shrink-0" />
              <span class="font-medium whitespace-nowrap">{{ $t('organizationInformation') }}:</span>
              <span class="max-w-[250px] sm:max-w-sm xl:max-w-lg truncate" :title="data?.organizationInformation">
                {{ data?.organizationInformation || '---' }}
              </span>
            </div>

            <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400 text-[15px]">
              <SvgIcon icon="solar:bill-list-bold-duotone" class="w-5 h-5 text-primary flex-shrink-0" />
              <span class="font-medium whitespace-nowrap">{{ $t('accountNumber') }}:</span>
              <span class="truncate" :title="data?.accountNumber">{{ data?.accountNumber || '---' }}</span>
            </div>

            <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400 text-[15px]">
              <SvgIcon icon="solar:bill-list-bold-duotone" class="w-5 h-5 text-primary flex-shrink-0" />
              <span class="font-medium whitespace-nowrap">{{ $t('mfo') }}:</span>
              <span class="truncate" :title="data?.mfo">{{ data?.mfo || '---' }}</span>
            </div>

            <div class="flex items-center gap-2 text-gray-600 dark:text-gray-400 text-[15px]">
              <SvgIcon icon="solar:bill-list-bold-duotone" class="w-5 h-5 text-primary flex-shrink-0" />
              <span class="font-medium whitespace-nowrap">{{ $t('oked') }}:</span>
              <span class="truncate" :title="data?.oked">{{ data?.oked || '---' }}</span>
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
                <SvgIcon icon="solar:wallet-money-bold-duotone" class="w-4 h-4" />
              </div>
              <span class="font-medium truncate">{{ data?.balance ? formatNumberWithSpaces(data.balance) : '0' }}
                UZS</span>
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

    <CandidateIndex v-if="activeTab === 'candidates'" :contractor="data" />
    <History v-if="activeTab === 'history'" :contractor="data" />
    <ActView v-if="activeTab === 'act-view'" :contractor="data" />
    <ActHistory v-if="activeTab === 'act-history'" :contractor="data" />

    <!-- Modals -->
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
