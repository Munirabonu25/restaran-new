<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { helpers, required, requiredIf } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { ItemService } from "@/services/main/item.service";
import { DepartmentService } from '@/services/main/department.service';
import { WdRequestService } from '@/services/main/wd-request.service';
import { TokenService } from '@/services/token.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { useRoute, useRouter } from 'vue-router';
import { getSelectLabel, treeListWithDisabledIds } from '@/utils/helper';

const router = useRouter()
const route = useRoute()

const departmentWarehouseList = ref([]);
const departmentList = ref([]);
const loading = ref(false);
const itemList = ref([]);

const initialValue = {
  id: '',
  comment: '',
  regNumber: '',
  toDepartmentId: null,
  fromDepartmentId: null,

  whRequestItems: [
    {
      count: '',
      itemId: null,
    }
  ],
};

const form = ref(jsonClone(initialValue));

const rules = {
  comment: {},
  regNumber: {},
  toDepartmentId: { required },
  fromDepartmentId: { required },

  whRequestItems: {
    $each: helpers.forEach({
      count: {},
      itemId: { required },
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

const addItem = () => {
  form.value.whRequestItems.push({
    count: '',
    itemId: null,
  })
}

const removeItem = (index) => {
  // if (form.value.whRequestItems?.length > 1) {
  form.value.whRequestItems.splice(index, 1)
  // }
}

const cancel = () => {
  setDefault();

  router.push('/warehouse/request')
};

const save = async (status) => {
  if (await validate()) {
    try {
      loading.value = true;

      // const payload = {
      //   ...form.value,
      //   documentStatus: status,
      // }

      await WdRequestService.create(form.value);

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

    const { data: response } = await WdRequestService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id;
    form.value.comment = updateItem?.comment || '';
    form.value.regNumber = updateItem?.regNumber || '';
    form.value.documentStatus = updateItem?.documentStatus || '';
    form.value.toDepartmentId = updateItem?.toDepartmentId || null;
    form.value.whDocumentItems = updateItem?.whDocumentItems || [];
    form.value.fromDepartmentId = updateItem?.fromDepartmentId || null;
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

const getDepartmentWarehouseList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: ''
      }
    }

    const { data: response } = await DepartmentService.warehouses(payload);

    departmentWarehouseList.value = response.data;

    form.value.toDepartmentId = departmentWarehouseList.value?.[0]?.id || null;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const getItemList = async () => {
  try {
    const { data: response } = await ItemService.list({
      limit: 1000,
      page: 0,
      search: {
        value: ""
      }
    });

    itemList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

onMounted(() => {
  setDefault();

  if (route.params?.id) {
    getUpdatingItem(route.params?.id);
  }

  getItemList()
  getDepartmentList();
  getDepartmentWarehouseList()

  form.value.fromDepartmentId = JSON.parse(TokenService.getDepartmentId())
})
</script>

<template>
  <NSpace vertical :size="16">
    <NCard class="card-wrapper">
      <template #header>
        <div class="flex items-center justify-between">
          <p>
            {{ route.params?.id ? $t('request.update-title') : $t('request.create-title') }}
          </p>

        </div>
      </template>

      <div class="grid grid-cols-12 gap-2">
        <CTreeSelect v-model:value="form.fromDepartmentId" disabled class="col-span-12 md:col-span-4"
          :label="$t('fromDepartment')" :options="treeListWithDisabledIds(departmentList, [form.toDepartmentId])"
          :schema="v$.fromDepartmentId" :render-label="item => getSelectLabel(item, 'name')" value-field="id" />

        <CTreeSelect v-model:value="form.toDepartmentId" disabled class="col-span-12 md:col-span-4"
          :label="$t('toDepartment')" :options="departmentWarehouseList" :schema="v$.toDepartmentId"
          :render-label="item => getSelectLabel(item, 'name')" value-field="id" />

        <!-- <CDatepicker v-model:value="form.regDate" :schema="v$.regDate" :label="$t('regDate')" clearable
          class="col-span-12 md:col-span-4" /> -->

        <CInput v-model:value="form.comment" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('comment')" :schema="v$.comment" />
      </div>
    </NCard>

    <NCard>
      <div class="overflow-x-auto">
        <n-table :single-line="false" size="small">
          <thead>
            <tr>
              <th>№</th>
              <th>{{ $t('item') }}</th>
              <th>{{ $t('itemUnit') }}</th>
              <th>{{ $t('count') }}</th>
              <th style="text-align: center;">{{ $t('actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <template v-if="form.whRequestItems?.length">
              <tr v-for="(item, index) in form.whRequestItems" :key="index">
                <td>{{ index + 1 }}</td>
                <td>
                  <CSelect v-model:value="item.itemId" :disabled="loading" :placeholder="$t('item')" :options="itemList"
                    :schema="v$.whRequestItems.$each.$response.$data[index].itemId" :render-label="item => item?.name"
                    value-field="id" :error-text="false" />
                </td>
                <td>
                  {{itemList?.find(i => i.id === item.itemId)?.itemUnit?.name}}
                </td>
                <td>
                  <CInputNumber v-model:value="item.count" :disabled="loading" :placeholder="$t('count')"
                    :schema="v$.whRequestItems.$each.$response.$data[index].count" :error-text="false" />
                </td>
                <td class="flex flex-row justify-center">
                  <ButtonIcon icon="tabler:plus" icon-class="!text-primary" @click="addItem()" />
                  <ButtonIcon v-if="form?.whRequestItems?.length > 1" icon="tabler:minus" icon-class="!text-error"
                    @click="removeItem(index)" />
                </td>
              </tr>
            </template>
            <template v-else>
              <tr>
                <td colspan="100">
                  <NButton class="w-full" size="medium" strong secondary type="primary" :loading="loading"
                    @click="addItem">
                    {{ $t('addItem') }}
                  </NButton>
                </td>
              </tr>
            </template>
          </tbody>
        </n-table>
      </div>
    </NCard>

    <NCard class="card-wrapper">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <template v-if="form.documentStatus === 'WAITING_FOR_WAREHOUSE'">
          <NButton size="medium" type="error" :loading="loading" @click="save('SUSPENDED')">
            {{ $t('backAll') }}
          </NButton>
          <NButton size="medium" type="primary" :loading="loading" @click="save('READY')">
            {{ $t('saveAndExit') }}
          </NButton>
        </template>
        <template v-else>
          <!-- <NButton size="medium" type="warning" :loading="loading" @click="save('SUSPENDED')">
            {{ $t('save') }}
          </NButton> -->
          <NButton size="medium" type="primary" :loading="loading" @click="save('WAITING_FOR_WAREHOUSE')">
            {{ $t('saveAndExit') }}
          </NButton>
        </template>
      </div>
    </NCard>
  </NSpace>
</template>
