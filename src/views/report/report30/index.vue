<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { ReportService } from '@/services/main/report.service';
import { DepartmentService } from '@/services/main/department.service';
import { useTable } from '@/hooks/common/table';
import StatusTag from '@/components/custom/status-tag.vue';
import { $t } from '@/locales';
import { NTag } from 'naive-ui';
import { findNodeNameById, formatNumberWithSpaces } from '@/utils/helper';
import { exportToExcel } from '@/utils/excel';
import { checkPermission } from '@/utils/check-permission';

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
  pagination,
  mobilePagination,
} = useTable({
  apiFn: async pagination => {
    if (!search.value.startDate || !search.value.endDate || !search.value.departmentId) return

    const payload = {
      page: pagination?.current - 1,
      limit: pagination?.size,
      search: search.value
    }

    const { data: response } = await ReportService.report30(payload);

    return {
      data: {
        ...pagination,
        records: response.data?.list,
        total: response.data?.total
      }
    };
  },
  showTotal: true,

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
        return row?.laboratories?.map(item => item?.laboratoryServiceTypeName)?.join(', ')
      }
    },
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

  ]
});

watch(search.value, () => {
  pagination.onUpdatePage(1)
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

const reportColumns = [
  { title: 'initialRemaining', countKey: 'initialRemaining', amountKey: 'totalInitialAmount' },
  { title: 'incomeForThePeriod', countKey: 'incomeCount', amountKey: 'totalIncomeAmount' },
  { title: 'salesForThePeriod', countKey: 'expandableCount', amountKey: 'totalExpandableAmount' },
  { title: 'otherExpenses', countKey: 'writeOfCount', amountKey: 'totalWriteOfAmount' },
  { title: 'endingBalance', countKey: 'finalRemaining', amountKey: 'totalFinalAmount' }
]

const canLab = checkPermission('send-laboratory')

const report30Columns = () => [
  { type: 'index', title: $t('index'), width: 8 },
  { key: 'name', title: $t('name'), width: 35, align: 'left' },
  ...(canLab ? [{ key: 'price', title: $t('price'), width: 16, numeric: true }] : []),
  ...reportColumns.map(col => ({
    title: $t(col.title),
    children: [
      { key: col.countKey, title: $t('count'), width: 14, numeric: true },
      ...(canLab ? [{ key: col.amountKey, title: $t('summ'), width: 16, numeric: true }] : [])
    ]
  }))
]

const downloadExcel = async () => {
  if (exporting.value || !search.value.startDate || !search.value.endDate || !search.value.departmentId) return

  exporting.value = true

  const period = `${search.value.startDate || ''} - ${search.value.endDate || ''}`
  const departmentName = findNodeNameById(departmentList.value, search.value.departmentId)

  try {
    const payload = {
      page: 0,
      limit: 10000,
      search: search.value
    }

    const { data: response } = await ReportService.report30(payload)

    await exportToExcel({
      fileName: `${$t('report30')} ${period}`,
      sheetName: $t('report30'),
      title: $t('report30'),
      info: [
        { label: $t('department'), value: departmentName },
        { label: $t('period'), value: period }
      ],
      columns: report30Columns(),
      rows: response.data?.list || []
    })
  } catch (error) {
    console.log(error)
    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'))
  } finally {
    exporting.value = false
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
        <NTreeSelect class="col-span-12 md:col-span-4" :status="search?.departmentId ? '' : 'error'"
          :options="departmentList" v-model:value="search.departmentId" filterable clearable remote key-field="id"
          label-field="name" :placeholder="$t('department')" />
        <NDatePicker class="col-span-6 md:col-span-2" :status="search?.startDate ? '' : 'error'"
          v-model:formatted-value="search.startDate" v-maska="'##.##.####'" type="date" :actions="null"
          format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('startDate')" :first-day-of-week="0"
          clearable />
        <NDatePicker class="col-span-6 md:col-span-2" :status="search?.endDate ? '' : 'error'"
          v-model:formatted-value="search.endDate" v-maska="'##.##.####'" type="date" :actions="null"
          format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('endDate')" :first-day-of-week="0" clearable />
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('report30') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData" :add-button="false"
            :columnSetting="false" :download-excel="true" :download-loading="exporting" :download-disabled="!data?.length"
            @download="downloadExcel" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)] overflow-x-auto table-class rounded-md border border-gray-200">
        <n-table size="small" :bordered="false" :single-line="false">
          <thead>
            <tr>
              <th rowspan="2">{{ $t('index') }}</th>
              <th rowspan="2" class="!text-start">{{ $t('name') }}</th>
              <th v-if="$can('send-laboratory')" rowspan="2">{{ $t('price') }}</th>
              <th v-for="col in reportColumns" :key="col.title" :colspan="$can('send-laboratory') ? 2 : 1">
                {{ $t(col.title) }}
              </th>
            </tr>
            <tr>
              <template v-for="col in reportColumns" :key="col.title">
                <th>{{ $t('count') }}</th>
                <th v-if="$can('send-laboratory')">{{ $t('summ') }}</th>
              </template>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(item, index) in data" :key="item.id || index">
              <td>{{ index + 1 }}</td>
              <td class="min-w-[200px]">
                <div class="text-start">
                  {{ item?.name }}
                </div>
              </td>
              <td v-if="$can('send-laboratory')">{{ formatNumberWithSpaces(item?.price || 0) }}</td>

              <template v-for="col in reportColumns" :key="col.title">
                <td>{{ formatNumberWithSpaces(item?.[col.countKey] || 0) }}</td>
                <td v-if="$can('send-laboratory')">{{ formatNumberWithSpaces(item?.[col.amountKey] || 0) }}</td>
              </template>
            </tr>
          </tbody>
        </n-table>
      </div>

      <!-- <NDataTable size='small' :scroll-x="1000" :loading="loading" :columns="columns" :data="data"
          :row-key="row => row.id" :pagination="false" bordered :single-line="false" :checked-row-keys="checkedRowKeys"
          :row-props="getRowProps" @update:checked-row-keys="checkedRowKeys = $event" /> -->

      <div class="mt-20px flex justify-end">
        <NPagination v-model:page="mobilePagination.page" v-model:page-size="mobilePagination.pageSize"
          :item-count="mobilePagination.itemCount" :page-sizes="mobilePagination.pageSizes"
          :page-slot="mobilePagination.pageSlot" :show-size-picker="mobilePagination.showSizePicker"
          @update:page="mobilePagination.onUpdatePage" @update:page-size="mobilePagination.onUpdatePageSize" />
      </div>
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

table {

  th,
  td {
    text-align: center;
  }
}
</style>
