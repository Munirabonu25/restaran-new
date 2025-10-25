<script setup>
import { ref, toRefs, watch } from 'vue';
import { formatNumberWithSpaces, getSelectLabel } from '@/utils/helper';
import { CandidateService } from '@/services/main/candidate.service';
import { $t } from '@/locales';
import { useTable } from '@/hooks/common/table';

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  cashBoxId: {
    type: String
  },
  isOpen: {
    type: Boolean,
    default: false
  }
});

const { isOpen } = toRefs(props);

const search = ref({
  value: '',
  endDate: null,
  startDate: null,
  cashBoxId: props.cashBoxId || null
})

const {
  columns,
  columnChecks,
  data,
  getData,
  loading,
  mobilePagination,
  pagination
} = useTable({
  apiFn: async pagination => {
    if (isOpen.value) {
      const payload = {
        page: pagination?.current - 1,
        limit: pagination?.size,
        search: search.value
      }

      const { data: response } = await CandidateService.serviceUsageByCashBox(payload);

      return {
        data: {
          ...pagination,
          records: response.data?.list,
          total: response.data?.total
        }
      };
    }
  },
  showTotal: true,
  apiParams: {
    current: 1,
    size: 10
  },
  columns: () => [
    { key: 'index', title: $t('index'), width: 64 },
    {
      key: 'fullName', title: $t('fullName'), minWidth: 100,
      render(row) {
        return `${row?.candidate?.lastName || ''} ${row?.candidate?.firstName || ''} ${row?.candidate?.parentName || ''}`
      }
    },
    { key: 'serviceTypeName', title: $t('serviceTypeName'), minWidth: 100 },
    {
      key: 'servicePrice', title: $t('servicePrice'), minWidth: 100,
      render: (row) => formatNumberWithSpaces(row?.servicePrice)
    },
    {
      key: 'afterServicePrice', title: $t('afterServicePrice'), minWidth: 100,
      render: (row) => formatNumberWithSpaces(row?.afterServicePrice)
    },
    {
      key: 'promotionAmount', title: $t('promotionAmount'), minWidth: 100,
      render: (row) => row?.promotionType === 'PERCENTAGE' ? `${row?.promotionAmount || 0}%` : formatNumberWithSpaces(row?.promotionAmount)
    },
    { key: 'promotionComment', title: $t('promotionComment'), minWidth: 100 },
    {
      key: 'payments', title: $t('payments'), minWidth: 100,
      render: (row) => {
        const payments = row?.payments || [];
        return payments.map(payment => {
          return `${getSelectLabel(payment?.paymentType)}: ${formatNumberWithSpaces(payment?.amount)}`
        }).join(', ')
      }
    },
  ]
});

const cancel = () => {
  emit('cancel');
};

watch(
  [isOpen, search],
  () => {
    if (isOpen.value) {
      getData()
    }
  },
  { immediate: true, deep: true }
);
</script>

<template>
  <NModal class="w-6xl" :title="$t('salesList')" :show="isOpen" preset="card" @close="cancel">
    <div class="flex flex-col gap-2">
      <div class="grid grid-cols-12 gap-2">
        <!-- <div class="col-span-12 md:col-span-4">
          <NInput :placeholder="$t('search')" v-model:value="search.value" clearable />
        </div> -->
        <div class="col-span-12 md:col-span-4">
          <NDatePicker v-model:formatted-value="search.startDate" v-maska="'##.##.####'" type="date" :actions="null"
            format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('startDate')" :first-day-of-week="0"
            clearable />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NDatePicker v-model:formatted-value="search.endDate" v-maska="'##.##.####'" type="date" :actions="null"
            format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('endDate')" :first-day-of-week="0"
            clearable />
        </div>
      </div>

      <div class="h-[calc(100%-50px)]">
        <NDataTable size='small':scroll-x="1000" :loading="loading" :columns="columns" :data="data" :row-key="row => row.id"
          :pagination="false" bordered :single-line="false" />
      </div>

      <div class="mt-20px flex justify-end">
        <NPagination v-model:page="mobilePagination.page" v-model:page-size="mobilePagination.pageSize"
          :item-count="mobilePagination.itemCount" :page-sizes="mobilePagination.pageSizes"
          :page-slot="mobilePagination.pageSlot" :show-size-picker="mobilePagination.showSizePicker"
          @update:page="mobilePagination.onUpdatePage" @update:page-size="mobilePagination.onUpdatePageSize" />
      </div>
    </div>
    <template #footer>
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" @click="cancel">
          {{ $t('back') }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>
