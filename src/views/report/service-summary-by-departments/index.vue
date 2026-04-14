<script setup>
import {computed, h, onMounted, ref, watch} from 'vue';
import { ReportService } from '@/services/main/report.service';
import { DepartmentService } from '@/services/main/department.service';
import { useTable } from '@/hooks/common/table';
import { $t } from '@/locales';
import {PaymentTypeService} from "@/services/main/payment-type.service.js";
import {getSelectLabel} from "@/utils/helper.js";

const departmentList = ref([]);
const paymentList = ref([]);

const search = ref({
  endDate: null,
  startDate: null,
  departmentIds: []
});

const processApiData = (apiResponse) => {
  // If no data → return empty array (no totals row)
  if (!apiResponse.length) return [];

  const dataWithIds = apiResponse.map((row, index) => ({
    ...row,
    id: `payment-${index}-${row.paymentDate}`
  }));

  // Calculate totals
  const totals = {
    id: 'totals-row',
    paymentDate: $t('total'), // or 'Итого:'
    payments: []
  };

  // Sum up all payments by paymentTypeId
  const paymentTotals = {};

  apiResponse.forEach(row => {
    row.payments?.forEach(payment => {
      if (!paymentTotals[payment.paymentTypeId]) {
        paymentTotals[payment.paymentTypeId] = {
          paymentTypeId: payment.paymentTypeId,
          value: 0,
          name: payment.name
        };
      }
      paymentTotals[payment.paymentTypeId].value += payment.value || 0;
    });
  });

  totals.payments = Object.values(paymentTotals);

  // Add totals row at the end
  dataWithIds.push(totals);

  return dataWithIds;
};

// 3. Helper function to format numbers
const formatNumber = (num) => {
  return new Intl.NumberFormat('ru-RU', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(num);
};

const getPaymentTitle = (id) => {
  const payment = paymentList.value.find(p => p.id === id);
  return getSelectLabel(payment, 'name', true );
};

const {
  columns,
  columnChecks,
  data,
  getData,
  loading,
} = useTable({
  apiFn: async () => {
    const payload = {
      search: search.value
    }

    const { data: response } = await ReportService.serviceSummaryByDepartments(search.value);

    return {
      data: {
        records: processApiData(response?.data),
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
      key: 'departmentName',
      title: $t('department'),
      minWidth: 100,
      render: (row) => {
        if (row.id === 'totals-row') {
          return $t('total'); // 'Итого:'
        }
        return row?.departmentName || '-';
      }
    },
    {
      key: 'cash',
      title: computed(() => getPaymentTitle(1)),
      minWidth: 100,
      render(row) {
        const cashPayment = row?.payments?.find(p => p.paymentTypeId === 1);
        return formatNumber(cashPayment?.value || 0);
      }
    },
    {
      key: 'terminal',
      title: computed(() => getPaymentTitle(3)),
      minWidth: 100,
      render(row) {
        const terminalPayment = row?.payments?.find(p => p.paymentTypeId === 3);
        return formatNumber(terminalPayment?.value || 0);
      }
    },
    {
      key: 'transfer',
      title: computed(() => getPaymentTitle(4)),
      minWidth: 100,
      render(row) {
        const transferPayment = row?.payments?.find(p => p.paymentTypeId === 4);
        return formatNumber(transferPayment?.value || 0);
      }
    },
  ]
});

// 5. Style the totals row
const getRowProps = (row) => {
  if (row.id === 'totals-row') {
    return {
      style: {
        fontWeight: 'bold',
        backgroundColor: '#f5f5f5',
        borderTop: '2px solid #d9d9d9'
      }
    };
  }
  return {};
};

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
          <NTreeSelect :options="departmentList" v-model:value="search.departmentIds" check-strategy="all" cascade checkable filterable clearable remote multiple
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
          <p>{{ $t('serviceSummaryByDepartments') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData"
                                :add-button="false" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)]">
        <NDataTable
          size='small'
          :scroll-x="1000"
          :max-height="500"
          :loading="loading"
          :columns="columns"
          :data="data"
          :row-key="row => row.id"
          :pagination="false"
          bordered
          :single-line="false"
          :checked-row-keys="checkedRowKeys"
          :row-props="getRowProps"
          @update:checked-row-keys="checkedRowKeys = $event"
        />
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
