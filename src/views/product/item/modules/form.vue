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
import { getSelectLabel, treeListWithDisabledIds } from '@/utils/helper';

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  item: {
    type: Object
  },
  isOpen: {
    type: Boolean,
    default: false
  }
});

const { item, isOpen } = toRefs(props);

const itemCategoryList = ref([])
const departmentList = ref([])
const itemUnitList = ref([])
const loading = ref(false);

const initialValue = {
  name: '',
  volume: '',
  itemMinMaxValues: [],
  category: { id: null },
  itemUnit: { id: null },
  volumeUnit: { id: null },

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  volume: {},
  name: { required },
  volumeUnit: { id: {} },
  category: { id: { required } },
  itemUnit: { id: { required } },
  itemMinMaxValues: {
    $each: helpers.forEach({
      minValue: { required },
      maxValue: { required },
      departmentId: { required },
    })
  }
};

const v$ = useVuelidate(rules, form, { $scope: false });

const validate = async () => {
  return await v$.value.$validate();
};

const setDefault = () => {
  form.value = jsonClone(initialValue);

  v$.value.$reset();
};

const cancel = () => {
  emit('cancel');

  setDefault();
};

const success = async () => {
  emit('success');

  setDefault();
};

const save = async () => {
  if (await validate()) {
    try {
      loading.value = true;

      await ItemService[item.value ? 'update' : 'create'](form.value);

      window.$message?.success($t(`messages.${item.value ? 'update' : 'create'}`));

      success();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);

      window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
    } finally {
      loading.value = false;
    }
  }
};

const getUpdatingItem = async id => {
  try {
    loading.value = true

    const { data: response } = await ItemService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id;
    form.value.name = updateItem?.name || '';
    form.value.volume = updateItem?.volume || '';
    form.value.category.id = updateItem?.category?.id || null;
    form.value.itemUnit.id = updateItem?.itemUnit?.id || null;
    form.value.volumeUnit.id = updateItem?.volumeUnit?.id || null;
    form.value.itemMinMaxValues = updateItem?.itemMinMaxValues || [];

    form.value.status = updateItem?.status;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
};

const copyItem = (item) => {
  form.value.itemMinMaxValues.push({
    ...item,
    departmentId: null,
  })
}

const addItem = () => {
  form.value.itemMinMaxValues.push({
    minValue: '',
    maxValue: '',
    departmentId: null,
  })
}

const removeItem = (index) => {
  form.value.itemMinMaxValues.splice(index, 1)
}

const getItemUnitList = async () => {
  try {
    const { data: response } = await ItemUnitService.list({
      limit: 1000,
      page: 0,
      search: {
        value: "",
      }
    });

    itemUnitList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const getItemCategoryList = async () => {
  try {
    const { data: response } = await ItemCategoryService.list({
      limit: 1000,
      page: 0,
      search: {
        value: "",
      }
    });

    itemCategoryList.value = response.data.list;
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

watch(
  [item, isOpen],
  () => {
    if (isOpen.value) {
      setDefault();

      if (item.value) {
        getUpdatingItem(item.value?.id);
      }

      getItemCategoryList()
      getDepartmentList()
      getItemUnitList()
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-7xl" :title="$t(item ? 'update-item' : 'add-item')" :show="isOpen" preset="card" @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CTreeSelect v-model:value="form.category.id" :disabled="loading" class="col-span-12 md:col-span-4"
        :label="$t('itemCategory')" :options="itemCategoryList" :schema="v$.category.id"
        :render-label="item => getSelectLabel(item, 'name')" value-field="id" />
      <CTreeSelect v-model:value="form.itemUnit.id" :disabled="loading" class="col-span-12 md:col-span-4"
        :label="$t('itemUnit')" :options="itemUnitList" :schema="v$.itemUnit.id"
        :render-label="item => getSelectLabel(item, 'name')" value-field="id" />
      <CInput v-model:value="form.name" :disabled="loading" class="col-span-12 md:col-span-4" :label="$t('name')"
        :schema="v$.name" />
      <CInputNumber v-model:value="form.volume" :disabled="loading" class="col-span-12 md:col-span-4"
        :label="$t('volume')" :schema="v$.volume" />
      <CTreeSelect v-model:value="form.volumeUnit.id" :disabled="loading" class="col-span-12 md:col-span-4"
        :label="$t('volumeUnit')" :options="itemUnitList" :schema="v$.volumeUnit.id"
        :render-label="item => getSelectLabel(item, 'name')" value-field="id" />

      <div class="col-span-12 overflow-x-auto">
        <n-table :single-line="false" size="small">
          <thead>
            <tr>
              <th>№</th>
              <th>{{ $t('minValue') }}</th>
              <th>{{ $t('maxValue') }}</th>
              <th>{{ $t('department') }}</th>
              <th style="text-align: center;">{{ $t('actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="form.itemMinMaxValues?.length">
              <tr v-for="(item, index) in form.itemMinMaxValues" :key="index">
                <td>{{ index + 1 }}</td>
                <td>
                  <CInputNumber v-model:value="item.minValue" :disabled="loading" :placeholder="$t('minValue')"
                    :schema="v$.itemMinMaxValues.$each.$response.$data[index].minValue" :error-text="false" />
                </td>
                <td>
                  <CInputNumber v-model:value="item.maxValue" :disabled="loading" :placeholder="$t('maxValue')"
                    :schema="v$.itemMinMaxValues.$each.$response.$data[index].maxValue" :error-text="false" />
                </td>
                <td class="min-w-[400px]">
                  <CTreeSelect v-model:value="item.departmentId" :disabled="loading"
                    :options="treeListWithDisabledIds(departmentList, form.itemMinMaxValues?.map((value, key) => key !== index ? value?.departmentId : null))"
                    :schema="v$.itemMinMaxValues.$each.$response.$data[index].departmentId"
                    :render-label="item => getSelectLabel(item, 'name')" value-field="id" :error-text="false" />
                </td>
                <td class="flex flex-row justify-center">
                  <ButtonIcon icon="tabler:copy" icon-class="!text-primary" @click="copyItem(item)" />
                  <ButtonIcon icon="tabler:plus" icon-class="!text-primary" @click="addItem()" />
                  <ButtonIcon icon="tabler:minus" icon-class="!text-error" @click="removeItem(index)"
                    :disabled="form.itemMinMaxValues?.length === 1" />
                </td>
              </tr>
            </template>
            <template v-else>
              <tr>
                <td colspan="100">
                  <NButton class="w-full" size="medium" strong secondary type="primary" :loading="loading"
                    @click="addItem">
                    {{ $t('addMinMaxValue') }}
                  </NButton>
                </td>
              </tr>
            </template>
          </tbody>
        </n-table>
      </div>
    </div>
    <template #footer>
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton size="medium" type="primary" :loading="loading" @click="save">
          {{ $t('save') }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>
