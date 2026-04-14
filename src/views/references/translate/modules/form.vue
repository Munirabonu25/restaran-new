<script setup>
import { ref, toRefs, watch } from 'vue';
import { required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { LangService } from '@/services/lang.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { toCyrill, toLatin } from '@/locales/translate';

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
  localeName: {
    uz: '',
    ru: '',
    lt: '',
    en: '',
  },
  code: ''
};

const form = ref(jsonClone(initialValue));

const rules = {
  localeName: {
    uz: { required },
    lt: { required },
    en: { required },
    ru: { required },
  },
  code: { required }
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

      await LangService[item.value ? 'update' : 'create'](form.value);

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

    const { data: response } = await LangService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id
    form.value.localeName.lt = updateItem?.localeName?.lt
    form.value.localeName.uz = updateItem?.localeName?.uz
    form.value.localeName.ru = updateItem?.localeName?.ru
    form.value.localeName.en = updateItem?.localeName?.en
    form.value.code = updateItem?.code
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
  <NModal class="w-md" :title="$t(item ? 'update' : 'add')" :show="isOpen" preset="card" @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CInput v-model:value="form.localeName.lt" :disabled="loading" class="col-span-12" :label="$t('uzbekLatin')"
        :schema="v$.localeName.lt" translate @translate="form.localeName.lt = toLatin(form.localeName.uz)">
        <template #suffix>
          <ButtonIcon size="small" icon="heroicons:language"
            @click="form.localeName.lt = toLatin(form.localeName.uz)" />
        </template>
      </CInput>
      <CInput v-model:value="form.localeName.uz" :disabled="loading" class="col-span-12" :label="$t('uzbekKrill')"
        :schema="v$.localeName.uz" >
        <template #suffix>
          <ButtonIcon size="small" icon="heroicons:language"
            @click="form.localeName.uz = toCyrill(form.localeName.lt)" />
        </template>
      </CInput>
      <CInput v-model:value="form.localeName.ru" :disabled="loading" class="col-span-12" :label="$t('russian')"
        :schema="v$.localeName.ru" />
      <CInput v-model:value="form.localeName.en" :disabled="loading" class="col-span-12" :label="$t('english')"
        :schema="v$.localeName.en" />
      <CInput v-model:value="form.code" :disabled="loading" class="col-span-12" :label="$t('code')" :schema="v$.code" />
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
