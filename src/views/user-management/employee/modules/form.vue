<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { required, requiredIf } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { DepartmentService } from '@/services/main/department.service';
import { RoleService } from '@/services/main/role.service';
import { PositionService } from '@/services/main/position.service';
import { EmployeeService } from '@/services/main/employee.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { useRoute, useRouter } from 'vue-router';
import { disableFutureDates, getSelectLabel } from '@/utils/helper';

const router = useRouter()
const route = useRoute()

const genderList = [{ id: 'MALE', name: 'MALE' }, { id: 'FEMALE', name: 'FEMALE' }]
const departmentList = ref([]);
const positionList = ref([]);
const loading = ref(false);
const roleList = ref([]);

const initialValue = {
  id: '',
  pinfl: '',
  address: '',
  lastName: '',
  firstName: '',
  gender: null,
  birthDate: '',
  parentName: '',
  phoneNumber: '',
  photoBase64: null,
  departmentId: null,
  commissionMember: false,

  position: { id: null },

  user: {
    roleIds: [],
    username: '',
    password: '',
  },
};

const form = ref(jsonClone(initialValue));

const rules = {
  address: {},
  photoBase64: {},
  commissionMember: {},
  pinfl: { required },
  gender: { required },
  lastName: { required },
  firstName: { required },
  birthDate: { required },
  parentName: { required },
  phoneNumber: { required },
  departmentId: { required },

  position: { id: { required } },

  user: {
    roleIds: { required },
    username: { required },
    password: {
      required: requiredIf(function () {
        return route.params.id ? false : true
      })
    },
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
  setDefault();

  router.push('/user-management/employee')
};

const save = async () => {
  if (await validate()) {
    try {
      loading.value = true;

      await EmployeeService[route.params?.id ? 'update' : 'create'](form.value);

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

    const { data: response } = await EmployeeService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id;
    form.value.pinfl = updateItem?.pinfl || '';
    form.value.gender = updateItem?.gender || null;
    form.value.address = updateItem?.address || '';
    form.value.lastName = updateItem?.lastName || '';
    form.value.firstName = updateItem?.firstName || '';
    form.value.birthDate = updateItem?.birthDate || '';
    form.value.parentName = updateItem?.parentName || '';
    form.value.phoneNumber = updateItem?.phoneNumber || '';
    form.value.photoBase64 = updateItem?.photoBase64 || null;
    form.value.departmentId = updateItem?.departmentId || null;
    form.value.commissionMember = updateItem?.commissionMember || false;

    form.value.position.id = updateItem?.position?.id || null;

    form.value.user.password = '';
    form.value.user.id = updateItem?.user?.id || '';
    form.value.user.roleIds = updateItem?.user?.roleIds || [];
    form.value.user.username = updateItem?.user?.username || '';

    form.value.status = updateItem?.status;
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
    }

    const { data: response } = await DepartmentService.list(payload);

    departmentList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const getPositionList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: ''
      }
    }

    const { data: response } = await PositionService.list(payload);

    positionList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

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

onMounted(() => {
  setDefault();

  if (route.params?.id) {
    getUpdatingItem(route.params?.id);
  }

  getDepartmentList();
  getPositionList();
  getRoleList();
})
</script>

<template>
  <NSpace vertical :size="16">
    <NCard class="card-wrapper">
      <template #header>
        <div class="flex items-center justify-between">
          <p>
            {{ route.params?.id ? $t('employee.update-title') : $t('employee.create-title') }}
          </p>

        </div>
      </template>

      <div class="grid grid-cols-12 gap-2">
        <CInput v-model:value="form.lastName" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('lastName')" :schema="v$.lastName" />
        <CInput v-model:value="form.firstName" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('firstName')" :schema="v$.firstName" />
        <CInput v-model:value="form.parentName" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('parentName')" :schema="v$.parentName" />
        <CDatepicker v-model:value="form.birthDate" :schema="v$.birthDate" :label="$t('birthDate')" clearable
          class="col-span-12 md:col-span-4" :is-date-disabled="disableFutureDates" />
        <CInput v-model:value="form.pinfl" :disabled="loading" class="col-span-12 md:col-span-4" :label="$t('pinfl')"
          :schema="v$.pinfl" v-maska="'##############'" />
        <CInput v-model:value="form.phoneNumber" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('phoneNumber')" :schema="v$.phoneNumber" v-maska="'+998 ## ### ## ##'" />
        <CTreeSelect v-model:value="form.departmentId" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('department')" :options="departmentList" :schema="v$.departmentId"
          :render-label="item => getSelectLabel(item, 'name')" value-field="id" />
        <CSelect v-model:value="form.position.id" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('position')" :options="positionList" :schema="v$.position.id"
          :render-label="item => getSelectLabel(item, 'name')" value-field="id" />
        <CSelect v-model:value="form.gender" :disabled="loading" class="col-span-12 md:col-span-4" :label="$t('gender')"
          :options="genderList" :schema="v$.gender" :render-label="item => $t(`${item?.name}`)" value-field="id" />
        <CInput v-model:value="form.address" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('address')" :schema="v$.address" />
        <div class="col-span-12 md:col-span-6 flex items-center">
          <n-checkbox v-model:checked="form.commissionMember">
            {{ $t('commissionMember') }}
          </n-checkbox>
        </div>

        <div class="col-span-12 border"></div>

        <CInput v-model:value="form.user.username" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('username')" :schema="v$.user.username" />
        <CInput v-model:value="form.user.password" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('password')" :schema="v$.user.password" type="password" show-password-on="click" />
        <CSelect v-model:value="form.user.roleIds" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('roles')" :options="roleList" :schema="v$.user.roleIds" multiple value-field="id" />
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
    </NCard>
  </NSpace>
</template>
