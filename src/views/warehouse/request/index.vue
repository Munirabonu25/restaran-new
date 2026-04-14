<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { WdRequestService } from '@/services/main/wd-request.service';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { DepartmentService } from '@/services/main/department.service';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import { useRouter } from 'vue-router';
import StatusTag from '@/components/custom/status-tag.vue';

const router = useRouter()

const departmentList = ref([])

const search = ref({
  regNumber: '',
  endDate: null,
  startDate: null,
  toDepartmentId: null,
  documentStatus: null,
  fromDepartmentId: null,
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

    const { data: response } = await WdRequestService.list(payload);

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
    { key: 'updatedDate', title: $t('updatedDate'), minWidth: 100 },
    { key: 'fromDepartmentName', title: $t('fromDepartment'), minWidth: 100 },
    { key: 'toDepartmentName', title: $t('toDepartment'), minWidth: 100 },
    {
      key: 'fromEmployee', title: $t('fromEmployee'), minWidth: 100,
      render(row) {
        return `${row?.fromEmployeeLastName || ''} ${row?.fromEmployeeFirstName || ''} ${row?.fromEmployeeParentName || ''}`;
      }
    },
    { key: 'comment', title: $t('comment'), minWidth: 100 },
    {
      key: 'status',
      title: $t('status'),
      align: 'center',
      render(row) {
        const status = h(StatusTag, {
          item: row,
          translateKey: 'request',
          paramName: 'documentStatus',
        });

        return [status];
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

        // const updateBtn = ['SUSPENDED'].includes(row?.documentStatus) && h(ButtonIcon, {
        //   size: 'small',
        //   icon: 'solar:pen-bold-duotone',
        //   iconClass: '!text-info',
        //   permission: 'update warehouse-request',
        //   tooltipContent: $t('updateBtn'),
        //   onClick: () => createOrUpdate(row)
        // });

        const deleteBtn = ['PENDING'].includes(row?.documentStatus) && h(ButtonIcon, {
          size: 'small',
          icon: 'solar:trash-bin-trash-bold-duotone',
          withConfirm: true,
          iconClass: '!text-error',
          permission: 'delete warehouse-request',
          tooltipContent: $t('deleteBtn'),
          positiveClick: () => handleDelete(row)
        });

        return [viewBtn, deleteBtn];
      }
    }
  ]
});

const { onDeleted } = useTableOperate(getData);

const handleDelete = async item => {
  try {
    await WdRequestService.delete(item?.id);

    onDeleted();

    getData();
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
};

watch([search], () => {
  pagination.onUpdatePage(1)
}, { deep: true })

const createOrUpdate = (item = null) => {
  if (item) {
    router.push(`/warehouse/request/update/${item?.id}`)
  } else {
    router.push(`/warehouse/request/create`)
  }
};

const viewItem = (item) => {
  router.push(`/warehouse/request/view/${item?.id}`)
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
        <div class="col-span-12 md:col-span-4">
          <NTreeSelect :options="departmentList" v-model:value="search.fromDepartmentId" filterable clearable
            key-field="id" label-field="name" :placeholder="$t('fromDepartment')" />
        </div>
        <!-- <div class="col-span-12 md:col-span-4">
          <NTreeSelect :options="departmentList" v-model:value="search.toDepartmentId" filterable clearable
            key-field="id" label-field="name" :placeholder="$t('toDepartment')" />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NInput :placeholder="$t('regNumber')" v-model:value="search.regNumber" clearable />
        </div> -->
        <div class="col-span-12 md:col-span-4">
          <NDatePicker v-model:formatted-value="search.startDate" v-maska="'##.##.####'" type="date" :actions="null"
            format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('startDate')" :first-day-of-week="0"
            clearable />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NDatePicker v-model:formatted-value="search.endDate" v-maska="'##.##.####'" type="date" :actions="null"
            format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('endDate')" :first-day-of-week="0"
            clearable />
        </div>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('request') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @add="createOrUpdate()"
            @refresh="getData" :add-button="$can('create warehouse-request')" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)]">
        <NDataTable size='small' :scroll-x="1000" :loading="loading" :columns="columns" :data="data"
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
