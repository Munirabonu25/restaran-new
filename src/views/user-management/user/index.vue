<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { NTag } from 'naive-ui';
import { UserService } from '@/services/main/user.service';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { DepartmentService } from '@/services/main/department.service';
import { RoleService } from '@/services/main/role.service';
import UserAccessForm from './modules/user-access-form.vue';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import UserForm from './modules/form.vue';

const departmentList = ref([]);
const activeItem = ref(null);
const isOpen = ref(false);
const roleList = ref([]);

const search = ref({
  value: '',
  roleId: null,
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

    const { data: response } = await UserService.list(payload);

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
    { key: 'username', title: $t('username'), minWidth: 100 },
    {
      key: 'fullName',
      title: $t('fullName'),
      minWidth: 100,
      render(row) {
        return `${row?.employeeLastName || ''} ${row?.employeeFirstName || ''} ${row?.employeeParentName || ''}`;
      }
    },
    {
      key: 'roles',
      title: $t('role.multiple'),
      minWidth: 100,
      render(row) {
        const tags = row.roles?.map(item => {
          return h(
            NTag,
            {
              style: {
                marginRight: '6px'
              },
              type: 'info',
              bordered: false
            },
            {
              default: () => item?.name
            }
          );
        });

        return tags;
      }
    },
    {
      key: 'operate',
      title: $t('action'),
      align: 'center',
      minWidth: 100,
      render(row) {
        const userAccessBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'lets-icons:setting-alt-fill',
          iconClass: '!text-info',
          permission: 'update user',
          tooltipContent: $t('userAccess'),
          onClick: () => setUserAccess(row)
        });

        const updateBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:pen-bold-duotone',
          iconClass: '!text-info',
          permission: 'update user',
          tooltipContent: $t('updateBtn'),
          onClick: () => createOrUpdate(row)
        });

        const deleteBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:trash-bin-trash-bold-duotone',
          withConfirm: true,
          iconClass: '!text-error',
          permission: 'delete user',
          tooltipContent: $t('deleteBtn'),
          positiveClick: () => handleDelete(row)
        });

        return [
          h('div', { class: 'flex flex-row' }, [userAccessBtn, updateBtn, deleteBtn])
        ];
      }
    }
  ]
});

const { handleAdd, handleEdit, checkedRowKeys, onBatchDeleted, onDeleted } = useTableOperate(getData);

const handleBatchDelete = () => {
  onBatchDeleted();
};

const handleDelete = async item => {
  try {
    await UserService.delete(item?.id);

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

  isOpen.value = 'form';
};

const setUserAccess = (item) => {
  activeItem.value = item;

  isOpen.value = 'user-access';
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

const getRoleList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: ''
      }
    };

    const { data: response } = await RoleService.list(payload);

    roleList.value = response.data.list;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
};

onMounted(() => {
  getDepartmentList()
  getRoleList()
})
</script>

<template>
  <NSpace vertical :size="16">
    <!-- <div class="min-h-500px flex-col-stretch gap-16px"> -->
    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-12 md:col-span-4">
          <NTreeSelect :options="departmentList" v-model:value="search.departmentId" filterable clearable remote
            key-field="id" label-field="name" :placeholder="$t('department')" />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NSelect v-model:value="search.roleId" :placeholder="$t('roles')" :options="roleList" label-field="name"
            value-field="id" filterable clearable show-on-focus />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NInput :placeholder="$t('search')" v-model:value="search.value" clearable />
        </div>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('user') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :disabled-delete="checkedRowKeys.length === 0"
            :loading="loading" :addButton="false" @delete="handleBatchDelete" @refresh="getData" />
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

    <UserForm :is-open="isOpen === 'form'" :item="activeItem" @cancel="isOpen = false" @success="succesForm" />
    <UserAccessForm :is-open="isOpen === 'user-access'" :item="activeItem" @cancel="isOpen = false"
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
