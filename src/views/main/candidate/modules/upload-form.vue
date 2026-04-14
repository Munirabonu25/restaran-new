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
  comment: '',
  additionalFile: null,
  medicalCertificate: null,
  narcologyCertificate: null,
  psychiatricCertificate: null,

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const is86 = computed(() => usageData.value?.serviceTypeCode === '86')

const rules = {
  additionalFile: {},
  comment: {required},
  medicalCertificate: { required },
  narcologyCertificate: {
    required: requiredIf(() => is86.value)
  },
  psychiatricCertificate: {
    required: requiredIf(() => is86.value)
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

const fields = computed(() => is86.value ? [
  { field: 'medicalCertificate' },
  { field: 'narcologyCertificate' },
  { field: 'psychiatricCertificate' },
  { field: 'additionalFile' },
] : [
  { field: 'medicalCertificate' },
  { field: 'additionalFile' },
])

const save = async () => {
  if (await validate()) {
    try {
      loading.value = true;

      const formData = new FormData();

      formData.append('comment', form.value.comment);
      formData.append('additionalFile', form.value.additionalFile);
      formData.append('medicalCertificate', form.value.medicalCertificate);
      formData.append('narcologyCertificate', form.value.narcologyCertificate);
      formData.append('psychiatricCertificate', form.value.psychiatricCertificate);

      const { data: response } = await CandidateService.medicalDocumentUpload(serviceId.value, formData);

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

const handleChange = (field, event) => {
  form.value[field] = event?.fileList?.[0]?.file || null
}

const getFileList = (field) => {
  const file = form.value[field];
  if (file && file instanceof File) {
    return [{
      id: field,
      name: file.name,
      status: 'finished',
      file: file
    }];
  }
  return [];
};

const handlePaste = (event, field) => {
  const items = (event.clipboardData || event.originalEvent.clipboardData).items;
  let file = null;

  for (let i = 0; i < items.length; i++) {
    if (items[i].kind === 'file') {
      file = items[i].getAsFile();
      break;
    }
  }

  if (file) {
    form.value[field] = file;

    window.$message?.success(`${$t('files.pasted')} ${file?.name}`);
  }
};

const getUsageService = async () => {
  try {
    const { data: response } = await CandidateService.getUsageService(props.serviceId);

    usageData.value = response.data;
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
  <NModal :class="is86 ? 'w-6xl' : 'w-3xl'" :title="usageData?.serviceTypeName" :show="isOpen" preset="card"
    @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <div v-for="(item, index) in fields" :key="index"
        :class="is86 ? 'col-span-12 md:col-span-6 lg:col-span-3' : 'col-span-12 md:col-span-6'">
        <n-upload directory-dnd :max="1" :file-list="getFileList(item?.field)"
          @change="event => handleChange(item?.field, event)">
          <n-upload-dragger :class="{ 'border-red-500 bg-red-50 dark:bg-red-900/20': v$?.[item?.field]?.$error }"
            :status="'error'">
            <div class="flex flex-row items-center">
              <n-icon size="48" :depth="3">
                <SvgIcon icon="solar:cloud-upload-bold-duotone" />
              </n-icon>
              <n-text style="font-size: 16px">
                {{ $t(`${item?.field}`) }}
              </n-text>
            </div>
            <div class="mt-2" @click.stop>
              <n-input readonly size="small" :placeholder="$t('paste_here_ctrl_v')"
                @paste="(e) => handlePaste(e, item?.field)" />
            </div>
          </n-upload-dragger>
        </n-upload>
        <p v-if="v$?.[item?.field]?.$error" class="mt-[2px] text-sm text-error">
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
