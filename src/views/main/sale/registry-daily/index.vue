<script setup>
import { h, onMounted, ref, watch, computed } from 'vue';
import { ReportService } from '@/services/main/report.service';
import { PaymentTypeService } from "@/services/main/payment-type.service.js";
import { DepartmentService } from '@/services/main/department.service';
import { useTable } from '@/hooks/common/table';
import StatusTag from '@/components/custom/status-tag.vue';
import { getSelectLabel, formatNumberWithSpaces } from "@/utils/helper.js";
import { TokenService } from '@/services/token.service';
import { $t } from '@/locales';
import ExcelJS from 'exceljs';
import { NTag } from 'naive-ui';

const cashBox = ref(JSON.parse(TokenService.getCashBox()))

const departmentList = ref([])
const paymentList = ref([])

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
      search: {
        ...search.value,
        departmentId: cashBox.value?.departmentId
      }
    }

    const { data: response } = await ReportService.registryDaily(payload);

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

    { key: 'departmentName', title: $t('departmentName'), minWidth: 100 },
    { key: 'serviceTypeName', title: $t('serviceName'), minWidth: 100 },
    { key: 'amount', title: $t('amount'), minWidth: 100 },
  ]
});

const computedData = computed(() => paymentList.value.map(payment => ({ ...payment, children: data.value?.filter(item => item?.paymentTypeId === payment?.id) })))

watch(search.value, () => {
  getData()
})

const downloadExcel = async () => {
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet($t('registryDaily'))

  /* ================= TITLE ================= */
  worksheet.addRow([`${$t('registryDaily')}: ${formatNumberWithSpaces(data.value?.reduce((a, b) => a + (b?.amount || 0), 0))}`])
  worksheet.mergeCells('A1:D1')

  const titleRow = worksheet.getRow(1)
  titleRow.font = { bold: true, size: 14 }
  titleRow.alignment = { horizontal: 'center', vertical: 'middle' }
  titleRow.height = 30

  worksheet.addRow([])

  /* ================= HEADER ================= */
  const headers = [
    $t('index'),
    $t('fullName'),
    $t('time'),
    $t('serviceName'),
    $t('amount')
  ]

  worksheet.addRow(headers)
  worksheet.getRow(3).font = { bold: true }

  /* ================= DATA ================= */
  computedData.value.forEach(group => {
    // 🔹 GROUP TITLE
    const groupRow = worksheet.addRow([
      getSelectLabel(group, 'name', true)
    ])

    const rowNumber = groupRow.number
    worksheet.mergeCells(`A${rowNumber}:D${rowNumber}`)
    groupRow.font = { bold: true }
    groupRow.alignment = { vertical: 'middle' }

    if (group.children?.length) {
      let total = 0

      group.children.forEach((item, index) => {
        total += item?.amount || 0

        worksheet.addRow([
          index + 1,
          `${item?.candidateLastName || ''} ${item?.candidateFirstName || ''} ${item?.candidateParentName || ''}`,
          item?.paymentDate,
          item?.serviceTypeName || '',
          item?.amount || 0
        ])
      })

      // 🔹 TOTAL ROW
      const totalRow = worksheet.addRow([
        '',
        '',
        '',
        $t('total'),
        total
      ])

      totalRow.font = { bold: true }
    } else {
      const noDataRow = worksheet.addRow([$t('noData')])
      worksheet.mergeCells(`A${noDataRow.number}:D${noDataRow.number}`)
      noDataRow.alignment = { horizontal: 'center' }
    }

    worksheet.addRow([]) // space between groups
  })

  /* ================= COLUMN WIDTH ================= */
  worksheet.columns = [
    { width: 8 },   // index
    { width: 35 },  // department
    { width: 35 },  // service
    { width: 20 }   // amount
  ]

  /* ================= EXPORT ================= */
  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  })

  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${$t('report')}.xlsx`
  link.click()
  URL.revokeObjectURL(link.href)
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

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
}

const getPaymentList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: ''
      }
    }

    const { data: response } = await PaymentTypeService.list(payload);

    paymentList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
};

onMounted(() => {
  getPaymentList()
  getDepartmentList()
})

</script>

<template>
  <NSpace vertical :size="16">
    <!-- <div class="min-h-500px flex-col-stretch gap-16px"> -->
    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <!-- <div class="col-span-12 md:col-span-4">
          <NTreeSelect :options="departmentList" v-model:value="search.departmentId" filterable clearable remote
            key-field="id" label-field="name" :placeholder="$t('department')" />
        </div> -->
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
        <div class="col-span-12 md:col-span-4">
          <NInput :placeholder="$t('search')" v-model:value="search.value" clearable />
        </div>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('registryDaily') }}: {{formatNumberWithSpaces(data?.reduce((a, b) => a + (b?.amount || 0), 0))}}
          </p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData"
            :add-button="false">
            <template #prefix>
              <NButton size="small" type="success" @click="downloadExcel">
                <template #icon>
                  <icon-vscode-icons-file-type-excel class="text-icon" />
                </template>
                {{ $t('downloadExcel') }}
              </NButton>
            </template>
          </TableHeaderOperation>
        </div>
      </template>

      <div class="h-[calc(100%-50px)] overflow-x-auto table-class rounded-md border border-gray-200">
        <n-table :bordered="false" :single-line="false">
          <thead>
            <tr>
              <th>{{ $t('index') }}</th>
              <th>{{ $t('fullName') }}</th>
              <th>{{ $t('time') }}</th>
              <th>{{ $t('serviceName') }}</th>
              <th>{{ $t('amount') }}</th>
            </tr>
          </thead>

          <tbody>
            <template v-for="(value, key) in computedData" :key="index">
              <tr>
                <td colspan="100" class="font-semibold">{{ getSelectLabel(value, 'name', true) }}</td>
              </tr>
              <template v-if="value.children?.length">
                <tr v-for="(item, index) in value.children" :key="item.id || index">
                  <td>{{ index + 1 }}</td>
                  <td>
                    {{ item?.candidateLastName }}
                    {{ item?.candidateFirstName }}
                    {{ item?.candidateParentName }}
                  </td>
                  <td>{{ item?.paymentDate }}</td>
                  <td>{{ item?.serviceTypeName }}</td>
                  <td>{{ formatNumberWithSpaces(item?.amount) }}</td>
                </tr>
                <tr>
                  <td colspan="4" class="text-center font-semibold">{{ $t('total') }}</td>
                  <td class="font-semibold">
                    {{formatNumberWithSpaces(value.children.reduce((sum, current) => sum + (current?.amount || 0), 0))}}
                  </td>
                </tr>
              </template>
              <tr v-else>
                <td colspan="100" class="text-center">{{ $t('noData') }}</td>
              </tr>
            </template>
          </tbody>
        </n-table>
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
