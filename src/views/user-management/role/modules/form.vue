<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { RoleService } from '@/services/main/role.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter()
const route = useRoute()

const permissionList = ref([]);
const loading = ref(false);

const initialValue = {
  id: "",
  name: "",
  code: "",
  permissionIds: [],
};

const form = ref(jsonClone(initialValue));

const rules = {
  name: { required },
  code: { required },
  permissionIds: {}
};

const v$ = useVuelidate(rules, form, { $scope: false });

const validate = async () => {
  return await v$.value.$validate();
};

const setDefault = () => {
  form.value = jsonClone(initialValue);

  v$.value.$reset();
};

const _getChecked = (payload) => {
  if (typeof payload === 'boolean') return payload;

  if (!payload) return false;

  if (typeof payload === 'object') {
    if ('checked' in payload) return Boolean(payload.checked);
    if (payload.target && 'checked' in payload.target) return Boolean(payload.target.checked);
  }

  return Boolean(payload);
};

const _toIdArray = (input) => {
  if (input == null) return [];

  if (typeof input === 'number' || typeof input === 'string') return [Number(input)];

  if (Array.isArray(input)) {
    return input
      .map(i => (i && typeof i === 'object') ? i.id : i)
      .filter(Boolean)
      .map(Number);
  }

  if (typeof input === 'object') {
    return Object.values(input).reduce((acc, arr) => {
      if (Array.isArray(arr)) acc.push(...arr.map(i => (i && typeof i === 'object') ? i.id : i).filter(Boolean));
      return acc;
    }, []).map(Number);
  }
  return [];
};

const _selectedSet = () => new Set((form.value?.permissionIds || []).map(Number));

const _addIds = (ids) => {
  const s = _selectedSet();
  ids.forEach(id => s.add(Number(id)));
  form.value.permissionIds = Array.from(s);
};

const _removeIds = (ids) => {
  const s = _selectedSet();
  ids.forEach(id => s.delete(Number(id)));
  form.value.permissionIds = Array.from(s);
};

const allPermissionIds = computed(() => Array.from(new Set(_toIdArray(permissionList.value))));

const isAllChecked = computed(() => {
  const allIds = allPermissionIds.value;

  if (!allIds.length) return false;

  const selected = _selectedSet();

  return allIds.every(id => selected.has(Number(id)));
});

const checkAllPermissions = (payload) => {
  const checked = _getChecked(payload);
  if (checked) {
    form.value.permissionIds = allPermissionIds.value.slice();
  } else {
    form.value.permissionIds = [];
  }
};

const keyChecked = (value) => {
  const ids = _toIdArray(value);

  if (!ids.length) return false;

  const selected = _selectedSet();

  return ids.every(id => selected.has(Number(id)));
};

const checkKeyPermission = (payload, value) => {
  const checked = _getChecked(payload);

  const ids = _toIdArray(value);

  if (!ids.length) return;

  if (checked) _addIds(ids);

  else _removeIds(ids);
};

const cancel = () => {
  setDefault();

  router.push('/user-management/role')
};

const save = async () => {
  if (await validate()) {
    try {
      loading.value = true;

      await RoleService[route.params?.id ? 'update' : 'create'](form.value);

      window.$message?.success($t(`messages.${route.params?.id ? 'update' : 'create'}`));

      cancel();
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

    const { data: response } = await RoleService.get(id);

    const updateItem = response.data;

    form.value = {
      id: updateItem?.id,
      name: updateItem?.name || '',
      code: updateItem?.code || '',
      permissionIds: updateItem?.permissionIds || [],
    };
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
};

const getPermissionList = async () => {
  try {
    const { data: response } = await RoleService.permissionList()

    permissionList.value = response.data.Other;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

onMounted(() => {
  setDefault();
  getPermissionList();

  if (route.params?.id) {
    getUpdatingItem(route.params?.id);
  }
})
</script>

<template>
  <NSpace vertical :size="16">
    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <CInput v-model:value="form.name" :disabled="loading" class="col-span-12 md:col-span-4" :label="$t('name')"
          :schema="v$.name" />
        <CInput v-model:value="form.code" :disabled="loading" class="col-span-12 md:col-span-4" :label="$t('code')"
          :schema="v$.code" />

        <div class="col-span-12 md:col-span-4 flex items-center">
          <NCheckbox :checked="isAllChecked" @update:checked="checkAllPermissions">
            {{ $t('check-all') }}
          </NCheckbox>
        </div>
      </div>
    </NCard>

    <div class="grid grid-cols-12 gap-2">
      <NCard v-for="(value, key) in permissionList" :key="key"
        class="card-wrapper col-span-12 md:col-span-4 lg:col-span-3">
        <NDivider class="text-14px text-#666" style="margin-top: 0;">
          <NCheckbox :checked="keyChecked(value)" @update:checked="checkKeyPermission($event, value)">
            {{ $t(`permission.${key}`) }}
          </NCheckbox>
        </NDivider>

        <div class="flex flex-col">
          <NCheckbox v-for="(item, index) in value" :key="index" :checked="keyChecked(item?.id)"
            @update:checked="checkKeyPermission($event, item?.id)">
            {{ $t(`permission.${item?.name}`) }}
          </NCheckbox>
        </div>
      </NCard>
    </div>

    <NCard class="card-wrapper">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton size="medium" type="primary" :loading="loading" @click="save">
          {{ $t('save') }}
        </NButton>
      </div>
    </NCard>
  </NSpace>
</template>
