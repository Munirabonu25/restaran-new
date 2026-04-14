<script setup>
import { ref, toRefs, watch } from 'vue';
import { required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { CandidateService } from '@/services/main/candidate.service';
import { DiseaseTypeService } from '@/services/main/disease-type.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { getSelectLabel } from '@/utils/helper';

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

const diseaseTypeList = ref([]);
const loading = ref(false);
const usageData = ref()

const initialValue = {
  illnessIds: [],

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  illnessIds: { required },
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

      const { data: response } = await CandidateService.diagnosedIllness(serviceId.value, form.value.illnessIds);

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
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const getDiseaseTypeList = async () => {
  try {
    const { data: response } = await DiseaseTypeService.list({
      limit: 1000,
      page: 0,
      search: {
        value: ""
      }
    });

    diseaseTypeList.value = response.data.list;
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
      getDiseaseTypeList();
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-md" :title="usageData?.serviceTypeName" :show="isOpen" preset="card" @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CSelect v-model:value="form.illnessIds" :disabled="loading" class="col-span-12"
        :label="$t('diseaseType')" :options="diseaseTypeList" :schema="v$.illnessIds"
        :render-label="item => getSelectLabel(item, 'name')" value-field="id" multiple />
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
