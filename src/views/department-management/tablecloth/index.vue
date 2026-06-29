<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { TableclothService } from '@/services/main/tablecloth.service';
import { DepartmentService } from '@/services/main/department.service';
import { HallService } from '@/services/main/hall.service';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import { getSelectLabel } from '@/utils/helper';
import ButtonIcon from '@/components/custom/button-icon.vue';
import TableclothForm from './modules/form.vue';

const activeItem = ref(null);
const isOpen = ref(false);

const departmentList = ref([]);
const hallList = ref([]);
const departmentId = ref(null);
const hallId = ref(null);

const getDepartmentList = async () => {
  try {
    const payload = { page: 0, limit: 1000, search: { value: '' } };

    const { data: response } = await DepartmentService.list(payload);

    departmentList.value = response.data.list;
  } catch (error) {
    console.log(error);
  }
};

const getHallList = async () => {
  hallList.value = [];
  hallId.value = null;

  if (!departmentId.value) return;

  try {
    const { data: response } = await HallService.listByDepartmentId(departmentId.value);

    hallList.value = response.data;
  } catch (error) {
    console.log(error);
  }
};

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
    if (!hallId.value) {
      return { data: { ...pagination, records: [], total: 0 } };
    }

    const { data: response } = await TableclothService.listByHallId(hallId.value);

    return {
      data: {
        ...pagination,
        records: response.data,
        total: response.data?.length || 0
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
    { key: 'name', title: $t('name'), minWidth: 100 },
    { key: 'numberOfTable', title: $t('tableclothController.count'), minWidth: 100 },

    {
      key: 'operate',
      title: $t('action'),
      align: 'center',
      render(row) {
        const updateBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:pen-bold-duotone',
          iconClass: '!text-info',
          permission: 'create tablecloth',
          tooltipContent: $t('updateBtn'),
          onClick: () => createOrUpdate(row)
        });

        const deleteBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:trash-bin-trash-bold-duotone',
          withConfirm: true,
          iconClass: '!text-error',
          permission: 'delete tablecloth',
          tooltipContent: $t('deleteBtn'),
          positiveClick: () => handleDelete(row)
        });

        return [updateBtn, deleteBtn];
      }
    }
  ]
});

const { handleAdd, handleEdit, checkedRowKeys, onDeleted } = useTableOperate(getData);

const handleDelete = async item => {
  try {
    await TableclothService.delete(item?.id);

    onDeleted();

    getData();
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
};

watch(departmentId, () => {
  getHallList();
});

watch(hallId, () => {
  getData();
});

const createOrUpdate = (item = null) => {
  activeItem.value = item;

  isOpen.value = true;
};

const succesForm = () => {
  if (activeItem.value) {
    handleEdit();
  } else {
    handleAdd();
  }

  getData();

  isOpen.value = false;
};

onMounted(() => {
  getDepartmentList();
});
</script>

<template>
  <NSpace vertical :size="16">
    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-12 md:col-span-4">
          <CTreeSelect v-model:value="departmentId" clearable :label="$t('department')" :options="departmentList"
            :render-label="item => getSelectLabel(item, 'name')" value-field="id" />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NSelect v-model:value="hallId" clearable :placeholder="$t('hall')" :options="hallList"
            :render-label="item => item.name" label-field="name" value-field="id" />
        </div>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('tableclothController.title') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @add="createOrUpdate()"
            @refresh="getData" :add-button="$can('create tablecloth') && !!hallId" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)]">
        <NDataTable size='small' :scroll-x="1000" :loading="loading" :columns="columns" :data="data"
          :row-key="row => row.id" :pagination="false" bordered :single-line="false"
          :checked-row-keys="checkedRowKeys" :row-props="getRowProps"
          @update:checked-row-keys="checkedRowKeys = $event" />
      </div>

      <div class="mt-20px flex justify-end">
        <NPagination v-model:page="mobilePagination.page" v-model:page-size="mobilePagination.pageSize"
          :item-count="mobilePagination.itemCount" :page-sizes="mobilePagination.pageSizes"
          :page-slot="mobilePagination.pageSlot" :show-size-picker="mobilePagination.showSizePicker"
          @update:page="mobilePagination.onUpdatePage" @update:page-size="mobilePagination.onUpdatePageSize" />
      </div>
    </NCard>

    <TableclothForm :is-open="isOpen" :item="activeItem" :department-id="departmentId" :hall-id="hallId"
      @cancel="isOpen = false" @success="succesForm" />
  </NSpace>
</template>

<style lang="scss" scoped>
:deep(.el-card) {
  .ht50 {
    height: calc(100% - 50px);
  }
}
</style>
