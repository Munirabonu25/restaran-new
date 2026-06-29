<script setup>
import { ref, toRefs, watch } from 'vue';
import { required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { MxikCodeService } from '@/services/main/mxik-code.service';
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

const loading = ref(false);

const initialValue = {
  classNameUz: '',
  classNameRu: '',
  groupNameUz: '',
  groupNameRu: '',
  mxikCode: '',
  mxikNameUz: '',
  mxikNameRu: '',
  positionNameUz: '',
  positionNameRu: '',

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  classNameUz: { required },
  classNameRu: { required },
  groupNameUz: { required },
  groupNameRu: { required },
  mxikCode: { required },
  mxikNameUz: { required },
  mxikNameRu: { required },
  positionNameUz: { required },
  positionNameRu: { required },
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

      await MxikCodeService[item.value ? 'update' : 'create'](form.value);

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

watch(
  [item, isOpen],
  () => {
    if (isOpen.value) {
      setDefault();

      if (item.value) {
        form.value.id = item.value?.id;
        form.value.classNameUz = item.value?.classNameUz || '';
        form.value.classNameRu = item.value?.classNameRu || '';
        form.value.groupNameUz = item.value?.groupNameUz || '';
        form.value.groupNameRu = item.value?.groupNameRu || '';
        form.value.mxikCode = item.value?.mxikCode || '';
        form.value.mxikNameUz = item.value?.mxikNameUz || '';
        form.value.mxikNameRu = item.value?.mxikNameRu || '';
        form.value.positionNameUz = item.value?.positionNameUz || '';
        form.value.positionNameRu = item.value?.positionNameRu || '';
        form.value.status = item.value?.status;
      }
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-lg" :title="$t(item ? 'update-mxikCode' : 'mxikCode.create_title')" :show="isOpen" preset="card"
    @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CInput v-model:value="form.mxikCode" :disabled="loading" class="col-span-12" :label="$t('mxikCode.title')"
        :schema="v$.mxikCode" />
      <CInput v-model:value="form.groupNameUz" :disabled="loading" class="col-span-12 md:col-span-6"
        :label="$t('mxikCode.groupNameUz')" :schema="v$.groupNameUz" />
      <CInput v-model:value="form.groupNameRu" :disabled="loading" class="col-span-12 md:col-span-6"
        :label="$t('mxikCode.groupNameRu')" :schema="v$.groupNameRu" />
      <CInput v-model:value="form.classNameUz" :disabled="loading" class="col-span-12 md:col-span-6"
        :label="$t('mxikCode.classNameUz')" :schema="v$.classNameUz" />
      <CInput v-model:value="form.classNameRu" :disabled="loading" class="col-span-12 md:col-span-6"
        :label="$t('mxikCode.classNameRu')" :schema="v$.classNameRu" />
      <CInput v-model:value="form.positionNameUz" :disabled="loading" class="col-span-12 md:col-span-6"
        :label="$t('mxikCode.positionNameUz')" :schema="v$.positionNameUz" />
      <CInput v-model:value="form.positionNameRu" :disabled="loading" class="col-span-12 md:col-span-6"
        :label="$t('mxikCode.positionNameRu')" :schema="v$.positionNameRu" />
      <CInput v-model:value="form.mxikNameUz" :disabled="loading" class="col-span-12 md:col-span-6"
        :label="$t('mxikCode.mxikNameUz')" :schema="v$.mxikNameUz" />
      <CInput v-model:value="form.mxikNameRu" :disabled="loading" class="col-span-12 md:col-span-6"
        :label="$t('mxikCode.mxikNameRu')" :schema="v$.mxikNameRu" />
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
