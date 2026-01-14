<script setup>
import { ref, toRefs, watch } from 'vue';
import { required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  title: {
    type: String,
    default: ''
  },
  positiveText: {
    type: String,
    default: 'save'
  },
  negativeText: {
    type: String,
    default: 'cancel'
  },
  positiveButtonProps: {
    type: Object,
    default: () => ({})
  }
});

const { isOpen } = toRefs(props);

const loading = ref(false);

const initialValue = {
  comment: '',

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  comment: { required },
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

  // setDefault();
};

const success = async () => {
  emit('success', form.value);

  setDefault();
};

const save = async () => {
  if (await validate()) {
    success();
  }
};

watch(
  [isOpen],
  () => {
    if (isOpen.value) {
      setDefault();
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-md" :title="$t(`${props.title}`)" :show="isOpen" preset="card" @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CInput v-model:value="form.comment" :disabled="loading" class="col-span-12" :label="$t('comment')"
        :schema="v$.comment" />
    </div>
    <template #footer>
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t(negativeText) }}
        </NButton>
        <NButton size="medium" type="primary" :loading="loading" @click="save" v-bind="positiveButtonProps">
          {{ $t(positiveText) }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>
