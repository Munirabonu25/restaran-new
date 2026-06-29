<script setup>
import { ref, toRefs, watch } from 'vue';
import { required, requiredIf } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { UserService } from '@/services/main/user.service';
import { RoleService } from '@/services/main/role.service';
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
const roleList = ref([]);

const initialValue = {
  id: '',
  roleIds: [],
  username: '',
  password: ''
};

const form = ref(jsonClone(initialValue));

const rules = {
  roleIds: { required },
  username: { required },
  password: {
    required: requiredIf(function () {
      return !item.value;
    })
  }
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

      await UserService[item.value ? 'update' : 'create'](form.value);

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

    const { data: response } = await UserService.get(id);

    const updateItem = response.data;

    form.value = {
      password: '',
      id: updateItem?.id,
      status: updateItem?.status,
      username: updateItem?.username,
      roleIds: updateItem?.roles?.map(item => item.id) || []
    };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
};

const getRoleList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: ''
      }
    };

    const { data: response } = await RoleService.list(payload);

    roleList.value = response.data.list;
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
      getRoleList();

      if (item.value) {
        getUpdatingItem(item.value?.id);
      }
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-md" :title="$t(item ? 'update-user' : 'add-user')" :show="isOpen" preset="card" @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CInput v-model:value="form.username" :disabled="loading" class="col-span-12" :label="$t('username')"
        :schema="v$.username" />
      <CInput v-model:value="form.password" :disabled="loading" class="col-span-12" :label="$t('password')"
        :schema="v$.password" type="password" show-password-on="click" />
      <CSelect v-model:value="form.roleIds" :disabled="loading" class="col-span-12" :label="$t('roles')"
        :options="roleList" :schema="v$.roleIds" multiple value-field="id" />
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
