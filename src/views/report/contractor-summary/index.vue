<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { ReportService } from '@/services/main/report.service';
import { DepartmentService } from '@/services/main/department.service';
import { useTable } from '@/hooks/common/table';
import StatusTag from '@/components/custom/status-tag.vue';
import { $t } from '@/locales';
import { NTag } from 'naive-ui';
import { formatNumberWithSpaces } from '@/utils/helper';
import { exportToExcel } from '@/utils/excel';
import ButtonIcon from '@/components/custom/button-icon.vue';

const departmentList = ref([])
const exporting = ref(false)

const search = ref({
  endDate: null,
  startDate: null,
  departmentId: null
})

const candidateColumns = () => [
  { type: 'index', title: $t('index'), width: 8 },
  {
    title: $t('fullName'),
    width: 35,
    value: item => `${item?.lastName || ''} ${item?.firstName || ''} ${item?.parentName || ''}`.trim()
  },
  { key: 'serviceTypeName', title: $t('serviceName'), width: 35 },
  {
    title: $t('status'),
    width: 22,
    value: item => (item?.medicalExaminationStatus ? $t(item.medicalExaminationStatus) : '')
  },
  { key: 'servicePrice', title: $t('servicePrice'), width: 18, numeric: true, summary: 'sum' },
  { key: 'afterServiceDiscountPrice', title: $t('totalAmount'), width: 18, numeric: true, summary: 'sum' }
]

const downloadContractorExcel = async row => {
  if (exporting.value) return

  exporting.value = true

  const { startDate, endDate } = search.value
  const contractorId = row?.contractorId ?? row?.id
  const contractorName = row?.contractorName
  const period = `${startDate || ''} - ${endDate || ''}`

  try {
    const { data: response } = await ReportService.contractorCandidates({ contractorId, startDate, endDate })

    await exportToExcel({
      fileName: `${contractorName || $t('contractorSummary')} ${period}`,
      sheetName: $t('contractorSummary'),
      title: contractorName || '',
      info: [
        { label: $t('inn'), value: row?.inn },
        { label: $t('period'), value: period },

      ],
      columns: candidateColumns(),
      rows: response?.data,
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

    const { data: response } = await ReportService.contractorSummary(search.value);

    return {
      data: {
        ...pagination,
        records: response.data,
        total: response.data?.total
      }
    };
  },
  showTotal: true,

  columns: () => [
    { key: 'index', title: $t('index'), width: 64 },
    { key: 'contractorName', title: $t('name'), minWidth: 100 },
    { key: 'inn', title: $t('inn'), minWidth: 100 },
    { key: 'candidateCount', title: $t('candidateCount'), minWidth: 100 },
    { key: 'totalAmount', title: $t('totalAmount'), minWidth: 100,
      render(row) {
        return formatNumberWithSpaces(`${row?.totalAmount}`)
      }
    },
    {
      key: 'operate',
      title: $t('action'),
      align: 'center',
      render(row) {
        const downloadExcel = h(ButtonIcon, {
          size: 'small',
          icon: 'vscode-icons:file-type-excel2',
          iconClass: '!text-info',
          tooltipContent: $t('downloadExcel'),
          // loading: exporting.value,
          onClick: () => downloadContractorExcel(row)
        });

        return h('div', { class: 'flex items-center justify-center gap-2' }, [downloadExcel].filter(Boolean));
      }
    }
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
          <p>{{ $t('contractorSummary') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData" :add-button="false"
            :columnSetting="false" />
        </div>
      </template>

     <NDataTable size='small' :scroll-x="1000" :loading="loading" :columns="columns" :max-height="600" :data="data"
          :row-key="row => row.id" :pagination="false" bordered :single-line="false" :checked-row-keys="checkedRowKeys"
          :row-props="getRowProps" @update:checked-row-keys="checkedRowKeys = $event" />

<!--      <div class="mt-20px flex justify-end">-->
<!--        <NPagination v-model:page="mobilePagination.page" v-model:page-size="mobilePagination.pageSize"-->
<!--          :item-count="mobilePagination.itemCount" :page-sizes="mobilePagination.pageSizes"-->
<!--          :page-slot="mobilePagination.pageSlot" :show-size-picker="mobilePagination.showSizePicker"-->
<!--          @update:page="mobilePagination.onUpdatePage" @update:page-size="mobilePagination.onUpdatePageSize" />-->
<!--      </div>-->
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
