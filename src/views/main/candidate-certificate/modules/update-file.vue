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
  files: [],

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  files: {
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

      const formData = new FormData();

      if (form.value.files?.length) {
        form.value.files.forEach(file => {
          formData.append('files', file);
        });
      }

      const { data: response } = await CandidateService.changeCertificateFile(serviceId.value, formData);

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

const getFileList = () => {
  const files = form.value.files;
  if (files && files.length > 0) {
    return files.map((file, index) => ({
      id: `file-${index}`,
      name: file.name,
      status: 'finished',
      file: file
    }));
  }
  return [];
};

const handleChange = (data) => {
  form.value.files = data?.fileList?.length ? data?.fileList?.map(item => item?.file) : []
}

const getUsageService = async () => {
  try {
    const { data: response } = await CandidateService.getUsageService(props.serviceId);

    usageData.value = response.data;
    // form.value.files = response.data?.attachments;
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
      <div class="col-span-12">
        <n-upload directory-dnd @change="handleChange" :file-list="getFileList()" multiple>
          <n-upload-dragger :class="{ 'border-red-500 bg-red-50 dark:bg-red-900/20': v$.files?.$error }"
            :status="'error'">
            <div class="flex flex-row items-center">
              <n-icon size="48" :depth="3">
                <SvgIcon icon="solar:cloud-upload-bold-duotone" />
              </n-icon>
              <n-text style="font-size: 16px">
                {{ $t('clickOrDrag') }}
              </n-text>
            </div>
            <div class="mt-2" @click.stop>
              <n-input readonly size="small" :placeholder="$t('paste_here_ctrl_v') || 'Paste (Ctrl+V) here'"
                @paste="handlePaste" />
            </div>
          </n-upload-dragger>
        </n-upload>
        <p v-if="v$.files?.$error" class="mt-[2px] text-sm text-error">
          {{ $t('error.empty') }}
        </p>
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
