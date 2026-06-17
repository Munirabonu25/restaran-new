<script setup>
import { computed, h, onMounted, ref, watch } from 'vue';
import { ContractService } from '@/services/main/contract.service';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import ContractForm from './modules/form.vue';
import { useRoute, useRouter } from 'vue-router';
import { DepartmentService } from '@/services/main/department.service';
import AttachmentPreview from '@/components/custom/attachment-preview.vue';
import { ContractorService } from '@/services/main/contractor.service.js';

const router = useRouter()
const route = useRoute()

const departmentList = ref([]);
const contractorList = ref([]);
const activeItem = ref(null);
const isOpen = ref(false);


const search = ref({
  value: '',
  departmentId: null,
  contractorId: null,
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

    const { data: response } = await ContractService.list(payload);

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
    { key: 'contractorName', title: $t('buyer'), minWidth: 100 },
    { key: 'description', title: $t('description'), minWidth: 100 },
    {
      key: 'attachment',
      title: $t('contract'),
      align: 'center',
      minWidth: 120,
      render(row) {
        return h(AttachmentPreview, { attachment: row.attachment });
      }
    },
    {
      key: 'operate',
      title: $t('action'),
      align: 'center',
      minWidth: 220,
      render(row) {
        // const updateBtn = h(ButtonIcon, {
        //   size: 'small',
        //   icon: 'solar:pen-bold-duotone',
        //   iconClass: '!text-info',
        //   permission: 'update contract',
        //   tooltipContent: $t('updateBtn'),
        //   onClick: () => createOrUpdate(row)
        // });

        const deleteBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:trash-bin-trash-bold-duotone',
          withConfirm: true,
          iconClass: '!text-error',
          permission: 'delete contract',
          tooltipContent: $t('deleteBtn'),
          positiveClick: () => handleDelete(row)
        });

        return [deleteBtn];
      }
    }
  ]
});

const { handleAdd, handleEdit, checkedRowKeys, onDeleted } = useTableOperate(getData);

const handleDelete = async item => {
  try {
    await ContractService.delete(item?.id);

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

const getContractorList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: ''
      }
    }

    const { data: response } = await ContractorService.list(payload);

    contractorList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

onMounted(() => {
  getDepartmentList();
  getContractorList();
})
</script>

<template>
  <NSpace vertical :size="16">
    <!-- <div class="min-h-500px flex-col-stretch gap-16px"> -->
    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <NTreeSelect class="col-span-12 md:col-span-4" :options="departmentList" v-model:value="search.departmentId"
          filterable clearable remote key-field="id" label-field="name" :placeholder="$t('department')" />
        <NTreeSelect class="col-span-12 md:col-span-4" :options="contractorList" v-model:value="search.contractorId"
                     filterable clearable remote key-field="id" label-field="name" :placeholder="$t('buyer')" />
        <NInput class="col-span-12 md:col-span-4" :placeholder="$t('search')" v-model:value="search.value" clearable />
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('contracts') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @add="createOrUpdate()"
            @refresh="getData" :add-button="$can('create contract')" />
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

    <ContractForm :is-open="isOpen" :item="activeItem" @cancel="isOpen = false"
      @success="succesForm" />
  </NSpace>
</template>

<style lang="scss" scoped>
:deep(.el-card) {
  .ht50 {
    height: calc(100% - 50px);
  }
}
</style>
