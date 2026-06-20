<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { ReportService } from '@/services/main/report.service';
import { DepartmentService } from '@/services/main/department.service';
import { useTable } from '@/hooks/common/table';
import { $t } from '@/locales';
import { exportToExcel } from '@/utils/excel';
import { findNodeNameById } from '@/utils/helper';

const departmentList = ref([])
const exporting = ref(false)

const search = ref({
  endDate: null,
  startDate: null,
  departmentId: null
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
    size: 50
  },
  columns: () => [
    { key: 'index', title: $t('index'), width: 64 },
    { key: 'serviceTypeName', title: $t('serviceType'), minWidth: 100 },
    { key: 'maleCount', title: $t('maleCount'), minWidth: 100 },
    { key: 'femaleCount', title: $t('femaleCount'), minWidth: 100 },
    { key: 'totalCount', title: $t('totalCount'), minWidth: 100 },
  ]
});

const usageCountColumns = () => [
  { type: 'index', title: $t('index'), width: 8 },
  { key: 'serviceTypeName', title: $t('serviceType'), width: 50 },
  { key: 'maleCount', title: $t('maleCount'), width: 18, numeric: true, summary: 'sum' },
  { key: 'femaleCount', title: $t('femaleCount'), width: 18, numeric: true, summary: 'sum' },
  { key: 'totalCount', title: $t('totalCount'), width: 18, numeric: true, summary: 'sum' }
]

const downloadExcel = async () => {
  if (exporting.value || !data.value?.length) return

  exporting.value = true

  const period = `${search.value.startDate || ''} - ${search.value.endDate || ''}`
  const departmentName = findNodeNameById(departmentList.value, search.value.departmentId)

  try {
    await exportToExcel({
      fileName: `${$t('serviceUsageCount')} ${period}`,
      sheetName: $t('serviceUsageCount'),
      title: $t('serviceUsageCount'),
      info: [
        { label: $t('department'), value: departmentName },
        { label: $t('period'), value: period }
      ],
      columns: usageCountColumns(),
      rows: data.value,
      grandTotal: true,
      totalLabel: $t('total')
    })
  } catch (error) {
    console.log(error)
    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'))
  } finally {
    exporting.value = false
  }
}

watch(search.value, () => {
  getData()
})

const getDepartmentList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: ''
      }
    }

    const { data: response } = await DepartmentService.list(payload);

    departmentList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

onMounted(() => {
  getDepartmentList()
})

</script>

<template>
  <NSpace vertical :size="16">
    <!-- <div class="min-h-500px flex-col-stretch gap-16px"> -->
    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-12 md:col-span-4">
          <NTreeSelect :options="departmentList" v-model:value="search.departmentId" filterable clearable remote
            key-field="id" label-field="name" :placeholder="$t('department')" />
        </div>
        <div class="col-span-12 md:col-span-2">
          <NDatePicker v-model:formatted-value="search.startDate" v-maska="'##.##.####'" type="date" :actions="null"
            format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('startDate')" :first-day-of-week="0"
            clearable />
        </div>
        <div class="col-span-12 md:col-span-2">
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
            :add-button="false" :download-excel="true" :download-loading="exporting"
            :download-disabled="!data?.length" @download="downloadExcel" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)]">
        <NDataTable size='small':scroll-x="1000" :loading="loading" :columns="columns" :data="data" :row-key="row => row.id"
          :pagination="false" bordered :single-line="false" :checked-row-keys="checkedRowKeys" :row-props="getRowProps"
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
