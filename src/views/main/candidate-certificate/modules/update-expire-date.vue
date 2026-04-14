<script setup>
import { computed, ref, toRefs, watch } from 'vue';
import { required, requiredIf } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { CandidateService } from '@/services/main/candidate.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  serviceId: {
    type: String
  },
  isOpen: {
    type: Boolean,
    default: false
  }
});

const { serviceId, isOpen } = toRefs(props);

const loading = ref(false);
const usageData = ref()

const initialValue = {
  certificateExpireDate: '',

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  certificateExpireDate: {
    required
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

      const payload = {
        ...form.value,
        id: serviceId.value
      }

      const { data: response } = await CandidateService.updateExpireDate(payload);

      window.$message?.success(response?.message || $t(`messages.create`));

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

const getUsageService = async () => {
  try {
    const { data: response } = await CandidateService.getUsageService(props.serviceId);

    usageData.value = response.data;
    form.value.certificateExpireDate = response.data?.certificateExpireDate;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

watch(
  [serviceId, isOpen],
  () => {
    if (serviceId.value && isOpen.value) {
      setDefault();
      getUsageService();
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-md" :title="usageData?.serviceTypeName" :show="isOpen" preset="card" @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CDatepicker v-model:value="form.certificateExpireDate" :schema="v$.certificateExpireDate"
        :label="$t('certificateExpireDate')" clearable class="col-span-12" />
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
