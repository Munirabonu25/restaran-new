<script setup>
import { ref, toRefs, watch } from 'vue';
import { required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { PaymentTypeService } from '@/services/main/payment-type.service';
import { $t } from '@/locales';
import { toCyrill, toLatin } from '@/locales/translate';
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

const loading = ref(false);

const initialValue = {
  code: '',
  bankTransfer: false,

  name: {
    uz: "",
    lt: "",
    en: "",
    ru: ""
  },

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  bankTransfer: {},
  code: { required },
  name: {
    uz: { required },
    lt: { required },
    en: { required },
    ru: { required },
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

      await PaymentTypeService[item.value ? 'update' : 'create'](form.value);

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

    const { data: response } = await PaymentTypeService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id;
    form.value.code = updateItem?.code || '';
    form.value.name.uz = updateItem?.name.uz || '';
    form.value.name.lt = updateItem?.name.lt || '';
    form.value.name.en = updateItem?.name.en || '';
    form.value.name.ru = updateItem?.name.ru || '';
    form.value.bankTransfer = updateItem?.bankTransfer || false;

    form.value.status = updateItem?.status;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
};

watch(
  [item, isOpen],
  () => {
    if (isOpen.value) {
      setDefault();

      if (item.value) {
        getUpdatingItem(item.value?.id);
      }
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-md" :title="$t(item ? 'update-paymentType' : 'add-paymentType')" :show="isOpen" preset="card"
    @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CInput v-model:value="form.name.lt" :disabled="loading" class="col-span-12" :label="$t('uzbekLatin')"
        :schema="v$.lt" >
        <template #suffix>
          <ButtonIcon size="small" icon="heroicons:language" @click="form.name.lt = toLatin(form.name.uz)" />
        </template>
      </CInput>
      <CInput v-model:value="form.name.uz" :disabled="loading" class="col-span-12" :label="$t('uzbekKrill')"
        :schema="v$.uz" >
        <template #suffix>
          <ButtonIcon size="small" icon="heroicons:language" @click="form.name.uz = toCyrill(form.name.lt)" />
        </template>
      </CInput>
      <CInput v-model:value="form.name.ru" :disabled="loading" class="col-span-12" :label="$t('russian')"
        :schema="v$.ru" />
      <CInput v-model:value="form.name.en" :disabled="loading" class="col-span-12" :label="$t('english')"
        :schema="v$.en" />

      <CInput v-model:value="form.code" disabled class="col-span-12" :label="$t('code')" :schema="v$.code" />

      <div class="col-span-12 md:col-span-6 flex items-center">
        <n-checkbox v-model:checked="form.bankTransfer">
          {{ $t('bankTransfer') }}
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
