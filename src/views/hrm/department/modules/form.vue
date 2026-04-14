<script setup>
import { ref, toRefs, watch } from 'vue';
import { required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { DepartmentService } from '@/services/main/department.service';
import { BankService } from '@/services/main/bank.service';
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
  inn: '',
  name: '',
  code: '',
  address: '',
  parentId: null,
  accountNumber: '',
  isWarehouse: false,

  bank: {
    id: null
  },

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  inn: {},
  address: {},
  parentId: {},
  isWarehouse: {},
  accountNumber: {},
  code: { required },
  name: { required },

  bank: {
    id: {},
  },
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

      await DepartmentService[item.value?.id ? 'update' : 'create'](form.value);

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

    const { data: response } = await DepartmentService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id;
    form.value.inn = updateItem?.inn || '';
    form.value.name = updateItem?.name || '';
    form.value.code = updateItem?.code || '';
    form.value.address = updateItem?.address || '';
    form.value.parentId = updateItem?.parentId || null;
    form.value.isWarehouse = updateItem?.isWarehouse || false;
    form.value.accountNumber = updateItem?.accountNumber || '';

    form.value.bank.id = updateItem?.bank?.id || null;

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
  <NModal class="w-md" :title="$t(item ? 'update-department' : 'add-department')" :show="isOpen" preset="card"
    @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CTreeSelect v-if="!item?.id || item?.parentId" v-model:value="form.parentId" :disabled="loading"
        class="col-span-12" :label="$t('department')"
        :options="item?.id ? treeListWithDisabledIds(parentList, [item?.id]) : parentList" :schema="v$.parentId"
        :render-label="item => getSelectLabel(item, 'name')" value-field="id" />
      <CInput v-model:value="form.name" :disabled="loading" class="col-span-12" :label="$t('name')" :schema="v$.name" />
      <CInput v-model:value="form.inn" :disabled="loading" class="col-span-12" :label="$t('inn')" :schema="v$.inn" />
      <CInput v-model:value="form.accountNumber" :disabled="loading" class="col-span-12" :label="$t('accountNumber')"
        :schema="v$.accountNumber" />
      <CInput v-model:value="form.code" :disabled="loading" class="col-span-12" :label="$t('departmentCode')"
        :schema="v$.code" />
      <CInput v-model:value="form.address" :disabled="loading" class="col-span-12" :label="$t('address')"
        :schema="v$.address" />
      <CSelect v-model:value="form.bank.id" :disabled="loading" class="col-span-12" :label="$t('bank')"
        :options="bankList" :schema="v$.bank.id" :render-label="item => getSelectLabel(item, 'name')"
        value-field="id" />
      <div class="col-span-12 md:col-span-6 flex items-center">
        <n-checkbox v-model:checked="form.isWarehouse">
          {{ $t('isWarehouse') }}
        </n-checkbox>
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
