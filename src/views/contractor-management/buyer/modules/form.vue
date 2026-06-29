<script setup>
import { ref, toRefs, watch } from 'vue';
import { required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { ContractorService } from '@/services/main/contractor.service';
import { DepartmentService } from '@/services/main/department.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { useRoute } from 'vue-router';

const emit = defineEmits(['cancel', 'success']);

const route = useRoute()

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

const departmentList = ref([]);
const loading = ref(false);

const initialValue = {
  inn: '',
  mfo: '',
  oked: '',
  name: '',
  address: '',
  phoneNumber: '',
  accountNumber: '',
  contractNumber: '',
  departmentId: null,
  organizationInformation: '',
  // contractorType: '',

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  mfo: {},
  oked: {},
  inn: { required },
  accountNumber: {},
  name: { required },
  address: { required },
  phoneNumber: { required },
  contractNumber: { required },
  organizationInformation: { required },
  // contractorType: { required },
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

      const payload = {
        ...form.value,
        contractorType: route.name?.includes('supplier') ? 'SUPPLIER' : 'BUYER'
      }

      await ContractorService[item.value ? 'update' : 'create'](payload);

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

    const { data: response } = await ContractorService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id;
    form.value.inn = updateItem?.inn || '';
    form.value.mfo = updateItem?.mfo || '';
    form.value.oked = updateItem?.oked || '';
    form.value.name = updateItem?.name || '';
    form.value.address = updateItem?.address || '';
    form.value.phoneNumber = updateItem?.phoneNumber || '';
    form.value.accountNumber = updateItem?.accountNumber || '';
    form.value.departmentId = updateItem?.departmentId || null;
    form.value.contractNumber = updateItem?.contractNumber || '';
    form.value.organizationInformation = updateItem?.organizationInformation || '';
    // form.value.contractorType = updateItem?.contractorType || '';

    form.value.status = updateItem?.status;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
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

watch(
  [item, isOpen],
  () => {
    if (isOpen.value) {
      setDefault();

      if (item.value) {
        getUpdatingItem(item.value?.id);
      }

      getDepartmentList()
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-md" :title="$t(item ? 'update-contractor' : 'add-contractor')" :show="isOpen" preset="card"
    @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CTreeSelect v-model:value="form.departmentId" :disabled="loading" class="col-span-12" :label="$t('department')"
        :options="departmentList" :schema="v$.departmentId" :render-label="item => getSelectLabel(item, 'name')"
        value-field="id" />
      <CInput v-model:value="form.name" :disabled="loading" class="col-span-12" :label="$t('name')" :schema="v$.name" />
      <CInput v-model:value="form.inn" :disabled="loading" class="col-span-12" :label="$t('inn')" :schema="v$.inn" />
      <CInput v-model:value="form.accountNumber" :disabled="loading" class="col-span-12" :label="$t('accountNumber')"
        :schema="v$.accountNumber" />
      <CInput v-model:value="form.mfo" :disabled="loading" class="col-span-12" :label="$t('mfo')" :schema="v$.mfo" />
      <CInput v-model:value="form.oked" :disabled="loading" class="col-span-12" :label="$t('oked')" :schema="v$.oked" />
      <CInput v-model:value="form.phoneNumber" :disabled="loading" class="col-span-12" :label="$t('phoneNumber')"
        :schema="v$.phoneNumber" v-maska="'+998 ## ### ## ##'" />
      <CInput v-model:value="form.address" :disabled="loading" class="col-span-12" :label="$t('address')"
        :schema="v$.address" />
      <CInput v-model:value="form.contractNumber" :disabled="loading" class="col-span-12" :label="$t('contractNumber')"
        :schema="v$.contractNumber" />
      <CInput v-model:value="form.organizationInformation" :disabled="loading" class="col-span-12"
        :label="$t('organizationInformation')" :schema="v$.organizationInformation" />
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
