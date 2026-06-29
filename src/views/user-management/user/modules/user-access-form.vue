<script setup>
import { ref, toRefs, watch } from 'vue';
import { UserService } from '@/services/main/user.service';
import { DepartmentService } from '@/services/main/department.service';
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

const loading = ref(false);
const departmentList = ref([]);

const initialValue = {
  departmentIds: [],
};

const form = ref(jsonClone(initialValue));

const setDefault = () => {
  form.value = jsonClone(initialValue);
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
  try {
    loading.value = true;

    const payload = {
      departmentIds: form.value.departmentIds
    }

    await UserService.setDepartmentAccess(form.value.id, payload);

    window.$message?.success($t(`messages.${item.value ? 'update' : 'create'}`));

    success();
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false;
  }
};

const handleCheckedKeys = keys => form.value.departmentIds = keys;

const getUpdatingItem = async id => {
  try {
    loading.value = true

    const { data: response } = await UserService.get(id);

    const updateItem = response.data;

    form.value = {
      id: updateItem?.id,
      departmentIds: updateItem?.accessDepartmentIds || []
    };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
};

const getDepartmentList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: ''
      }
    };

    const { data: response } = await DepartmentService.list(payload);

    departmentList.value = response.data.list;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
};

watch(
  [item, isOpen],
  () => {
    if (isOpen.value) {
      setDefault();
      getDepartmentList();

      if (item.value) {
        getUpdatingItem(item.value?.id);
      }
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-3xl" :title="$t('setDepartmentAccess')" :show="isOpen" preset="card" @close="cancel">
    <div>
      <n-tree :show-line="true" :data="departmentList" checkable expand-on-click selectable label-field="name"
        key-field="id" :checked-keys="form.departmentIds" @update:checked-keys="handleCheckedKeys" />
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
