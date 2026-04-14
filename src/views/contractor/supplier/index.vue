<script setup>
import { computed, h, ref, watch } from 'vue';
import { ContractorService } from '@/services/main/contractor.service';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import ContractorForm from './modules/form.vue';
import { useRoute } from 'vue-router';

const route = useRoute()

const activeItem = ref(null);
const isOpen = ref(false);

const pageType = computed(() => route.name?.includes('supplier') ? 'SUPPLIER' : 'BUYER')

const search = ref({
  value: '',
  contractorType: pageType.value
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

    const { data: response } = await ContractorService.list(payload);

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
    { key: 'inn', title: $t('inn'), minWidth: 100 },
    { key: 'mfo', title: $t('mfo'), minWidth: 100 },
    { key: 'oked', title: $t('oked'), minWidth: 100 },
    { key: 'accountNumber', title: $t('accountNumber'), minWidth: 100 },
    { key: 'phoneNumber', title: $t('phoneNumber'), minWidth: 100 },
    { key: 'address', title: $t('address'), minWidth: 100 },
    {
      key: 'contractorType', title: $t('contractorType'), minWidth: 100,
      render(row) {
        return $t(`${row?.contractorType}`)
      }
    },
    { key: 'contractNumber', title: $t('contractNumber'), minWidth: 100 },
    { key: 'organizationInformation', title: $t('organizationInformation'), minWidth: 100 },

    {
      key: 'operate',
      title: $t('action'),
      minWidth: 100,
      align: 'center',
      render(row) {
        const updateBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:pen-bold-duotone',
          iconClass: '!text-info',
          permission: 'update contractor',
          tooltipContent: $t('updateBtn'),
          onClick: () => createOrUpdate(row)
        });

        const deleteBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:trash-bin-trash-bold-duotone',
          withConfirm: true,
          iconClass: '!text-error',
          permission: 'delete contractor',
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
    await ContractorService.delete(item?.id);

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
        <NInput class="col-span-12 md:col-span-4" :placeholder="$t('search')" v-model:value="search.value" clearable />
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t(pageType) }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @add="createOrUpdate()"
            @refresh="getData" :add-button="$can('create contractor')" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)]">
        <NDataTable size='small' :scroll-x="1000" :loading="loading" :columns="columns" :data="data"
          :row-key="row => row.id" :pagination="false" bordered :single-line="false" :checked-row-keys="checkedRowKeys"
          :row-props="getRowProps" @update:checked-row-keys="checkedRowKeys = $event" />
      </div>

      <div class="mt-20px flex justify-end">
        <NPagination v-model:page="mobilePagination.page" v-model:page-size="mobilePagination.pageSize"
          :item-count="mobilePagination.itemCount" :page-sizes="mobilePagination.pageSizes"
          :page-slot="mobilePagination.pageSlot" :show-size-picker="mobilePagination.showSizePicker"
          @update:page="mobilePagination.onUpdatePage" @update:page-size="mobilePagination.onUpdatePageSize" />
      </div>
    </NCard>
    <!-- </div> -->

    <ContractorForm :is-open="isOpen" :item="activeItem" @cancel="isOpen = false" @success="succesForm" />
  </NSpace>
</template>

<style lang="scss" scoped>
:deep(.el-card) {
  .ht50 {
    height: calc(100% - 50px);
  }
}
</style>
