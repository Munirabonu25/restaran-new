<script setup>
import { TimesheetService } from '@/services/main/timesheet.service'
import { useRoute, useRouter } from 'vue-router';
import { onMounted, ref } from 'vue';
import { $t } from '@/locales';
import ExcelJS from 'exceljs';

const router = useRouter()
const route = useRoute()

const data = ref()
const loading = ref(false)

const getData = async () => {
  try {
    loading.value = true
    const { data: response } = await TimesheetService.get(route?.params?.id);

    data.value = response.data
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
}

const timesheetAccept = async () => {
  try {
    loading.value = true
    await TimesheetService.accept(route?.params?.id);

    getData()

    window.$message?.success($t(`messages.accept`));
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
}

const cancel = () => {
  router.back()
}

const printPage = () => {
  window.print()
}

const confirmAction = () => {
  window.$dialog?.info({
    title: $t('confirmation'),
    content: $t('areYouSure'),
    positiveText: $t('confirm'),
    negativeText: $t('cancel'),
    onPositiveClick: () => {
      timesheetAccept()
    }
  });
}

onMounted(() => {
  getData()
})

const downloadExcel = async () => {
  const workbook = new ExcelJS.Workbook()
  const worksheet = workbook.addWorksheet($t('timeSheet') || 'Time Sheet')

  /* ================= TITLE ================= */
  worksheet.addRow([
    `${$t('date')}: ${data.value?.month}.${data.value?.year}`
  ])
  worksheet.addRow([
    `${$t('department')}: ${data.value?.departmentName}`
  ])
  worksheet.addRow([
    `${$t('totalWorkingDays')}: ${data.value?.totalWorkingDays}`
  ])
  worksheet.addRow([])

  const titleRow1 = worksheet.getRow(1)
  titleRow1.font = { bold: true, size: 12 }
  const titleRow2 = worksheet.getRow(2)
  titleRow2.font = { bold: true, size: 12 }
  const titleRow3 = worksheet.getRow(3)
  titleRow3.font = { bold: true, size: 12 }

  /* ================= HEADER ================= */
  worksheet.addRow([
    '№',
    $t('employee'),
    $t('workedDays'),
    $t('notWorkedDays'),
    $t('annualLeave'),
    $t('studyLeave'),
    $t('sickLeave'),
    $t('unexcusedAbsence')
  ])

  const headerRow = worksheet.getRow(5)
  headerRow.font = { bold: true }

  /* ================= DATA ================= */
  if (data.value?.timesheetRecords?.length) {
    data.value.timesheetRecords.forEach((item, index) => {
      const notWorkedDays = (item.annualLeave || 0) + (item.studyLeave || 0) + (item.sickLeave || 0) + (item.unexcusedAbsence || 0)

      worksheet.addRow([
        index + 1,
        `${item?.employee?.lastName || ''} ${item?.employee?.firstName || ''} ${item?.employee?.parentName || ''}`,
        item?.workedDays || 0,
        notWorkedDays,
        item?.annualLeave || 0,
        item?.studyLeave || 0,
        item?.sickLeave || 0,
        item?.unexcusedAbsence || 0
      ])
    })
  } else {
    const noDataRow = worksheet.addRow([$t('noData')])
    worksheet.mergeCells(`A${noDataRow.number}:H${noDataRow.number}`)
    noDataRow.alignment = { horizontal: 'center' }
  }

  /* ================= COLUMN WIDTH ================= */
  worksheet.columns = [
    { width: 8 },   // index
    { width: 40 },  // employee
    { width: 15 },  // workedDays
    { width: 15 },  // notWorkedDays
    { width: 15 },  // annualLeave
    { width: 15 },  // studyLeave
    { width: 15 },  // sickLeave
    { width: 15 }   // unexcusedAbsence
  ]

  /* ================= EXPORT ================= */
  const buffer = await workbook.xlsx.writeBuffer()
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  })

  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = `${$t('timeSheet') || 'Time Sheet'}.xlsx`
  link.click()
  URL.revokeObjectURL(link.href)
}
</script>

<template>
  <div class="p-4">
    <div class="print-area">
      <div class="flex flex-col font-semibold">
        <div class="flex flex-row gap-2">
          <span>{{ $t('date') }}:</span>
          <span>{{ `${data?.month}.${data?.year}` }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('department') }}:</span>
          <span>{{ data?.departmentName }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('totalWorkingDays') }}:</span>
          <span>{{ data?.totalWorkingDays }}</span>
        </div>
      </div>

      <div class="intro-y my-4">
        <n-table :single-line="false" size="small">
          <thead>
            <tr>
              <th>№</th>
              <th>{{ $t('employee') }}</th>
              <th>{{ $t('workedDays') }}</th>
              <th>{{ $t('notWorkedDays') }}</th>
              <th>{{ $t('annualLeave') }}</th>
              <th>{{ $t('studyLeave') }}</th>
              <th>{{ $t('sickLeave') }}</th>
              <th>{{ $t('unexcusedAbsence') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in data?.timesheetRecords" :key="index">
              <td>{{ index + 1 }}</td>
              <td>
                {{ item?.employee?.lastName || '' }}
                {{ item?.employee?.firstName || '' }}
                {{ item?.employee?.parentName || '' }}
              </td>
              <td>
                {{ item?.workedDays }}
              </td>
              <td>
                {{ (item.annualLeave || 0) + (item.studyLeave || 0) + (item.sickLeave || 0) + (item.unexcusedAbsence || 0) }}
              </td>
              <td>
                {{ item?.annualLeave }}
              </td>
              <td>
                {{ item?.studyLeave }}
              </td>
              <td>
                {{ item?.sickLeave }}
              </td>
              <td>
                {{ item?.unexcusedAbsence }}
              </td>
            </tr>
          </tbody>
        </n-table>
      </div>
    </div>

    <NCard class="card-wrapper no-print">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton size="medium" type="success" :loading="loading" @click="downloadExcel">
          <template #icon>
            <icon-vscode-icons-file-type-excel class="text-icon" />
          </template>
          {{ $t('downloadExcel') }}
        </NButton>
        <!-- <NButton size="medium" type="info" :loading="loading" @click="printPage">
          {{ $t('print') }}
        </NButton> -->
        <NButton v-if="data?.timesheetStatus === 'READY' && $can('accept timesheet')" :disabled="isDisabled"
          size="medium" type="primary" :loading="loading" @click="confirmAction">
          {{ $t('accept') }}
        </NButton>
      </div>
    </NCard>
  </div>
</template>
