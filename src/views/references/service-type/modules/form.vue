<script setup>
import { ref, toRefs, watch } from 'vue';
import { required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { LaboratoryTestNameService } from '@/services/main/laboratory-test-name.service';
import { ServiceTypeService } from '@/services/main/service-type.service';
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

const laboratoryTestNameList = ref([]);
const loading = ref(false);

const initialValue = {
  name: '',
  code: '',
  // price: '',
  laboratoryTestNameIds: [],

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  code: { required },
  name: { required },
  // price: { required },
  laboratoryTestNameIds: {},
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

      await ServiceTypeService[item.value ? 'update' : 'create'](form.value);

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

    const { data: response } = await ServiceTypeService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id;
    form.value.code = updateItem?.code || '';
    form.value.name = updateItem?.name || '';
    // form.value.price = updateItem?.price || '';
    form.value.laboratoryTestNameIds = updateItem?.laboratoryTestNames?.map(item => item?.id) || [];

    form.value.status = updateItem?.status;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
};

const getLaboratoryTestNameList = async () => {
  try {
    const { data: response } = await LaboratoryTestNameService.list({
      limit: 1000,
      page: 0,
      search: {
        value: ""
      }
    });

    laboratoryTestNameList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

watch(
  [item, isOpen],
  () => {
    if (isOpen.value) {
      setDefault();

      if (item.value) {
        getUpdatingItem(item.value?.id);
      }

      getLaboratoryTestNameList()
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-md" :title="$t(item ? 'update-serviceType' : 'add-serviceType')" :show="isOpen" preset="card"
    @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CInput v-model:value="form.name" :disabled="loading" class="col-span-12" :label="$t('name')" :schema="v$.name" />
      <!-- <CInputNumber v-model:value="form.price" :disabled="loading" class="col-span-12" :label="$t('price')" -->
      <!--   :schema="v$.price" /> -->
      <CInput v-model:value="form.code" disabled class="col-span-12" :label="$t('code')" :schema="v$.code" />

      <CSelect v-model:value="form.laboratoryTestNameIds" :disabled="loading" class="col-span-12"
        :label="$t('laboratoryTestName')" :options="laboratoryTestNameList" :schema="v$.laboratoryTestNameIds" multiple
        value-field="id" />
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
