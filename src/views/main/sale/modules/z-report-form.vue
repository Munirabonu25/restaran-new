<script setup>
import { ref, toRefs, watch } from 'vue';
import { helpers, required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { TokenService } from '@/services/token.service';
import { ZetReportService } from '@/services/main/zet-report.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { useRouter } from 'vue-router';

const router = useRouter()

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
  password: '',

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const passwordMustBe12345 = helpers.withMessage(
  () => $t('passwordMustBe12345'),
  value => value === '12345'
);

const rules = {
  password: { required, passwordMustBe12345 },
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

      const { data: response } = await ZetReportService.create(item.value?.id);

      window.$message?.success(response?.message || $t('messages.create'));

      TokenService.setZetReportId(response.data)

      success();

      router.push('/main/candidate/pending-unpaid')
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
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-md" :title="$t('createZetReport')" :show="isOpen" preset="card" @close="cancel">
    <div>
      <h2 class="mr-auto text-[18px] font-semibold">
        {{ $t('password') }}:
        <span class="text-success">
          12345
        </span>
      </h2>
    </div>
    <div class="grid grid-cols-12 gap-2">
      <CInput v-model:value="form.password" :disabled="loading" class="col-span-12" :schema="v$.password" />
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
