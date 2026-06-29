<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { TimesheetService } from '@/services/main/timesheet.service';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import { useRouter } from 'vue-router';
import { NTag } from 'naive-ui';
import Filters from './modules/filters.vue';

const router = useRouter()

const isOpen = ref(false)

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
  pagination,
  mobilePagination,
} = useTable({
  apiFn: async pagination => {
    const payload = {
      page: pagination?.current - 1,
      limit: pagination?.size,
      search: search.value
    }

    const { data: response } = await TimesheetService.list(payload);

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
    {
      key: 'date', title: $t('date'), minWidth: 100,
      render(row) {
        return `${row?.month || ''}.${row?.year || ''}`
      }
    },
    { key: 'departmentName', title: $t('departmentName'), minWidth: 100 },
    { key: 'totalWorkingDays', title: $t('totalWorkingDays'), minWidth: 100 },
    {
      key: 'timesheetStatus',
      title: $t('status'),
      align: 'center',
      render(row) {
        return h(
          NTag,
          {
            bordered: false,
            type: row?.timesheetStatus === 'SUSPENDED' ? 'warning' : row?.timesheetStatus === 'READY' ? 'info' : 'success'
          },
          {
            default: () => $t(`timesheetStatus.${row?.timesheetStatus}`)
          }
        )
      }
    },
    {
      key: 'operate',
      title: $t('action'),
      align: 'center',
      render(row) {
        const updateBtn = row?.timesheetStatus === 'SUSPENDED' && h(ButtonIcon, {
          size: 'small',
          icon: 'solar:pen-bold-duotone',
          iconClass: '!text-info',
          permission: 'create timesheet',
          tooltipContent: $t('updateBtn'),
          onClick: () => createOrUpdate(row)
        });

        const viewBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:eye-bold-duotone',
          iconClass: '!text-info',
          tooltipContent: $t('viewBtn'),
          onClick: () => viewItem(row)
        });

        const deleteBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:trash-bin-trash-bold-duotone',
          withConfirm: true,
          iconClass: '!text-error',
          permission: 'delete candidate',
          tooltipContent: $t('deleteBtn'),
          positiveClick: () => handleDelete(row)
        });

        return h('div', { class: 'flex items-center justify-center gap-2' }, [updateBtn, viewBtn, deleteBtn].filter(Boolean));
      }
    }
  ]
});

const { onDeleted } = useTableOperate(getData);

const handleDelete = async item => {
  try {
    await TimesheetService.delete(item?.id);

    onDeleted();

    getData();
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
};

watch(search.value, () => {
  pagination.onUpdatePage(1)
})

const succesForm = () => {
  isOpen.value = false
  getData()
}

const createOrUpdate = (item = null) => {
  if (item) {
    router.push(`/user-management/time-sheet/update/${item?.id}`)
  } else {
    router.push(`/user-management/time-sheet/create`)
  }
};

const viewItem = item => {
  router.push(`/user-management/time-sheet/view/${item?.id}`)
}

</script>

<template>
  <NSpace vertical :size="16">
    <Filters :search="search" />

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('timesheet') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @add="createOrUpdate()"
            @refresh="getData" :add-button="$can('create timesheet')" />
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
