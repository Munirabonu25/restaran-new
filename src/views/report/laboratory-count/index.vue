<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { ReportService } from '@/services/main/report.service';
import { DepartmentService } from '@/services/main/department.service';
import { $t } from '@/locales';
import { formatNumberWithSpaces } from '@/utils/helper';
import { exportToExcel } from '@/utils/excel';

const departmentList = ref([])
const loading = ref(false)
const exporting = ref(false)
const data = ref([])

const search = ref({
  endDate: null,
  startDate: null,
  departmentIds: []
})

const labColumns = () => [
  { type: 'index', title: $t('index'), width: 8 },
  { key: 'type', title: $t('type'), width: 18 },
  { key: 'name', title: $t('name'), width: 50 },
  { key: 'count', title: $t('count'), width: 14, numeric: true, summary: 'sum' }
]

const downloadExcel = async () => {
  if (exporting.value || !data.value?.length) return

  exporting.value = true

  const period = `${search.value.startDate || ''} - ${search.value.endDate || ''}`

  const groups = data.value.map(item => ({
    label: item?.departmentName || '',
    rows: [
      ...(item?.services || []).map(service => ({ type: $t('services'), name: service?.name, count: service?.count })),
      ...(item?.tests || []).map(test => ({ type: $t('tests'), name: test?.name, count: test?.count }))
    ]
  }))

  try {
    await exportToExcel({
      fileName: `${$t('laboratoryCount')} ${period}`,
      sheetName: $t('laboratoryCount'),
      title: $t('laboratoryCount'),
      info: [{ label: $t('period'), value: period }],
      columns: labColumns(),
      groups,
      totalLabel: $t('total')
    })
  } catch (error) {
    console.log(error)
    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'))
  } finally {
    exporting.value = false
  }
}

const getData = async () => {
  if (!search.value.startDate || !search.value.endDate || !search.value.departmentIds?.length) return

  try {
    loading.value = true

    const { data: response } = await ReportService.laboratoryCount(search.value)

    data.value = response.data
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
}

watch(search.value, () => {
  getData()
}, { deep: true })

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
        <NTreeSelect class="col-span-12 md:col-span-4" :status="search?.departmentIds?.length ? '' : 'error'"
          :options="departmentList" v-model:value="search.departmentIds" multiple filterable clearable remote
          key-field="id" label-field="name" :placeholder="$t('department')" />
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
          <p>{{ $t('laboratoryCount') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData" :add-button="false"
            :columnSetting="false" :download-excel="true" :download-loading="exporting" :download-disabled="!data?.length"
            @download="downloadExcel" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)] overflow-x-auto table-class rounded-md border border-gray-200">
        <n-table :bordered="false" :single-line="false" size="small">
          <thead>
            <tr>
              <th>{{ $t('type') }}</th>
              <th>{{ $t('index') }}</th>
              <th class="!text-start">{{ $t('name') }}</th>
              <th>{{ $t('count') }}</th>
            </tr>
          </thead>

          <tbody>
            <template v-for="(item, index) in data" :key="item.id || index">
              <tr>
                <td colspan="100" class="!text-start">
                  {{ item?.departmentName }}
                </td>
              </tr>
              <tr v-for="(service, serviceIndex) in item?.services" :key="service.id || serviceIndex">
                <td v-if="serviceIndex === 0" :rowspan="item?.services?.length">{{ $t('services') }}</td>
                <td>{{ serviceIndex + 1 }}</td>
                <td>
                  {{ service?.name }}
                </td>
                <td>{{ service?.count }}</td>
              </tr>
              <tr v-for="(test, testIndex) in item?.tests" :key="test.id || testIndex">
                <td v-if="testIndex === 0" :rowspan="item?.tests?.length">{{ $t('tests') }}</td>
                <td>{{ testIndex + 1 }}</td>
                <td>
                  {{ test?.name }}
                </td>
                <td>{{ test?.count }}</td>
              </tr>
            </template>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="3">{{ $t('total') }}</td>
              <td>{{data?.reduce((acc, item) => acc + item?.services?.reduce((acc, service) => acc + service?.count, 0)
                +
                item?.tests?.reduce((acc, test) => acc + test?.count, 0), 0) }}</td>
            </tr>
          </tfoot>
        </n-table>
      </div>

      <!-- <NDataTable size='small' :scroll-x="1000" :loading="loading" :columns="columns" :data="data"
          :row-key="row => row.id" :pagination="false" bordered :single-line="false" :checked-row-keys="checkedRowKeys"
          :row-props="getRowProps" @update:checked-row-keys="checkedRowKeys = $event" /> -->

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
