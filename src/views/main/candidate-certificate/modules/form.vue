<script setup>
import { computed, ref, toRefs, watch } from 'vue';
import { required, requiredIf } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { EmployeeService } from '@/services/main/employee.service'
import { CandidateService } from '@/services/main/candidate.service';
import { AttachmentService } from '@/services/main/attachment.service'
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

let baseUrl = import.meta.env.VITE_SERVICE_BASE_URL;

const { serviceId, isOpen } = toRefs(props);

const commissionMemberList = ref([])
const loading = ref(false);
const usageData = ref()

const initialValue = {
  files: [],
  summary: '',
  comment: '',
  certificateExpireDate: '',

  commissionMember: {
    id: null
  },

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  files: {
    required: requiredIf(() => is86.value)
  },
  comment: {
    // required: requiredIf(() => is86.value)
  },
  summary: {
    required: requiredIf(() => is83.value)
  },
  certificateExpireDate: {
    required: requiredIf(() => is83.value)
  },
  commissionMember: {
    id: {
      required: requiredIf(() => is83.value)
    }
  },
};

const v$ = useVuelidate(rules, form, { $scope: false });

const is86 = computed(() => usageData.value?.serviceTypeCode === '86')
const is83 = computed(() => usageData.value?.serviceTypeCode === '83')

const fields = computed(() => is86.value ? [
  { field: 'medicalCertificate' },
  { field: 'narcologyCertificate' },
  { field: 'psychiatricCertificate' },
  { field: 'additionalFile' },
] : [
  { field: 'medicalCertificate' },
  { field: 'additionalFile' },
])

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

      if (is83.value) {
        const payload = {
          ...form.value,
          id: serviceId.value
        }

        const { data: response } = await CandidateService.certificateIssued(payload);

        window.$message?.success(response?.message || $t(`messages.create`));

        success();
      } else if (is86.value) {
        const formData = new FormData()

        formData.append('comment', form.value.comment)

        if (form.value.files?.length) {
          form.value.files.forEach(file => {
            formData.append('files', file);
          });
        }

        const { data: response } = await CandidateService.uploadAndIssued(serviceId.value, formData);

        window.$message?.success(response?.message || $t(`messages.create`));

        success();
      }
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);

      window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
    } finally {
      loading.value = false;
    }
  }
};

const handleChange = (data) => {
  form.value.files = data?.fileList?.length ? data?.fileList?.map(item => item?.file) : []
}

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

const handlePaste = (event) => {
  const items = (event.clipboardData || event.originalEvent.clipboardData).items;
  let newFiles = [];

  for (let i = 0; i < items.length; i++) {
    if (items[i].kind === 'file') {
      newFiles.push(items[i].getAsFile());
    }
  }

  if (newFiles.length > 0) {
    if (!form.value.files) form.value.files = [];
    // Ensure we don't duplicate files if possible, but n-upload usually handles unique files by ID/object reference.
    // However, if we just push, it works.
    form.value.files = [...form.value.files, ...newFiles];

    window.$message?.success(`${$t('files.pasted')} ${newFiles.map(f => f.name).join(', ')}`);
  }
};

const downloadFile = async (file) => {
  // const link = document.createElement('a');
  // link.href = `${baseUrl}/${url}`;
  // link.download = `${baseUrl}/${url}`;
  // link.target = "_blank";
  // link.click();

  try {
    const response = await AttachmentService.download(file?.id);

    var fileURL = window.URL.createObjectURL(new Blob([response.data], response.headers));

    var fileLink = document.createElement('a');

    fileLink.href = fileURL;
    fileLink.setAttribute('download', file?.name);

    fileLink.click();
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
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

const getComissionMemberList = async () => {
  try {
    const { data: response } = await EmployeeService.list({
      limit: 10,
      page: 0,
      search: {
        value: "",
        departmentId: null,
        commissionMember: true
      }
    });

    commissionMemberList.value = response.data.list;
  } catch (error) {
    console.log(error);
  }
}

watch(
  [serviceId, isOpen],
  () => {
    if (serviceId.value && isOpen.value) {
      setDefault();
      getUsageService();
      getComissionMemberList();
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-md" :title="usageData?.serviceTypeName" :show="isOpen" preset="card" @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <div class="col-span-12">
        <!-- Tibbiy ko‘rik fayllari -->
        <div v-for="item in fields" :key="item.field">
          <h3 class="font-semibold">
            {{ $t(item.field) }}
          </h3>

          <div v-if="usageData?.[item.field]"
            class="flex items-center justify-between border rounded ps-2 bg-gray-50 dark:bg-gray-800">
            <div class="flex items-center gap-2 min-w-0">
              <SvgIcon icon="el:paper-clip" />

              <span class="truncate">
                {{ usageData[item.field]?.name || $t('fileNotFound') }}
              </span>
            </div>

            <ButtonIcon icon="solar:download-bold-duotone" iconClass="!text-success" :tooltipContent="$t('download')"
              size="small" :disabled="!usageData[item.field]?.id" @click="downloadFile(usageData[item.field])" />
          </div>

          <div v-else class="text-sm text-gray-400 italic">
            {{ $t('noFile') }}
          </div>
        </div>

        <!-- Laboratoriya fayllari -->
        <div v-if="usageData?.laboratoryAnswerUrl?.length" class="mt-4">
          <h3 class="mb-2 font-semibold">{{ $t('laboratoryFiles') }}</h3>
          <div class="space-y-2">
            <div v-for="(url, index) in usageData?.laboratoryAnswerUrl" :key="index"
              class="flex items-center justify-between border rounded ps-2 bg-gray-50 dark:bg-gray-800">
              <div class="flex items-center flex-row space-x-2">
                <SvgIcon icon="el:paper-clip" />
                <span class="truncate">
                  {{ $t('file') }} - {{ index + 1 }}
                </span>
              </div>
              <ButtonIcon icon="solar:download-bold-duotone" iconClass="!text-success" :tooltipContent="$t('download')"
                size="small" @click="downloadFile(url)" />
            </div>
          </div>
        </div>

        <div>
          <h3 class="font-semibold">
            {{ $t('comment') }}
          </h3>

          <div class="text-sm text-warning">
            {{ usageData?.comment || $t('noComment') }}
          </div>
        </div>
      </div>
      <div class="col-span-12 border" />
      <template v-if="is86">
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
        <CInput v-model:value="form.comment" :disabled="loading" class="col-span-12" :label="$t('comment')"
          :schema="v$.comment" type="text-area" />
      </template>
      <template v-if="is83">
        <CDatepicker v-model:value="form.certificateExpireDate" :schema="v$.certificateExpireDate"
          :label="$t('certificateExpireDate')" clearable class="col-span-12" />
        <CInput v-model:value="form.summary" :disabled="loading" class="col-span-12" :label="$t('summary')"
          :schema="v$.summary" type="text-area" />
        <CSelect v-model:value="form.commissionMember.id" :disabled="loading" class="col-span-12"
          :label="$t('commissionMember')" :options="commissionMemberList" :schema="v$.commissionMember.id"
          :render-label="item => `${item?.lastName || ''} ${item?.firstName || ''} ${item?.parentName || ''}`"
          value-field="id" />
      </template>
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
