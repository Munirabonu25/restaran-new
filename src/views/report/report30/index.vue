<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { ReportService } from '@/services/main/report.service';
import { DepartmentService } from '@/services/main/department.service';
import { useTable } from '@/hooks/common/table';
import StatusTag from '@/components/custom/status-tag.vue';
import { $t } from '@/locales';
import { NTag } from 'naive-ui';
import { formatNumberWithSpaces } from '@/utils/helper';

const departmentList = ref([])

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

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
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
          <NTreeSelect :status="search?.departmentId ? '' : 'error'" :options="departmentList"
            v-model:value="search.departmentId" filterable clearable remote key-field="id" label-field="name"
            :placeholder="$t('department')" />
        </div>
        <div class="col-span-6 md:col-span-4">
          <NDatePicker :status="search?.startDate ? '' : 'error'" v-model:formatted-value="search.startDate"
            v-maska="'##.##.####'" type="date" :actions="null" format="dd.MM.yyyy" value-format="dd.MM.yyyy"
            :placeholder="$t('startDate')" :first-day-of-week="0" clearable />
        </div>
        <div class="col-span-6 md:col-span-4">
          <NDatePicker :status="search?.endDate ? '' : 'error'" v-model:formatted-value="search.endDate"
            v-maska="'##.##.####'" type="date" :actions="null" format="dd.MM.yyyy" value-format="dd.MM.yyyy"
            :placeholder="$t('endDate')" :first-day-of-week="0" clearable />
        </div>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('report30') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData" :add-button="false"
            :columnSetting="false" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)] overflow-x-auto table-class rounded-md border border-gray-200">
        <n-table :bordered="false" :single-line="false">
          <thead>
            <tr>
              <th rowspan="2">{{ $t('index') }}</th>
              <th rowspan="2" class="!text-start">{{ $t('name') }}</th>
              <th rowspan="2">{{ $t('price') }}</th>
              <th colspan="2">{{ $t('initialRemaining') }}</th>
              <th colspan="2">{{ $t('incomeForThePeriod') }}</th>
              <th colspan="2">{{ $t('salesForThePeriod') }}</th>
              <th colspan="2">{{ $t('otherExpenses') }}</th>
              <th colspan="2">{{ $t('endingBalance') }}</th>
            </tr>
            <tr>
              <th>{{ $t('count') }}</th>
              <th>{{ $t('summ') }}</th>
              <th>{{ $t('count') }}</th>
              <th>{{ $t('summ') }}</th>
              <th>{{ $t('count') }}</th>
              <th>{{ $t('summ') }}</th>
              <th>{{ $t('count') }}</th>
              <th>{{ $t('summ') }}</th>
              <th>{{ $t('count') }}</th>
              <th>{{ $t('summ') }}</th>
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
              <td>{{ formatNumberWithSpaces(item?.price || 0) }}</td>

              <td>{{ formatNumberWithSpaces(item?.initialRemaining || 0) }}</td>
              <td>{{ formatNumberWithSpaces(item?.totalInitialAmount || 0) }}</td>

              <td>{{ formatNumberWithSpaces(item?.incomeCount || 0) }}</td>
              <td>{{ formatNumberWithSpaces(item?.totalIncomeAmount || 0) }}</td>

              <td>{{ formatNumberWithSpaces(item?.expandableCount || 0) }}</td>
              <td>{{ formatNumberWithSpaces(item?.totalExpandableAmount || 0) }}</td>

              <td>{{ formatNumberWithSpaces(item?.writeOfCount || 0) }}</td>
              <td>{{ formatNumberWithSpaces(item?.totalWriteOfAmount || 0) }}</td>

              <td>{{ formatNumberWithSpaces(item?.finalRemaining || 0) }}</td>
              <td>{{ formatNumberWithSpaces(item?.totalFinalAmount || 0) }}</td>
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
