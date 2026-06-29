<script setup>
import { ref, toRefs, watch } from 'vue';
import { required, minValue } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { TableclothService } from '@/services/main/tablecloth.service';
import { DepartmentService } from '@/services/main/department.service';
import { HallService } from '@/services/main/hall.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { getSelectLabel } from '@/utils/helper';

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  item: {
    type: Object
  },
  isOpen: {
    type: Boolean,
    default: false
  },
  departmentId: {
    type: [String, Number]
  },
  hallId: {
    type: [String, Number]
  }
});

const { item, isOpen } = toRefs(props);

const loading = ref(false);
const departmentList = ref([]);
const hallList = ref([]);

const initialValue = {
  name: '',
  departmentId: null,
  hallId: null,
  numberOfTable: 0,

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  name: { required },
  departmentId: { required },
  hallId: { required },
  numberOfTable: { required, minValue: minValue(1) },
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

      await TableclothService[item.value ? 'update' : 'create'](form.value);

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

const getDepartmentList = async () => {
  try {
    const payload = { page: 0, limit: 1000, search: { value: '' } };

    const { data: response } = await DepartmentService.list(payload);

    departmentList.value = response.data.list;
  } catch (error) {
    console.log(error);
  }
};

const getHallList = async id => {
  hallList.value = [];

  if (!id) return;

  try {
    const { data: response } = await HallService.listByDepartmentId(id);

    hallList.value = response.data;
  } catch (error) {
    console.log(error);
  }
};

watch(() => form.value.departmentId, id => {
  getHallList(id);
});

watch(
  [item, isOpen],
  () => {
    if (isOpen.value) {
      setDefault();

      getDepartmentList();

      if (item.value) {
        form.value.id = item.value?.id;
        form.value.name = item.value?.name || '';
        form.value.numberOfTable = item.value?.numberOfTable || 0;
        form.value.departmentId = props.departmentId;
        form.value.hallId = props.hallId;

        getHallList(props.departmentId);
      } else {
        form.value.departmentId = props.departmentId;
        form.value.hallId = props.hallId;

        getHallList(props.departmentId);
      }
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-md" :title="$t(item ? 'update-tablecloth' : 'tableclothController.create_title')" :show="isOpen"
    preset="card" @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CTreeSelect v-model:value="form.departmentId" :disabled="loading" class="col-span-12" :label="$t('department')"
        :options="departmentList" :schema="v$.departmentId" :render-label="item => getSelectLabel(item, 'name')"
        value-field="id" />
      <CSelect v-model:value="form.hallId" :disabled="loading" class="col-span-12" :label="$t('hall')"
        :options="hallList" :schema="v$.hallId" label-field="name" value-field="id" />
      <CInput v-model:value="form.name" :disabled="loading" class="col-span-12" :label="$t('name')" :schema="v$.name" />
      <CInputNumber v-model:value="form.numberOfTable" :disabled="loading" class="col-span-12"
        :label="$t('tableclothController.count')" :min="1" :schema="v$.numberOfTable" />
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
