<script setup>
import { ref, toRefs, watch } from 'vue';
import { required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { ContractorService } from '@/services/main/contractor.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';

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

const contractorList = ref([])
const loading = ref(false);

const initialValue = {
  operation: '',
  debitContractor: '',

  contractor: {
    id: null
  },

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  operation: { required },
  debitContractor: { required },

  contractor: { id: { required } },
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

      await ContractorService.saldoBalanceTopUp(form.value);

      window.$message?.success($t(`messages.saved`));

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

const getContractorList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: '',
        contractorType: 'BUYER'
      }
    }

    const { data: response } = await ContractorService.list(payload);

    contractorList.value = response.data.list;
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
      getContractorList();

      if (item.value?.contractor?.id) {
        form.value.contractor.id = item.value?.contractor?.id
      }
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-md" :title="$t('balanceTopUp')" :show="isOpen" preset="card" @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CSelect v-model:value="form.contractor.id" :disabled="loading" class="col-span-12" :label="$t('BUYER')"
        :options="contractorList" :schema="v$.contractor.id" :render-label="item => item?.name" value-field="id" />
      <CInput v-model:value="form.operation" :disabled="loading" class="col-span-12" :label="$t('operation')"
        :schema="v$.operation" />
      <CInputNumber v-model:value="form.debitContractor" :disabled="loading" class="col-span-12"
        :label="$t('debitContractor')" :schema="v$.debitContractor" />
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
