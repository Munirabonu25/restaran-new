<script setup>
import { computed, h, onMounted, ref, watch } from 'vue';
import { ReportService } from '@/services/main/report.service';
import { DepartmentService } from '@/services/main/department.service';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import { PaymentTypeService } from "@/services/main/payment-type.service.js";
import ButtonIcon from "@/components/custom/button-icon.vue";
import { NTag } from "naive-ui";
import { ZetReportService } from "@/services/main/zet-report.service.js";
import { TokenService } from "@/services/token.service.js";
import XReport from "@/views/main/sale/modules/x-report.vue";
import { exportToExcel } from '@/utils/excel';
import { findNodeNameById } from '@/utils/helper';

const departmentList = ref([]);
const exporting = ref(false);

const search = ref({
  endDate: null,
  startDate: null,
  departmentId: null
});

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

    const { data: response } = await ReportService.byZetReport(payload);

    return {
      data: {
        ...pagination,
        records: response?.data?.list,
        total: response.data?.total
      }
    };
  },
  showTotal: true,
  apiParams: {
    current: 1,
    size: 50
  },
  columns: () => [
    {
      key: 'index',
      title: $t('index'),
      width: 64,
      render: (row, index) => {
        if (row.id === 'totals-row') return '';
        return index + 1;
      }
    },
    {
      key: 'cashBoxName',
      title: $t('department'),
      minWidth: 100,
    },
    {
      key: 'startDate',
      title: $t('startDate'),
      minWidth: 100,
    },
    {
      key: 'endDate',
      title: $t('endDate'),
      minWidth: 100,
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
            type: row?.open ? 'success' : 'error'
          },
          {
            default: () => row.open ? $t("notClosed") : $t("closed")
          }
        )
      }
    },
    {
      key: 'operate',
      title: $t('action'),
      align: 'center',
      render(row) {
        const viewBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:eye-bold-duotone',
          iconClass: '!text-info',
          tooltipContent: $t('viewBtn'),
          onClick: () => viewReport(row)
        });

        return [viewBtn];
      }
    }
  ]
});

const { checkedRowKeys } = useTableOperate(getData);

const zetColumns = () => [
  { type: 'index', title: $t('index'), width: 8 },
  { key: 'cashBoxName', title: $t('department'), width: 40 },
  { key: 'startDate', title: $t('startDate'), width: 20 },
  { key: 'endDate', title: $t('endDate'), width: 20 },
  { title: $t('status'), width: 18, value: row => (row?.open ? $t('notClosed') : $t('closed')) }
]

const downloadExcel = async () => {
  if (exporting.value || !data.value?.length) return

  exporting.value = true

  const period = `${search.value.startDate || ''} - ${search.value.endDate || ''}`
  const departmentName = findNodeNameById(departmentList.value, search.value.departmentId)
  const rows = data.value.filter(row => row?.id !== 'totals-row')

  try {
    await exportToExcel({
      fileName: `${$t('zetReport')} ${period}`,
      sheetName: $t('zetReport'),
      title: $t('zetReport'),
      info: [
        { label: $t('department'), value: departmentName },
        { label: $t('period'), value: period }
      ],
      columns: zetColumns(),
      rows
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

const isOpen = ref(false);
const xReportData = ref(null);

const openXReport = async (id) => {
  try {
    const { data: response } = await ZetReportService.get(id);

    // window.$message?.success(response?.message || $t('messages.closed'));

    xReportData.value = response?.data;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const viewReport = async report => {
  await openXReport(report.id);

  isOpen.value = true;
};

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

    departmentList.value = response?.data?.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

onMounted(() => {
  getDepartmentList();
});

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
          <p>{{ $t('zetReport') }}</p>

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

      <div class="mt-20px flex justify-end">
        <NPagination v-model:page="mobilePagination.page" v-model:page-size="mobilePagination.pageSize"
          :item-count="mobilePagination.itemCount" :page-sizes="mobilePagination.pageSizes"
          :page-slot="mobilePagination.pageSlot" :show-size-picker="mobilePagination.showSizePicker"
          @update:page="mobilePagination.onUpdatePage" @update:page-size="mobilePagination.onUpdatePageSize" />
      </div>

    </NCard>
    <!-- </div> -->
    <XReport :is-open="isOpen" :data="xReportData" @cancel="isOpen = false" />
  </NSpace>
</template>

<style lang="scss" scoped>
:deep(.el-card) {
  .ht50 {
    height: calc(100% - 50px);
  }
}
</style>
