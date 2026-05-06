<script setup>
import { computed, h, onMounted, ref, watch } from 'vue';
import { ReportService } from '@/services/main/report.service';
import { DepartmentService } from '@/services/main/department.service';
import { useTable } from '@/hooks/common/table';
import { $t } from '@/locales';
import { PaymentTypeService } from "@/services/main/payment-type.service.js";
import { formatNumberWithSpaces, getSelectLabel } from "@/utils/helper.js";

const departmentList = ref([]);
const paymentList = ref([]);
const loading = ref(false)
const data = ref([])

const search = ref({
  endDate: null,
  startDate: null,
  departmentIds: []
});

const getData = async () => {
  try {
    loading.value = true

    const { data: response } = await ReportService.serviceSummaryByDepartments(search.value);

    data.value = response.data?.map((item) => ({
      ...item,
      payments: [...item?.payments, ...(item?.plasmaLab || [])]
    }))
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false
  }
}

watch(search.value, () => {
  getData()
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

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
};

onMounted(() => {
  getPaymentList();
  getDepartmentList();
});

</script>

<template>
  <NSpace vertical :size="16">
    <!-- <div class="min-h-500px flex-col-stretch gap-16px"> -->
    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-12 md:col-span-4">
          <NTreeSelect :options="departmentList" v-model:value="search.departmentIds" check-strategy="all" cascade
            checkable filterable clearable remote multiple key-field="id" label-field="name"
            :placeholder="$t('department')" />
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
          <p>{{ $t('serviceSummaryByDepartments') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData"
            :add-button="false" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)] overflow-x-auto table-class rounded-md border border-gray-200">
        <n-table size="small" :bordered="false" :single-line="false">
          <thead>
            <tr>
              <th rowspan="2">{{ $t('index') }}</th>
              <th rowspan="2" class="!text-start">{{ $t('department') }}</th>
              <th v-for="(value, key) in paymentList" :key="key">
                {{ getSelectLabel(value, 'name', true) }}
              </th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(item, index) in data" :key="item.id || index">
              <td>{{ index + 1 }}</td>
              <td class="min-w-[200px]">
                {{ item?.departmentName }}
              </td>
              <td v-for="(value, key) in paymentList" :key="key">
                {{formatNumberWithSpaces(
                  [...(item?.payments || []), ...(item?.plasmaLabPayments || [])]?.reduce((a, b) => a + (b?.paymentTypeId ===
                    value?.id ?
                    b?.value : 0), 0)
                )}}
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="2" class="text-center font-bold">{{ $t('total') }}</td>
              <td v-for="(value, key) in paymentList" :key="key" class="font-bold">
                {{formatNumberWithSpaces(
                  data?.reduce((a, b) => a + ([...(b?.payments || []), ...(b?.plasmaLabPayments || [])]?.reduce((a, b) => a +
                    (b?.paymentTypeId
                      === value?.id ? b?.value
                      : 0),
                    0)), 0)
                )}}
              </td>
            </tr>
          </tfoot>
        </n-table>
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
