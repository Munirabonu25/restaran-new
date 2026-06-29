<script setup>
import { ref, toRefs, watch } from 'vue';
import { required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { ContractService } from '@/services/main/contract.service';
import { ContractorService } from '@/services/main/contractor.service.js';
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

const contractorList = ref([]);
const loading = ref(false);

const initialValue = {
  description: '',
  contractorId: null,
  attachment: null,
  // status: "ACTIVE"
};

const form = ref(jsonClone(initialValue));

const rules = {
  contractorId: { required },
  description: { required },
  attachment: { required }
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
        attachment: form.value.attachment ? { id: form.value.attachment.id } : null
      };

      await ContractService[item.value ? 'update' : 'create'](payload);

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

    const { data: response } = await ContractService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id;
    form.value.description = updateItem?.description || '';
    form.value.contractorId = updateItem?.contractorId || null;
    form.value.attachment = updateItem?.attachment || null;

    // form.value.status = updateItem?.status;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
};

const getContractorList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: ''
      }
    }

    const { data: response } = await ContractorService.list(payload);

    contractorList.value = response?.data?.list;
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

      getContractorList()
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-md" :title="$t(item ? 'update-contract' : 'add-contract')" :show="isOpen" preset="card"
    @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CTreeSelect v-model:value="form.contractorId" :disabled="loading" class="col-span-12" :label="$t('buyer')"
        :options="contractorList" :schema="v$.contractorId" :render-label="item => getSelectLabel(item, 'name')"
        value-field="id" />
      <CInput v-model:value="form.description" :disabled="loading" class="col-span-12" :label="$t('description')" :schema="v$.description" />
      <CUpload v-model:value="form.attachment" :disabled="loading" class="col-span-12" :label="$t('contract')" :schema="v$.attachment" />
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
