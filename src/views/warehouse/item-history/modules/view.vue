<script setup>
import { computed, ref, toRefs, watch } from 'vue';
import { helpers, maxValue, required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { ItemCategoryService } from '@/services/main/item-category.service';
import { ItemService } from '@/services/main/item.service';
import { DepartmentService } from '@/services/main/department.service';
import { ItemUnitService } from '@/services/main/item-unit.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { formatNumberWithSpaces, getSelectLabel, treeListWithDisabledIds } from '@/utils/helper';

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  item: {
    type: Object
  },
  isOpen: {
    type: Boolean,
    default: false
  },
  search: {
    type: Object,
  }
});

const { search, item, isOpen } = toRefs(props);

const departmentList = ref([])
const loading = ref(false);
const data = ref([])

const setDefault = () => {
  data.value = []
};

const cancel = () => {
  emit('cancel');

  setDefault();
};

const getData = async () => {
  try {
    const payload = {
      ...search.value,
      itemId: item.value?.id
    }

    const { data: response } = await ItemService.itemStatusHistory(payload);

    data.value = response.data;

    console.log(response);

  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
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

watch(search.value, () => {
  getData();
})

watch(
  [item, isOpen],
  () => {
    if (isOpen.value) {
      setDefault();

      if (item.value) {
        getData();
      }

      getDepartmentList()
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-7xl" :title="`${$t('itemHistory')} - ${item?.name}`" :show="isOpen" preset="card" @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <div class="col-span-12 md:col-span-4">
        <NTreeSelect :options="departmentList" v-model:value="search.departmentId" filterable clearable key-field="id"
          label-field="name" :placeholder="$t('department')" />
      </div>
      <!-- <div class="col-span-12 md:col-span-4">
        <NInput :placeholder="$t('regNumber')" v-model:value="search.regNumber" clearable />
      </div> -->
      <div class="col-span-12 md:col-span-4">
        <NDatePicker v-model:formatted-value="search.startDate" v-maska="'##.##.####'" type="date" :actions="null"
          format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('startDate')" :first-day-of-week="0"
          clearable />
      </div>
      <div class="col-span-12 md:col-span-4">
        <NDatePicker v-model:formatted-value="search.endDate" v-maska="'##.##.####'" type="date" :actions="null"
          format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('endDate')" :first-day-of-week="0" clearable />
      </div>
      <div class="col-span-12 overflow-x-auto max-h-[70vh] lg:max-h-[80vh] rounded-md border border-gray-200">
        <table class="w-full text-center border-collapse">
          <thead class="sticky top-0 z-10 bg-[--table-th-color]">
            <tr class="border-b">
              <th class="py-2 px-2">№</th>
              <th class="py-2 px-2">{{ $t('date') }}</th>
              <th class="py-2 px-2">{{ $t('documentNumber') }}</th>
              <th class="py-2 px-2">{{ $t('candidate') }}</th>
              <th class="py-2 px-2">{{ $t('laboratoryTestName') }}</th>
              <th class="py-2 px-2">{{ $t('price') }}</th>
              <th class="py-2 px-2">{{ $t('qty') }}</th>
              <th class="py-2 px-2">{{ $t('remaining') }}</th>
              <th class="py-2 px-2">{{ $t('totalPrice') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr class="border-b" v-for="(item, index) in data" :key="index">
              <td class="py-2 px-2">{{ index + 1 }}</td>
              <td class="py-2 px-2">{{ item?.createDate }}</td>
              <td class="py-2 px-2">{{ item?.documentNumber }}</td>
              <td class="py-2 px-2">{{ item?.candidateFullName }}</td>
              <td class="py-2 px-2">{{ item?.laboratoryTestName }}</td>
              <td class="py-2 px-2">{{ formatNumberWithSpaces(item?.price) }}</td>
              <td class="py-2 px-2">{{ formatNumberWithSpaces(item?.qty) }}</td>
              <td class="py-2 px-2">{{ formatNumberWithSpaces(item?.remaining) }}</td>
              <td class="py-2 px-2">{{ formatNumberWithSpaces(item?.totalPrice) }}</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <template #footer>
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <!-- <NButton size="medium" type="primary" :loading="loading" @click="save">
          {{ $t('save') }}
        </NButton> -->
      </div>
    </template>
  </NModal>
</template>
