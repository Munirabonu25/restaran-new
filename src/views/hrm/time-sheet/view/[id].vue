<script setup>
import { TimesheetService } from '@/services/main/timesheet.service'
import { useRoute, useRouter } from 'vue-router';
import { onMounted, ref } from 'vue';
import { $t } from '@/locales';

const router = useRouter()
const route = useRoute()

const data = ref()

const getData = async () => {
  try {
    const { data: response } = await TimesheetService.get(route?.params?.id);

    data.value = response.data
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const timesheetAccept = async () => {
  try {
    await TimesheetService.accept(route?.params?.id);

    getData()

    window.$message?.success($t(`messages.accept`));
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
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
        <n-table :single-line="false">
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
