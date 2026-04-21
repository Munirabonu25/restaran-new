<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { helpers, required, requiredIf } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { ItemService } from "@/services/main/item.service";
import { DepartmentService } from '@/services/main/department.service';
import { InventoryDocumentService } from '@/services/main/inventory-document.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { useRoute, useRouter } from 'vue-router';
import { getSelectLabel } from '@/utils/helper';

const router = useRouter()
const route = useRoute()

const departmentList = ref([]);
const loading = ref(false);
const itemList = ref([]);

const initialValue = {
  id: '',
  regDate: '',
  regNumber: '',
  description: '',
  departmentId: null,
  documentStatus: '',

  items: [
    // {
    //   count: '',
    //   itemId: null,
    //   priceSale: '',
    //   termOfItem: '',
    //   incomePrice: '',
    // }
  ],
};

const form = ref(jsonClone(initialValue));

const rules = {
  regDate: {},
  regNumber: {},
  description: {},
  departmentId: { required },

  items: {
    $each: helpers.forEach({
      actualQty: { required },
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
  setDefault();

  router.push('/warehouse/inventory-document')
};

const save = async (status) => {
  if (await validate()) {
    try {
      loading.value = true;

      const payload = {
        ...form.value,
        documentStatus: status,
      }

      await InventoryDocumentService.create(payload);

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

const finishCounting = async () => {
  if (await validate()) {
    try {
      loading.value = true;

      const payload = form.value.items.map(value => ({
        itemId: value?.item?.id,
        actualQty: value?.actualQty,
      }))

      const { data: response } = await InventoryDocumentService.finishCounting(form.value.id, payload);

      window.$message?.success(response.message);

      cancel()
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);

      window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
    } finally {
      loading.value = false;
    }
  }
};

const updateCounts = async () => {
  try {
    loading.value = true;

    const payload = form.value.items.map(value => ({
      itemId: value?.item?.id,
      actualQty: value?.actualQty,
    }))

    const { data: response } = await InventoryDocumentService.updateCounts(form.value.id, payload);

    window.$message?.success(response.message);
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false;
  }
};

const getUpdatingItem = async id => {
  try {
    loading.value = true

    const { data: response } = await InventoryDocumentService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id;
    form.value.regDate = updateItem?.regDate || '';
    form.value.regNumber = updateItem?.regNumber || '';
    form.value.description = updateItem?.description || '';
    form.value.departmentId = updateItem?.departmentId || null;
    form.value.documentStatus = updateItem?.inventoryStatus || '';

    form.value.items = updateItem?.items || [];
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
};

const addItem = () => {
  form.value.items.unshift({
    count: '',
    itemId: null,
    priceSale: '',
    termOfItem: '',
    incomePrice: '',
  })
}

const removeItem = (index) => {
  if (form.value.items?.length > 1) {
    form.value.items.splice(index, 1)
  }
}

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

const getItemList = async () => {
  try {
    const { data: response } = await ItemService.list({
      page: 0,
      limit: 1000,
      search: {
        value: '',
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

  getDepartmentList();
  getItemList();
})
</script>

<template>
  <NSpace vertical :size="16">
    <NCard class="card-wrapper">
      <template #header>
        <div class="flex items-center justify-between">
          <p>
            {{ route.params?.id ? $t('inventoryDocument.update-title') : $t('inventoryDocument.create-title') }}
          </p>
        </div>
      </template>

      <div class="grid grid-cols-12 gap-2">
        <CTreeSelect v-model:value="form.departmentId" :disabled="loading || route.params.id"
          class="col-span-12 md:col-span-4" :label="$t('department')" :options="departmentList"
          :schema="v$.departmentId" :render-label="item => getSelectLabel(item, 'name')" value-field="id" />

        <CDatepicker v-model:value="form.regDate" :schema="v$.regDate" :label="$t('regDate')" clearable
          class="col-span-12 md:col-span-4" disabled />

        <CInput v-model:value="form.regNumber" disabled class="col-span-12 md:col-span-4" :label="$t('regNumber')"
          :schema="v$.regNumber" />

        <CInput v-model:value="form.description" :disabled="loading || route.params.id"
          class="col-span-12 md:col-span-4" :label="$t('description')" :schema="v$.description" />
      </div>
    </NCard>

    <NCard class="card-wrapper" v-if="form.items?.length">
      <div class="overflow-x-auto">
        <n-table :single-line="false" size="small">
          <thead>
            <tr>
              <th>№</th>
              <th>{{ $t('item') }}</th>
              <th>{{ $t('itemCategory') }}</th>
              <th>{{ $t('itemUnit') }}</th>
              <th>{{ $t('actualQty') }}</th>
              <th>{{ $t('volume') }}</th>
              <!-- <th style="text-align: center;">{{ $t('actions') }}</th> -->
            </tr>
          </thead>
          <tbody>
            <tr v-for="(value, index) in form.items" :key="index">
              <td>{{ index + 1 }}</td>
              <td class="min-w-[200px]">
                {{ value?.item?.name }}
              </td>
              <td>
                {{ value?.item?.category?.name }}
              </td>
              <td class="min-w-[150px]">
                {{ value?.item?.itemUnit?.name }}
              </td>
              <td class="min-w-[150px]">
                <CInputNumber v-if="form.documentStatus === 'COUNTING'" v-model:value="value.actualQty"
                  :disabled="loading" :placeholder="$t('actualQty')"
                  :schema="v$.items.$each.$response.$data[index].actualQty" :error-text="false" />
                <span v-else>{{ value.actualQty }}</span>
              </td>
              <td class="whitespace-nowrap">
                {{ value.actualQty * value?.item?.volume }}
                {{ value?.item?.volumeUnit?.name }}
              </td>

              <!-- <td class="flex flex-row justify-center">
                <ButtonIcon icon="tabler:plus" icon-class="!text-primary" @click="addItem()" />
                <ButtonIcon icon="tabler:minus" icon-class="!text-error" @click="removeItem(index)"
                  :disabled="form.items?.length === 1" />
              </td> -->
            </tr>
          </tbody>
        </n-table>
      </div>
    </NCard>

    <NCard class="card-wrapper">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>

        <NButton v-if="!form.id" size="medium" type="warning" :loading="loading" @click="save(null)">
          {{ $t('save') }}
        </NButton>
        <template v-else-if="form.documentStatus === 'COUNTING'">
          <NButton size="medium" type="warning" :loading="loading" @click="updateCounts()">
            {{ $t('save') }}
          </NButton>
          <NButton size="medium" type="primary" :loading="loading" @click="finishCounting()">
            {{ $t('saveAndExit') }}
          </NButton>
        </template>
      </div>
    </NCard>
  </NSpace>
</template>
