<script setup>
import { ItemCategoryService } from "@/services/main/item-category.service";
import { DepartmentService } from "@/services/main/department.service";
import { WarehouseService } from "@/services/main/warehouse.service";
import { formatNumberWithSpaces } from "@/utils/helper";
import { ref, watch, onMounted, inject, h } from "vue";
import { useTable } from '@/hooks/common/table';
import { mapNameToLabel } from "@/utils/helper";
import { exportToExcel } from '@/utils/excel';
import { $t } from '@/locales';
import _ from "lodash";

const itemCategoryList = ref([])
const departmentList = ref([]);
const exporting = ref(false)

const getCaptionDepWithId = (id) => departmentList.value?.deepFind('children', el => el.id === id);

const debounce = ref(null);
const debounceGet = async () => {
  clearTimeout(debounce.value)
  debounce.value = setTimeout(async () => {
    await getData()
  }, 350)
}

const search = ref({
  value: null,
  departmentIds: [],
  itemCategoryIds: [],
  activeTab: 'department'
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

    const { data: response } = await WarehouseService.list(payload, search.value.activeTab);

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

  ]
});

const report5Columns = () => [
  { type: 'index', title: $t('index'), width: 8 },
  { key: 'name', title: $t('name'), width: 35, align: 'left' },
  { title: $t('itemUnit'), width: 14, value: row => row?.itemUnit?.name },
  { key: 'remaining', title: $t('remaining'), width: 16, numeric: true },
  ...search.value.departmentIds.map(dep => ({
    title: getCaptionDepWithId(dep)?.name || '',
    width: 18,
    numeric: true,
    value: row => row?.depsWithRemaining?.find(foo => foo?.depId === dep)?.depRemaining
  }))
]

const downloadExcel = async () => {
  if (exporting.value || !data.value?.length) return

  exporting.value = true

  try {
    const payload = {
      page: 0,
      limit: 10000,
      search: search.value
    }

    const { data: response } = await WarehouseService.list(payload, search.value.activeTab)

    await exportToExcel({
      fileName: $t('report5'),
      sheetName: $t('report5'),
      title: $t('report5'),
      columns: report5Columns(),
      rows: response.data?.list || []
    })
  } catch (error) {
    console.log(error)
    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'))
  } finally {
    exporting.value = false
  }
}

watch(search.value, () => {
  pagination.onUpdatePage(1)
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

    departmentList.value = mapNameToLabel(response.data.list);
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

    itemCategoryList.value = mapNameToLabel(response.data.list);
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

onMounted(() => {
  getData();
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
          <NTreeSelect :options="departmentList" v-model:value="search.departmentIds" filterable clearable multiple
            check-strategy="all" cascade checkable key-field="id" label-field="name" :placeholder="$t('department')" />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NTreeSelect :options="itemCategoryList" v-model:value="search.itemCategoryIds" filterable clearable multiple
            key-field="id" label-field="name" :placeholder="$t('itemCategory')" />
        </div>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('report5') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData" :add-button="false"
            :columnSetting="false" :download-excel="true" :download-loading="exporting" :download-disabled="!data?.length"
            @download="downloadExcel" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)] overflow-x-auto table-class rounded-md border border-gray-200">
        <n-table size="small" :bordered="false" :single-line="false">
          <thead>
            <tr>
              <th>{{ $t('index') }}</th>
              <th>{{ $t('name') }}</th>
              <th>{{ $t('itemUnit') }}</th>
              <th style="text-align: center;">{{ $t('remaining') }}</th>
              <th v-for="(dep, key) in search.departmentIds" :key="key" style="text-align: center;">{{
                getCaptionDepWithId(dep)?.name }}</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(item, index) in data" :key="item.id || index">
              <td>{{ index + 1 }}</td>
              <td class="min-w-[200px]">{{ item?.name }}</td>
              <td>{{ item?.itemUnit?.name }}</td>
              <td class="whitespace-nowrap text-center">{{ formatNumberWithSpaces(item?.remaining) }}</td>
              <td v-for="(dep, key) in search.departmentIds" :key="key" class="whitespace-nowrap text-center">
                {{formatNumberWithSpaces(item?.depsWithRemaining?.find(foo => foo?.depId === dep)?.depRemaining)}}
              </td>
            </tr>
          </tbody>
        </n-table>

        <!-- <NDataTable size='small' :scroll-x="1000" :loading="loading" :columns="columns" :data="data"
          :row-key="row => row.id" :pagination="false" bordered :single-line="false" /> -->
      </div>

      <div class="mt-20px flex justify-end">
        <NPagination v-model:page="mobilePagination.page" v-model:page-size="mobilePagination.pageSize"
          :item-count="mobilePagination.itemCount" :page-sizes="mobilePagination.pageSizes"
          :page-slot="mobilePagination.pageSlot" :show-size-picker="mobilePagination.showSizePicker"
          @update:page="mobilePagination.onUpdatePage" @update:page-size="mobilePagination.onUpdatePageSize" />
      </div>
    </NCard>
  </NSpace>
</template>
