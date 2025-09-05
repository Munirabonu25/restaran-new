<script setup>
import { ref, toRefs, watch } from 'vue';
import { required } from '@vuelidate/validators';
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
  file: null,
  comment: '',

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  file: { required },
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

      const formData = new FormData();

      formData.append('file', form.value.file);
      formData.append('comment', form.value.comment);

      const { data: response } = await CandidateService.medicalDocumentUpload(serviceId.value, formData);

      window.$message?.success(response?.message || $t(`messages.create`));

      success();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);

      window.$message?.error(error.response?.data?.error || $t('errorMessage'));
    } finally {
      loading.value = false;
    }
  }
};

const handleChange = (data) => {
  form.value.file = data?.fileList?.[0]?.file || null
}

const getUsageService = async () => {
  try {
    const { data: response } = await CandidateService.getUsageService(props.serviceId);

    usageData.value = response.data;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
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
      <div class="col-span-12">
        <n-upload directory-dnd :max="1" @change="handleChange">
          <n-upload-dragger :class="{ 'border-red-500 bg-red-50 dark:bg-red-900/20': v$.file?.$error }"
            :status="'error'">
            <div style="margin-bottom: 12px">
              <n-icon size="48" :depth="3">
                <SvgIcon icon="solar:cloud-upload-bold-duotone" />
              </n-icon>
            </div>
            <n-text style="font-size: 16px">
              {{ $t('clickOrDrag') }}
            </n-text>
          </n-upload-dragger>
        </n-upload>
        <p v-if="v$.file?.$error" class="mt-[2px] text-sm text-error">
          {{ $t('error.empty') }}
        </p>
      </div>

      <CInput v-model:value="form.comment" :disabled="loading" class="col-span-12" :label="$t('comment')"
        :schema="v$.comment" />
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
