<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { DepartmentService } from '@/services/main/department.service';
import { ItemService } from '@/services/main/item.service';
import { $t } from '@/locales';
import { ItemCategoryService } from "@/services/main/item-category.service";
import { formatNumberWithSpaces } from '@/utils/helper';

const activeTab = ref('min')
const departmentList = ref([])
const itemCategoryList = ref([])

const search = ref({
  value: '',
  departmentId: null,
  itemCategoryIds: []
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
    if (search.value.departmentId) {
      const payload = {
        page: pagination?.current - 1,
        limit: pagination?.size,
        search: search.value
      }

      const { data: response } = await ItemService[activeTab.value === 'min' ? 'minValues' : 'maxValues'](payload);

      return {
        data: {
          ...pagination,
          records: response.data?.list,
          total: response.data?.total
        }
      };
    }
  },
  showTotal: true,
  apiParams: {
    current: 1,
    size: 50
  },
  columns: () => [
    { key: 'index', title: $t('index'), width: 64 },
    { key: 'itemName', title: $t('itemName'), minWidth: 100 },
    { key: 'itemCategoryName', title: $t('itemCategoryName'), minWidth: 100 },
    { key: 'departmentName', title: $t('departmentName'), minWidth: 100 },
    { key: 'remaining', title: $t('remaining'), minWidth: 100 },
  ]
});

watch([search, activeTab], () => {
  pagination.onUpdatePage(1)
}, { deep: true })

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

const getItemCategoryList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: ''
      }
    }

    const { data: response } = await ItemCategoryService.list(payload);

    itemCategoryList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

onMounted(() => {
  getDepartmentList()
  getItemCategoryList()
})
</script>

<template>
  <NSpace vertical :size="16">
    <!-- <div class="min-h-500px flex-col-stretch gap-16px"> -->
    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-12 md:col-span-4">
          <NTreeSelect :options="departmentList" v-model:value="search.departmentId" filterable clearable key-field="id"
            label-field="name" :placeholder="$t('department')" />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NTreeSelect :options="itemCategoryList" v-model:value="search.itemCategoryIds" filterable clearable multiple
            key-field="id" label-field="name" :placeholder="$t('itemCategory')" />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NInput :placeholder="$t('search')" v-model:value="search.value" clearable />
        </div>
        <n-tabs v-model:value="activeTab" type="segment" animated class="col-span-12">
          <n-tab name="min">
            {{ $t('min') }}
          </n-tab>
          <n-tab name="max">
            {{ $t('max') }}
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
        <NDataTable size='small' :scroll-x="1000" :loading="loading" :columns="[...columns,
        {
          key: 'value', title: $t(`${activeTab}`), minWidth: 100, render(row) {
            return formatNumberWithSpaces(`${row?.[activeTab === 'min' ? 'minValue' : 'maxValue']}`)
          }
        }]" :data="data" :row-key="row => row.id" :pagination="false" bordered :single-line="false" />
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
