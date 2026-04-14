<script setup>
import { ItemCategoryService } from "@/services/main/item-category.service";
import { DepartmentService } from "@/services/main/department.service";
import { WarehouseService } from "@/services/main/warehouse.service";
import RemainingItems from "./modules/remaining-items.vue";
import { ref, watch, onMounted, inject } from "vue";
import { mapNameToLabel } from "@/utils/helper";
import _ from "lodash";

const itemCategoryList = ref([])
const departmentList = ref([]);
const data = ref([])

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

const getData = async () => {
  try {
    const payload = {
      page: 0,
      limit: 10000,
      search: search.value
    }

    const { data: response } = await WarehouseService.list(payload, search.value.activeTab);

    data.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

watch(search.value, () => {
  debounceGet();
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
          <NTreeSelect :options="departmentList" v-model:value="search.departmentIds" filterable clearable multiple check-strategy="all" cascade checkable
            key-field="id" label-field="name" :placeholder="$t('department')" />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NTreeSelect :options="itemCategoryList" v-model:value="search.itemCategoryIds" filterable clearable multiple
            key-field="id" label-field="name" :placeholder="$t('itemCategory')" />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NInput :placeholder="$t('regNumber')" v-model:value="search.regNumber" clearable />
        </div>

        <n-tabs v-model:value="search.activeTab" type="segment" animated class="col-span-12">
          <n-tab name="department">
            {{ $t('department') }}
          </n-tab>
          <n-tab name="income-price">
            {{ $t('income-price') }}
          </n-tab>
          <n-tab name="price-sale">
            {{ $t('price-sale') }}
          </n-tab>
        </n-tabs>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <div class="h-[calc(100%-50px)]">
        <RemainingItems :data="data" :loading="loading" :depIds="search.departmentIds" :computedDepList="departmentList"
          :activeTab="search.activeTab" />
      </div>
    </NCard>
  </NSpace>
</template>
