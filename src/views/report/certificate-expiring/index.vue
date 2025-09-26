<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { DepartmentService } from '@/services/main/department.service';
import { ReportService } from '@/services/main/report.service';
import { ContractorService } from '@/services/main/contractor.service';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import { useRouter } from 'vue-router';

const router = useRouter()

const activeTab = ref('expiring')
const departmentList = ref([])
const contractorList = ref([]);

const search = ref({
  value: '',
  departmentId: null,
})

const {
  columns,
  columnChecks,
  data,
  getData,
  loading,
  mobilePagination,
  pagination
} = useTable({
  apiFn: async pagination => {
    const payload = {
      page: pagination?.current - 1,
      limit: pagination?.size,
      search: search.value
    }

    const { data: response } = await ReportService[activeTab.value === 'expiring' ? 'certificateExpiring' : 'certificateExpired'](payload);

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
    size: 10
  },
  columns: () => [
    { key: 'index', title: $t('index'), width: 64 },
    { key: 'certificateCreatedDate', title: $t('certificateCreatedDate'), minWidth: 100 },
    { key: 'certificateExpireDate', title: $t('certificateExpireDate'), minWidth: 100 },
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
      key: 'operate',
      title: $t('action'),
      align: 'center',
      render(row) {
        const viewBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:eye-bold-duotone',
          iconClass: '!text-info',
          tooltipContent: $t('viewBtn'),
          onClick: () => viewItem(row)
        });

        return [viewBtn];
      }
    }
  ]
});

watch(search.value, () => {
  getData()
})

watch(activeTab, () => {
  pagination.onUpdatePage(1)
})

const viewItem = (item) => {
  router.push(`/main/candidate-certificate/view/${item?.id}`)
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

const getContractorList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: '',
        contractorType: 'SUPPLIER'
      }
    }

    const { data: response } = await ContractorService.list(payload);

    contractorList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
}

onMounted(() => {
  getDepartmentList()
  getContractorList()
})
</script>

<template>
  <NSpace vertical :size="16">
    <!-- <div class="min-h-500px flex-col-stretch gap-16px"> -->
    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-12 md:col-span-4">
          <NInput :placeholder="$t('search')" v-model:value="search.value" clearable />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NTreeSelect :options="departmentList" v-model:value="search.departmentId" filterable clearable key-field="id"
            label-field="name" :placeholder="$t('department')" />
        </div>
        <n-tabs v-model:value="activeTab" type="segment" animated class="col-span-12">
          <n-tab name="expiring">
            {{ $t('expiring') }}
          </n-tab>
          <n-tab name="expired">
            {{ $t('expired') }}
          </n-tab>
        </n-tabs>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t(`${activeTab}`) }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" :add-button="false"
            @refresh="getData" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)]">
        <NDataTable :scroll-x="1000" size="small" :loading="loading" :columns="columns" :data="data"
          :row-key="row => row.id" :pagination="false" bordered :single-line="false" />
      </div>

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
</style>
