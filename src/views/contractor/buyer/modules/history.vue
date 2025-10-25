<script setup>
import { h, ref, watch } from 'vue';
import { ContractorService } from '@/services/main/contractor.service';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import { formatNumberWithSpaces } from '@/utils/helper';
import BalanceTopUpForm from './balance-top-up-form.vue';

const props = defineProps({
  contractorId: {
    type: String
  },
});

const activeItem = ref({
  contractor: { id: props.contractorId || null }
});
const isOpen = ref(false);

const search = ref({
  value: '',
  endDate: null,
  startDate: null,
  contractorId: props.contractorId || null
})

const {
  columns,
  columnChecks,
  data,
  getData,
  loading,
  pagination,
  mobilePagination,
} = useTable({
  apiFn: async pagination => {
    const payload = {
      page: pagination?.current - 1,
      limit: pagination?.size,
      search: search.value
    }

    const { data: response } = await ContractorService.saldoContractorBalanceHistory(payload);

    return {
      data: {
        ...pagination,
        records: response.data?.list,
        total: response.data?.total
      }
    };
  },
  showTotal: true,
  apiParams: {
    current: 1,
    size: 10
  },
  columns: () => [
    // { type: 'selection', width: 48 },
    { key: 'index', title: $t('index'), width: 64 },
    { key: 'aktDate', title: $t('aktDate'), minWidth: 100 },
    {
      key: 'creditContractor',
      title: $t('creditContractor'),
      minWidth: 100,
      render(row) {
        return h(
          'span',
          { style: { color: 'red', fontWeight: '600' } }, // 🔴 qizil
          formatNumberWithSpaces(row?.creditContractor)
        )
      }
    },
    {
      key: 'debitContractor',
      title: $t('debitContractor'),
      minWidth: 100,
      render(row) {
        return h(
          'span',
          { style: { color: 'green', fontWeight: '600' } }, // 🟢 yashil
          formatNumberWithSpaces(row?.debitContractor)
        )
      }
    },

    { key: 'operation', title: $t('operation'), minWidth: 100 },
  ]
});

const { handleAdd, checkedRowKeys } = useTableOperate(getData);

watch(search.value, () => {
  pagination.onUpdatePage(1)
})

const createOrUpdate = () => {
  isOpen.value = 'balance-top-up-form';
};

const succesForm = () => {
  handleAdd();

  getData()

  isOpen.value = false;
};

</script>

<template>
  <NSpace vertical :size="16">
    <!-- <div class="min-h-500px flex-col-stretch gap-16px"> -->

    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-12 md:col-span-4">
          <NInput :placeholder="$t('search')" v-model:value="search.value" clearable />
        </div>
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
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('history') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @add="createOrUpdate()"
            @refresh="getData" :add-button="$can('balance top-up')" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)]">
        <NDataTable size='small':scroll-x="1000" :loading="loading" :columns="columns" :data="data" :row-key="row => row.id"
          :pagination="false" bordered :single-line="false" :checked-row-keys="checkedRowKeys" :row-props="getRowProps"
          @update:checked-row-keys="checkedRowKeys = $event" />
      </div>

      <div class="mt-20px flex justify-end">
        <NPagination v-model:page="mobilePagination.page" v-model:page-size="mobilePagination.pageSize"
          :item-count="mobilePagination.itemCount" :page-sizes="mobilePagination.pageSizes"
          :page-slot="mobilePagination.pageSlot" :show-size-picker="mobilePagination.showSizePicker"
          @update:page="mobilePagination.onUpdatePage" @update:page-size="mobilePagination.onUpdatePageSize" />
      </div>
    </NCard>
    <!-- </div> -->

    <BalanceTopUpForm :is-open="Boolean(isOpen === 'balance-top-up-form')" :item="activeItem" @cancel="isOpen = false"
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
