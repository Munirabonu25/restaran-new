<script setup>
import { h, ref, watch } from 'vue';
import { LaboratoryTestNameService } from '@/services/main/laboratory-test-name.service';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import LaboratoryTestNameForm from './modules/form.vue';
import { formatNumberWithSpaces } from '@/utils/helper';

const activeItem = ref(null);
const isOpen = ref(false);

const search = ref({
  value: ''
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

    const { data: response } = await LaboratoryTestNameService.list(payload);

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
    // { type: 'selection', width: 48 },
    { key: 'index', title: $t('index'), width: 64 },
    { key: 'name', title: $t('name'), minWidth: 100 },
    {
      key: 'applicableGender', title: $t('applicableGender'), minWidth: 100,
      render(row) {
        return $t(row?.applicableGender)
      }
    },
    { key: 'forLaboratory', title: $t('forLaboratory'), minWidth: 100 },
    { key: 'orderNumber', title: $t('orderNumber'), minWidth: 100 },
    {
      key: 'price', title: $t('price'), minWidth: 100,
      render(row) {
        return formatNumberWithSpaces(`${row?.price || ''}`)
      }
    },

    {
      key: 'operate',
      title: $t('action'),
      align: 'center',
      render(row) {
        const updateBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:pen-bold-duotone',
          iconClass: '!text-info',
          permission: 'update laboratory test-name',
          tooltipContent: $t('updateBtn'),
          onClick: () => createOrUpdate(row)
        });

        const deleteBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:trash-bin-trash-bold-duotone',
          withConfirm: true,
          iconClass: '!text-error',
          permission: 'delete laboratory test-name',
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
    await LaboratoryTestNameService.delete(item?.id);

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

  getData()

  isOpen.value = false;
};
</script>

<template>
  <NSpace vertical :size="16">
    <!-- <div class="min-h-500px flex-col-stretch gap-16px"> -->
    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-12 md:col-span-4">
          <NInput :placeholder="$t('search')" v-model:value="search.value" clearable />
        </div>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('laboratoryTestName') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @add="createOrUpdate()"
            @refresh="getData" :add-button="$can('create laboratory test-name')" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)]">
        <NDataTable size='small':scroll-x="1000":loading="loading" :columns="columns" :data="data" :row-key="row => row.id" :pagination="false"
          bordered :single-line="false" :checked-row-keys="checkedRowKeys" :row-props="getRowProps"
          @update:checked-row-keys="checkedRowKeys = $event" />
      </div>

      <div class="mt-20px flex justify-end">
        <NPagination v-model:page="mobilePagination.page" v-model:page-size="mobilePagination.pageSize"
          :item-count="mobilePagination.itemCount" :page-sizes="mobilePagination.pageSizes"
          :page-slot="mobilePagination.pageSlot" :show-size-picker="mobilePagination.showSizePicker"
          @update:page="mobilePagination.onUpdatePage" @update:page-size="mobilePagination.onUpdatePageSize" />
      </div>
    </NCard>
    <!-- </div> -->

    <LaboratoryTestNameForm :is-open="isOpen" :item="activeItem" @cancel="isOpen = false" @success="succesForm" />
  </NSpace>
</template>

<style lang="scss" scoped>
:deep(.el-card) {
  .ht50 {
    height: calc(100% - 50px);
  }
}
</style>
