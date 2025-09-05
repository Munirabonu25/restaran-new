<script setup>
import { h, ref, watch } from 'vue';
import { ReportService } from '@/services/main/report.service';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';

const search = ref({
  endDate: null,
  startDate: null
})

const {
  columns,
  columnChecks,
  data,
  getData,
  loading,
} = useTable({
  apiFn: async () => {
    const payload = {
      search: search.value
    }

    const { data: response } = await ReportService.serviceUsageCount(payload);

    return {
      data: {
        records: response.data,
      }
    };
  },
  showTotal: true,
  apiParams: {
    current: 1,
    size: 10
  },
  columns: () => [
    { key: 'index', title: $t('index'), width: 64 },
    { key: 'serviceTypeName', title: $t('serviceType'), minWidth: 100 },
    { key: 'maleCount', title: $t('maleCount'), minWidth: 100 },
    { key: 'femaleCount', title: $t('femaleCount'), minWidth: 100 },
    { key: 'totalCount', title: $t('totalCount'), minWidth: 100 },
  ]
});

watch(search.value, () => {
  getData()
})

</script>

<template>
  <NSpace vertical :size="16">
    <!-- <div class="min-h-500px flex-col-stretch gap-16px"> -->
    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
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
          <p>{{ $t('serviceUsageCount') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData"
            :add-button="false" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)]">
        <NDataTable :scroll-x="1000":loading="loading" :columns="columns" :data="data" :row-key="row => row.id" :pagination="false"
          bordered :single-line="false" :checked-row-keys="checkedRowKeys" :row-props="getRowProps"
          @update:checked-row-keys="checkedRowKeys = $event" />
      </div>

      <!-- <div class="mt-20px flex justify-end">
        <NPagination v-model:page="mobilePagination.page" v-model:page-size="mobilePagination.pageSize"
          :item-count="mobilePagination.itemCount" :page-sizes="mobilePagination.pageSizes"
          :page-slot="mobilePagination.pageSlot" :show-size-picker="mobilePagination.showSizePicker"
          @update:page="mobilePagination.onUpdatePage" @update:page-size="mobilePagination.onUpdatePageSize" />
      </div> -->
    </NCard>
    <!-- </div> -->
  </NSpace>
</template>

<style lang="scss" scoped>
:deep(.el-card) {
  .ht50 {
    height: calc(100% - 50px);
  }
}
</style>
