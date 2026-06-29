<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { helpers, required, requiredIf } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { DepartmentService } from '@/services/main/department.service';
import { TimesheetService } from '@/services/main/timesheet.service';
import { EmployeeService } from '@/services/main/employee.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { useRoute, useRouter } from 'vue-router';
import { disableFutureDates, getSelectLabel } from '@/utils/helper';

const router = useRouter()
const route = useRoute()

const genderList = [{ id: 'MALE', name: 'MALE' }, { id: 'FEMALE', name: 'FEMALE' }]
const departmentList = ref([]);
const loading = ref(false);

const initialValue = {
  id: '',
  date: null,
  departmentId: null,
  totalWorkingDays: '',
  timesheetStatus: 'SUSPENDED',
  timesheetRecords: [
    // {
    //   workedDays: '',
    //   employeeId: null,
    //   annualLeave: '',
    //   studyLeave: '',
    //   sickLeave: '',
    //   unexcusedAbsence: '',
    // }
  ],
};

const form = ref(jsonClone(initialValue));

const rules = {
  date: { required },
  departmentId: { required },
  timesheetStatus: { required },
  totalWorkingDays: { required },
  timesheetRecords: {
    $each: helpers.forEach({
      sickLeave: { required },
      employeeId: { required },
      studyLeave: { required },
      annualLeave: { required },
      unexcusedAbsence: { required },
    })
  },
};

const v$ = useVuelidate(rules, form, { $scope: false });

const validate = async () => {
  return await v$.value.$validate();
};

const setDefault = () => {
  form.value = jsonClone(initialValue);

  v$.value.$reset();
};

const cancel = () => {
  setDefault();

  router.push('/user-management/time-sheet')
};

const save = async (status) => {
  if (await validate()) {
    try {
      loading.value = true;

      const payload = {
        ...form.value,

        timesheetStatus: status,
        year: form.value?.date?.slice(3),
        month: form.value?.date?.slice(0, 2),

        timesheetRecords: form.value.timesheetRecords.map(item => ({
          ...item,
          workedDays: form.value.totalWorkingDays - (item.annualLeave || 0) - (item.studyLeave || 0) - (item.sickLeave || 0) - (item.unexcusedAbsence || 0),
        }))
      }

      await TimesheetService.create(payload);

      window.$message?.success($t(`messages.${route.params?.id ? 'update' : 'create'}`));

      cancel();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);

      window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
    } finally {
      loading.value = false;
    }
  }
};

const getUpdatingItem = async id => {
  try {
    loading.value = true

    const { data: response } = await TimesheetService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id;
    form.value.departmentId = updateItem?.departmentId || null;
    form.value.totalWorkingDays = updateItem?.totalWorkingDays || '';
    form.value.timesheetStatus = updateItem?.timesheetStatus || 'SUSPENDED';
    form.value.date = (updateItem?.month < 10 ? '0' + updateItem?.month : updateItem?.month) + '.' + updateItem?.year;
    form.value.timesheetRecords = updateItem?.timesheetRecords?.map(item => ({ ...item, employeeId: item?.employee?.id })) || [];
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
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

    departmentList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const getEmployeeList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: '',
        departmentId: form.value.departmentId
      }
    }

    const { data: response } = await EmployeeService.list(payload);

    form.value.timesheetRecords = response.data.list?.map(item => ({
      employee: item,
      workedDays: '',
      employeeId: item?.id,
      annualLeave: '',
      studyLeave: '',
      sickLeave: '',
      unexcusedAbsence: '',
    }));
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

watch(() => form.value.departmentId, () => {
  if (!route.params?.id) getEmployeeList()
})

onMounted(() => {
  setDefault();

  if (route.params?.id) {
    getUpdatingItem(route.params?.id);
  }

  getDepartmentList();
})
</script>

<template>
  <NSpace vertical :size="16">
    <NCard class="card-wrapper">
      <template #header>
        <div class="flex items-center justify-between">
          {{ route.params?.id ? $t('timesheet.update-title') : $t('timesheet.create-title') }}
        </div>
      </template>

      <div class="grid grid-cols-12 gap-2">
        <CMonthPicker v-model:value="form.date" :schema="v$.date" :label="$t('date')" clearable
          class="col-span-12 md:col-span-4" month-format="MMM" :disabled="loading || route.params?.id" />
        <CTreeSelect v-model:value="form.departmentId" :disabled="loading || route.params?.id"
          class="col-span-12 md:col-span-4" :label="$t('department')" :options="departmentList"
          :schema="v$.departmentId" :render-label="item => getSelectLabel(item, 'name')" value-field="id" />
        <CInput v-model:value="form.totalWorkingDays" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('totalWorkingDays')" :schema="v$.totalWorkingDays" />
      </div>
    </NCard>

    <NCard class="card-wrapper">
      <div class="overflow-x-auto">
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
            <tr v-for="(item, index) in form.timesheetRecords" :key="index">
              <td>{{ index + 1 }}</td>
              <td>
                {{ item?.employee?.lastName || '' }}
                {{ item?.employee?.firstName || '' }}
                {{ item?.employee?.parentName || '' }}
              </td>
              <td class="text-center">
                {{ form.totalWorkingDays - (item.annualLeave || 0) - (item.studyLeave || 0) - (item.sickLeave || 0) - (item.unexcusedAbsence || 0) }}
              </td>
              <td class="text-center">
                {{ (item.annualLeave || 0) + (item.studyLeave || 0) + (item.sickLeave || 0) + (item.unexcusedAbsence || 0) }}
              </td>
              <td class="min-w-[100px]">
                <CInputNumber v-model:value="item.annualLeave" :disabled="loading"
                  :placeholder="$t('annualLeave')"
                  :schema="v$.timesheetRecords.$each.$response.$data[index].annualLeave" :error-text="false" />
              </td>
              <td class="min-w-[100px]">
                <CInputNumber v-model:value="item.studyLeave" :disabled="loading"
                  :placeholder="$t('studyLeave')"
                  :schema="v$.timesheetRecords.$each.$response.$data[index].studyLeave" :error-text="false" />
              </td>
              <td class="min-w-[100px]">
                <CInputNumber v-model:value="item.sickLeave" :disabled="loading"
                  :placeholder="$t('sickLeave')"
                  :schema="v$.timesheetRecords.$each.$response.$data[index].sickLeave" :error-text="false" />
              </td>
              <td class="min-w-[100px]">
                <CInputNumber v-model:value="item.unexcusedAbsence" :disabled="loading"
                  :placeholder="$t('unexcusedAbsence')"
                  :schema="v$.timesheetRecords.$each.$response.$data[index].unexcusedAbsence" :error-text="false" />
              </td>
            </tr>
          </tbody>
        </n-table>
      </div>
    </NCard>

    <NCard class="card-wrapper">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton size="medium" type="warning" :loading="loading" @click="save('SUSPENDED')">
          {{ $t('save') }}
        </NButton>
        <NButton size="medium" type="primary" :loading="loading" @click="save('READY')">
          {{ $t('saveAndExit') }}
        </NButton>
      </div>
    </NCard>
  </NSpace>
</template>
