<script setup>
import { ref, toRefs, watch } from 'vue';
import { required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { ItemCategoryService } from '@/services/main/item-category.service';
import { BankService } from '@/services/main/bank.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { getSelectLabel } from '@/utils/helper';

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  item: {
    type: Object
  },
  isOpen: {
    type: Boolean,
    default: false
  },
  parentList: {
    type: Array,
    default: []
  }
});

const { item, isOpen } = toRefs(props);

const loading = ref(false);
const bankList = ref([])

const initialValue = {
  name: '',
  parentId: null,

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  parentId: {},
  name: { required },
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

      await ItemCategoryService[item.value?.id ? 'update' : 'create'](form.value);

      window.$message?.success($t(`messages.${item.value?.id ? 'update' : 'create'}`));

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

    const { data: response } = await ItemCategoryService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id;
    form.value.name = updateItem?.name || '';
    form.value.parentId = updateItem?.parentId || null;

    form.value.status = updateItem?.status;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
};

const getBankList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 10000,
      search: {
        value: ''
      }
    }

    const { data: response } = await BankService.list(payload);

    bankList.value = response.data.list;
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
      getBankList();

      if (item.value?.id) {
        getUpdatingItem(item.value?.id);
      } else if (item.value?.parentId) {
        form.value.parentId = item.value?.parentId
      }
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-md" :title="$t(item ? 'update-item-category' : 'add-item-category')" :show="isOpen" preset="card"
    @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CTreeSelect v-model:value="form.parentId" :disabled="loading" class="col-span-12" :label="$t('itemCategory')"
        :options="parentList" :schema="v$.parentId" :render-label="item => getSelectLabel(item, 'name')"
        value-field="id" />
      <CInput v-model:value="form.name" :disabled="loading" class="col-span-12" :label="$t('name')" :schema="v$.name" />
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
