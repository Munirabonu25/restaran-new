<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { ReportService } from '@/services/main/report.service';
import { DepartmentService } from '@/services/main/department.service';
import { useTable } from '@/hooks/common/table';
import StatusTag from '@/components/custom/status-tag.vue';
import { $t } from '@/locales';
import { NTag } from 'naive-ui';
import { exportToExcel } from '@/utils/excel';
import { findNodeNameById } from '@/utils/helper';

const departmentList = ref([])
const exporting = ref(false)

const search = ref({
  value: '',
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

    const { data: response } = await ReportService.serviceUsage(payload);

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

    { key: 'createdDate', title: $t('createdDate'), minWidth: 100 },
    {
      key: 'fullName', title: $t('fullName'), minWidth: 100,
      render(row) {
        return `${row?.candidate?.lastName || ''} ${row?.candidate?.firstName || ''} ${row?.candidate?.parentName || ''}`
      }
    },
    { key: 'candidate.birthDate', title: $t('birthDate'), minWidth: 100 },
    { key: 'candidate.phoneNumber', title: $t('phoneNumber'), minWidth: 100 },
    { key: 'candidate.address', title: $t('address'), minWidth: 100 },
    { key: 'serviceTypeName', title: $t('serviceName'), minWidth: 100 },
    {
      key: 'laboratoryServiceType', title: $t('laboratoryServiceType'), minWidth: 100,
      render(row) {
        return [...row?.laboratories, ...row?.laboratoryTests]?.map(item => item?.labTestName || item?.laboratoryServiceTypeName)?.join(', ')
      }
    },
    { key: 'servicePrice', title: $t('servicePrice'), minWidth: 100 },
    { key: 'afterServicePrice', title: $t('afterServicePrice'), minWidth: 100 },
    {
      key: 'paymentStatus', title: $t('paymentStatus'), minWidth: 100,
      render(row) {
        const paymentStatus = h(StatusTag, {
          item: row,
          paramName: 'paymentStatus'
        })

        return [paymentStatus]
      }
    },
    {
      key: 'status',
      title: $t('status'),
      align: 'center',
      render(row) {
        return h(
          NTag,
          {
            bordered: false,
            type: row?.laboratoryStatus === 'IN_LABORATORY' ? 'warning' : row?.laboratoryStatus === 'COMPLETED' ? 'info' : 'success'
          },
          {
            default: () => $t(`${row?.laboratoryStatus || row?.medicalExaminationStatus}`)
          }
        )
      }
    },
  ],
  immediate: false
});

const usageColumns = () => [
  { type: 'index', title: $t('index'), width: 8 },
  { key: 'createdDate', title: $t('createdDate'), width: 16 },
  {
    title: $t('fullName'),
    width: 35,
    value: row => `${row?.candidate?.lastName || ''} ${row?.candidate?.firstName || ''} ${row?.candidate?.parentName || ''}`.trim()
  },
  { key: 'candidate.birthDate', title: $t('birthDate'), width: 16 },
  { key: 'candidate.phoneNumber', title: $t('phoneNumber'), width: 18 },
  { key: 'candidate.address', title: $t('address'), width: 35 },
  { key: 'serviceTypeName', title: $t('serviceName'), width: 30 },
  {
    title: $t('laboratoryServiceType'),
    width: 40,
    value: row => [...(row?.laboratories || []), ...(row?.laboratoryTests || [])].map(item => item?.labTestName || item?.laboratoryServiceTypeName).join(', ')
  },
  { key: 'servicePrice', title: $t('servicePrice'), width: 16, numeric: true, summary: 'sum' },
  { key: 'afterServicePrice', title: $t('afterServicePrice'), width: 16, numeric: true, summary: 'sum' },
  { key: 'paymentStatus', title: $t('paymentStatus'), width: 16, value: row => (row?.paymentStatus ? $t(row.paymentStatus) : '') },
  {
    title: $t('status'),
    width: 20,
    value: row => $t(`${row?.laboratoryStatus || row?.medicalExaminationStatus}`)
  }
]

const downloadExcel = async () => {
  if (exporting.value || !data.value?.length) return

  exporting.value = true

  const period = `${search.value.startDate || ''} - ${search.value.endDate || ''}`
  const departmentName = findNodeNameById(departmentList.value, search.value.departmentId)

  try {
    await exportToExcel({
      fileName: `${$t('serviceUsage')} ${period}`,
      sheetName: $t('serviceUsage'),
      title: $t('serviceUsage'),
      info: [
        { label: $t('department'), value: departmentName },
        { label: $t('period'), value: period }
      ],
      columns: usageColumns(),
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
        <div class="col-span-6 md:col-span-2">
          <NDatePicker v-model:formatted-value="search.startDate" v-maska="'##.##.####'" type="date" :actions="null"
            format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('startDate')" :first-day-of-week="0"
            clearable />
        </div>
        <div class="col-span-6 md:col-span-2">
          <NDatePicker v-model:formatted-value="search.endDate" v-maska="'##.##.####'" type="date" :actions="null"
            format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('endDate')" :first-day-of-week="0"
            clearable />
        </div>
        <div class="col-span-12 md:col-span-3">
          <NInput :placeholder="$t('search')" v-model:value="search.value" clearable />
        </div>
        <div class="col-span-12 md:col-span-1 flex flex-row items-center">
          <NButton :loading="loading" size="small" type="info" @click="getData(1)">
            <template #icon>
              <icon-uil-search />
            </template>
            {{ $t('search') }}
          </NButton>
        </div>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('serviceUsage') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData"
            :add-button="false" :download-excel="true" :download-loading="exporting"
            :download-disabled="!data?.length" @download="downloadExcel" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)]">
        <NDataTable size='small' :scroll-x="1000" :loading="loading" :columns="columns" :data="data"
          :row-key="row => row.id" :pagination="false" bordered :single-line="false" :checked-row-keys="checkedRowKeys"
          :row-props="getRowProps" @update:checked-row-keys="checkedRowKeys = $event" />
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
