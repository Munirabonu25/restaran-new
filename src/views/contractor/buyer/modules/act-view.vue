<script setup>
import { h, ref, watch } from 'vue';
import { ContractorService } from '@/services/main/contractor.service';
import { useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import { formatNumberWithSpaces } from '@/utils/helper';
import ExcelJS from 'exceljs';

const props = defineProps({
  contractor: {
    type: Object
  },
});

const loading = ref(false);
const data = ref([])

const search = ref({
  endDate: null,
  startDate: null,
  contractorId: +props.contractor?.id || null
})

const getData = async () => {
  if (!search.value.startDate || !search.value.endDate) return

  try {
    loading.value = true

    const payload = {
      ...search.value
    }

    const { data: response } = await ContractorService.reconciliationActView(payload);

    data.value = response.data;
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false
  }
}

const downloadExcel = async () => {
  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(props?.contractor?.name);

  /* ================= FIRST TABLE: SUMMARIES ================= */
  worksheet.addRow([$t('act-view')]);
  worksheet.mergeCells('A1:E1');
  const titleRow = worksheet.getRow(1);
  titleRow.font = { bold: true, size: 14 };
  titleRow.alignment = { horizontal: 'center', vertical: 'middle' };
  titleRow.height = 30;

  worksheet.addRow([]);

  worksheet.addRow([
    $t('index'),
    $t('serviceName'),
    $t('count'),
    $t('price'),
    $t('total')
  ]);
  worksheet.getRow(3).font = { bold: true };

  let sumCount = 0;
  let sumPrice = 0;
  let sumTotal1 = 0;

  if (data.value?.summaries?.length) {
    data.value.summaries.forEach((item, index) => {
      sumCount += item.count || 0;
      sumPrice += item.price || 0;
      sumTotal1 += item.total || 0;

      worksheet.addRow([
        index + 1,
        item?.serviceName || '',
        item?.count || 0,
        item?.price || 0,
        item?.total || 0
      ]);
    });

    const totalRow = worksheet.addRow([
      '',
      $t('total'),
      sumCount,
      sumPrice,
      sumTotal1
    ]);
    totalRow.font = { bold: true };
  } else {
    const noDataRow = worksheet.addRow([$t('noData')]);
    worksheet.mergeCells(`A${noDataRow.number}:E${noDataRow.number}`);
    noDataRow.alignment = { horizontal: 'center' };
  }

  /* ================= SECOND TABLE: DETAILS ================= */
  worksheet.addRow([]);
  worksheet.addRow([]);

  const titleRow2Index = worksheet.lastRow.number + 1;
  const secondaryTitleRow = worksheet.addRow([$t('details')]);
  worksheet.mergeCells(`A${titleRow2Index}:D${titleRow2Index}`);
  secondaryTitleRow.font = { bold: true, size: 14 };
  secondaryTitleRow.alignment = { horizontal: 'center', vertical: 'middle' };
  secondaryTitleRow.height = 30;

  worksheet.addRow([]);

  worksheet.addRow([
    $t('index'),
    $t('fullName'),
    $t('serviceType'),
    $t('total')
  ]);
  worksheet.getRow(worksheet.lastRow.number).font = { bold: true };

  let sumTotal2 = 0;

  if (data.value?.details?.length) {
    data.value.details.forEach((item, index) => {
      sumTotal2 += item.total || 0;

      worksheet.addRow([
        index + 1,
        item?.fullName || '',
        item?.serviceTypeName || '',
        item?.total || 0
      ]);
    });

    const totalRow2 = worksheet.addRow([
      '',
      '',
      $t('total'),
      sumTotal2
    ]);
    totalRow2.font = { bold: true };
  } else {
    const noDataRow2 = worksheet.addRow([$t('noData')]);
    worksheet.mergeCells(`A${noDataRow2.number}:D${noDataRow2.number}`);
    noDataRow2.alignment = { horizontal: 'center' };
  }

  /* ================= COLUMN WIDTHS ================= */
  worksheet.columns = [
    { width: 8 },   // index
    { width: 45 },  // serviceName / fullName
    { width: 20 },  // count / serviceType
    { width: 25 },  // price / total
    { width: 25 }   // total
  ];

  /* ================= EXPORT ================= */
  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });

  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${props?.contractor?.name}.xlsx`;
  link.click();
  URL.revokeObjectURL(link.href);
}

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
            clearable :status="search.startDate ? '' : 'error'" />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NDatePicker v-model:formatted-value="search.endDate" v-maska="'##.##.####'" type="date" :actions="null"
            format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('endDate')" :first-day-of-week="0" clearable
            :status="search.endDate ? '' : 'error'" />
        </div>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('act-view') }}</p>

          <NButton size="small" type="success" @click="downloadExcel">
            <template #icon>
              <icon-vscode-icons-file-type-excel class="text-icon" />
            </template>
            {{ $t('downloadExcel') }}
          </NButton>
        </div>
      </template>

      <div class="h-[calc(100%-50px)] overflow-x-auto table-class rounded-md border border-gray-200">
        <n-table :bordered="false" :single-line="false" size="small">
          <thead>
            <tr>
              <th>{{ $t('index') }}</th>
              <th>{{ $t('serviceName') }}</th>
              <th>{{ $t('count') }}</th>
              <th>{{ $t('price') }}</th>
              <th>{{ $t('total') }}</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(item, index) in data?.summaries" :key="item.id || index">
              <td>{{ index + 1 }}</td>
              <td>{{ item?.serviceName }}</td>
              <td>{{ formatNumberWithSpaces(item?.count) }}</td>
              <td>{{ formatNumberWithSpaces(item?.price) }}</td>
              <td>{{ formatNumberWithSpaces(item?.total) }}</td>
            </tr>
          </tbody>

          <tfoot>
            <tr>
              <td colspan="2" class="text-right font-bold">{{ $t('total') }}</td>
              <td class="font-bold">{{formatNumberWithSpaces(data?.summaries?.reduce((a, b) => a + (b?.count || 0), 0))
                }}
              </td>
              <td class="font-bold">{{formatNumberWithSpaces(data?.summaries?.reduce((a, b) => a + (b?.price || 0), 0))
                }}
              </td>
              <td class="font-bold">{{formatNumberWithSpaces(data?.summaries?.reduce((a, b) => a + (b?.total || 0), 0))
                }}
              </td>
            </tr>
          </tfoot>
        </n-table>

        <!-- <NDataTable size='small' :scroll-x="1000" :loading="loading" :columns="columns" :data="data"
          :row-key="row => row.id" :pagination="false" bordered :single-line="false" /> -->
      </div>

      <div class="h-[calc(100%-50px)] overflow-x-auto table-class rounded-md border border-gray-200 mt-6">
        <n-table :bordered="false" :single-line="false" size="small">
          <thead>
            <tr>
              <th>{{ $t('index') }}</th>
              <th>{{ $t('fullName') }}</th>
              <th>{{ $t('serviceType') }}</th>
              <th>{{ $t('total') }}</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(item, index) in data?.details" :key="item.id || index">
              <td>{{ index + 1 }}</td>
              <td>{{ item?.fullName }}</td>
              <td>{{ item?.serviceTypeName }}</td>
              <td>{{ formatNumberWithSpaces(item?.total) }}</td>
            </tr>
          </tbody>

          <tfoot>
            <tr>
              <td colspan="3" class="text-right font-bold">{{ $t('total') }}</td>
              <td class="font-bold">{{formatNumberWithSpaces(data?.details?.reduce((a, b) => a + (b?.total || 0), 0))}}
              </td>
            </tr>
          </tfoot>
        </n-table>

        <!-- <NDataTable size='small' :scroll-x="1000" :loading="loading" :columns="columns" :data="data"
          :row-key="row => row.id" :pagination="false" bordered :single-line="false" /> -->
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
</style>
