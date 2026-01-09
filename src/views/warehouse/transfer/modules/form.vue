<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { helpers, required, requiredIf } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { ItemService } from "@/services/main/item.service";
import { DepartmentService } from '@/services/main/department.service';
import { ContractorService } from '@/services/main/contractor.service';
import { WdTransferService } from '@/services/main/wd-transfer.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { useRoute, useRouter } from 'vue-router';
import { formatDate, formatNumberWithSpaces, getSelectLabel, treeListWithDisabledIds } from '@/utils/helper';

const router = useRouter()
const route = useRoute()

const contractorList = ref([]);
const departmentList = ref([]);
const loading = ref(false);
const itemList = ref([]);

const initialValue = {
  id: '',
  comment: '',
  regNumber: '',
  documentStatus: '',
  toDepartmentId: null,
  fromDepartmentId: null,
  regDate: formatDate(new Date().toISOString(), 'DD.MM.YYYY'),

  whDocumentItems: [],
};

const form = ref(jsonClone(initialValue));

const rules = {
  comment: {},
  regNumber: {},
  regDate: { required },
  toDepartmentId: { required },
  fromDepartmentId: { required },

  whDocumentItems: {
    $each: helpers.forEach({
      priceSale: {},
      termOfItem: {},
      count: { required },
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

const newItemInitialValue = {
  price: '',
  count: '',
  item: null,
  itemId: null,
  remaining: '',
};

const newItem = ref(jsonClone(newItemInitialValue));

const newItemRules = {
  item: {},
  count: { required },
  price: { required },
  itemId: { required },
};

const newItemV$ = useVuelidate(newItemRules, newItem, { $scope: false });

const setDefaultNewItem = () => {
  newItem.value.count = ''
  newItem.value.price = ''
  newItem.value.item = null
  newItem.value.itemId = null

  newItemV$.value.$reset()
}

const addItem = () => {
  newItemV$.value.$touch();
  if (!newItemV$.value.$invalid) {
    form.value.whDocumentItems.unshift({
      item: newItem.value.item,
      count: newItem.value.count,
      priceSale: newItem.value.price,
      itemId: newItem.value.item?.id,
      termOfItem: newItem.value.item?.termOfItem || '',
    })

    setDefaultNewItem()
  }
}

const activeItem = computed(() => itemList.value.find(i => i.value === newItem.value.itemId))

const removeItem = (index) => {
  // if (form.value.whDocumentItems?.length > 1) {
  form.value.whDocumentItems.splice(index, 1)
  // }
}

const handleUpdateValue = (value) => {
  if (value) {
    const selectedItem = itemList.value?.find(item => item?.value === value)

    newItem.value.item = selectedItem
    newItem.value.price = selectedItem.priceSale || ''
    newItem.value.remaining = selectedItem.remaining || ''
  } else {
    setDefaultNewItem()
  }
}

const cancel = () => {
  setDefault();

  router.push('/warehouse/transfer')
};

const save = async (status) => {
  if (await validate()) {
    try {
      loading.value = true;

      const payload = {
        ...form.value,
        documentStatus: status,
      }

      await WdTransferService.create(payload);

      window.$message?.success($t(`messages.${route.params?.id ? 'update' : 'create'}`));

      cancel();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);

      window.$message?.error(error.response?.data?.error || $t('errorMessage'));
    } finally {
      loading.value = false;
    }
  }
};

const getUpdatingItem = async id => {
  try {
    loading.value = true

    const { data: response } = await WdTransferService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id;
    form.value.comment = updateItem?.comment || '';
    form.value.regDate = updateItem?.regDate || '';
    form.value.regNumber = updateItem?.regNumber || '';
    form.value.documentStatus = updateItem?.documentStatus || '';
    form.value.toDepartmentId = updateItem?.toDepartmentId || null;
    form.value.whDocumentItems = updateItem?.whDocumentItems || [];
    form.value.fromDepartmentId = updateItem?.fromDepartmentId || null;
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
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

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
}

const getContractorList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: '',
        contractorType: 'SUPPLIER'
      }
    }

    const { data: response } = await ContractorService.list(payload);

    contractorList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
}

const getItemList = async (search) => {
  if (form.value.fromDepartmentId) {
    try {
      const payload = {
        page: 0,
        limit: 10000,
        search: {
          value: '',
          departmentId: form.value.fromDepartmentId
        }
      }

      const { data: response } = await WdTransferService.searchItemForTransfer(payload);

      itemList.value = response.data?.map(item => ({ ...item, value: `${item?.id}_${item?.remaining}_${item?.priceSale}` }));
    } catch (error) {
      console.log(error);

      window.$message?.error(error.response?.data?.error || $t('errorMessage'));
    }
  }
}

watch(() => form.value.fromDepartmentId, () => {
  getItemList()
})

onMounted(() => {
  setDefault();

  if (route.params?.id) {
    getUpdatingItem(route.params?.id);
  }

  getDepartmentList();
  getContractorList();
})
</script>

<template>
  <NSpace vertical :size="16">
    <NCard class="card-wrapper">
      <template #header>
        <div class="flex items-center justify-between">
          <p>
            {{ route.params?.id ? $t('transfer.update-title') : $t('transfer.create-title') }}
          </p>

        </div>
      </template>

      <div class="grid grid-cols-12 gap-2">
        <CTreeSelect v-model:value="form.fromDepartmentId" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('fromDepartment')" :options="treeListWithDisabledIds(departmentList, [form.toDepartmentId])"
          :schema="v$.fromDepartmentId" :render-label="item => getSelectLabel(item, 'name')" value-field="id" />

        <CTreeSelect v-model:value="form.toDepartmentId" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('toDepartment')" :options="treeListWithDisabledIds(departmentList, [form.fromDepartmentId])"
          :schema="v$.toDepartmentId" :render-label="item => getSelectLabel(item, 'name')" value-field="id" />

        <CDatepicker v-model:value="form.regDate" :schema="v$.regDate" :label="$t('regDate')" clearable
          class="col-span-12 md:col-span-4" />

        <CInput v-model:value="form.comment" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('comment')" :schema="v$.comment" />
      </div>
    </NCard>

    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <CSelect v-model:value="newItem.itemId" :disabled="loading" :label="$t('item')" :options="itemList"
          :schema="newItemV$.itemId"
          :render-label="item => `${item?.name} / ${$t('remaining')}: ${item?.remaining} / ${$t('price')}: ${item?.priceSale}`"
          value-field="value" class="col-span-12 md:col-span-4" @update:value="handleUpdateValue" filterable />
        <label class="col-span-12 md:col-span-2">
          <div class="text">
            {{ $t('itemUnit') }}
          </div>
          <NInput :value="activeItem?.itemUnit?.name || ''" clearable disabled />
        </label>

        <CInputNumber v-model:value="newItem.count" :disabled="loading" class="col-span-12 md:col-span-2"
          :label="$t('count')" :schema="newItemV$.count" :max="newItem?.remaining" />
        <label class="col-span-12 md:col-span-2">
          <div class="text">
            {{ $t('volume') }}
          </div>
          <NInput :value="`${activeItem?.volume || ''} ${activeItem?.volumeUnit?.name || ''}`" clearable disabled />
        </label>
        <CInput v-model:value="newItem.price" disabled class="col-span-12 md:col-span-2" :label="$t('price')"
          :schema="newItemV$.price" />

        <NButton class="col-span-12" size="medium" strong secondary type="primary" :loading="loading" @click="addItem">
          {{ $t('addItem') }}
        </NButton>
      </div>
    </NCard>

    <NCard class="card-wrapper" v-if="form.whDocumentItems?.length > 0">
      <div class="overflow-x-auto">
        <n-table :single-line="false">
          <thead>
            <tr>
              <th>№</th>
              <th>{{ $t('item') }}</th>
              <th>{{ $t('itemUnit') }}</th>
              <th>{{ $t('termOfItem') }}</th>
              <th>{{ $t('count') }}</th>
              <th>{{ $t('volume') }}</th>
              <th>{{ $t('priceSale') }}</th>
              <th style="text-align: center;">{{ $t('actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in form.whDocumentItems" :key="index">
              <td>{{ index + 1 }}</td>
              <td>
                {{ item?.item?.name || item?.itemName }}
              </td>
              <td>
                {{ item?.item?.itemUnit?.name || item?.itemUnit?.name }}
              </td>
              <td>
                {{ item?.termOfItem }}
              </td>
              <td>
                <!-- {{ formatNumberWithSpaces(item?.count) }} -->
                <CInputNumber v-model:value="item.count" :disabled="loading" :placeholder="$t('count')"
                  :schema="v$.whDocumentItems.$each.$response.$data[index].count" :error-text="false" />
              </td>
              <td>
                <template v-if="item?.item?.volume || item?.volume">
                  {{ item?.count * (item?.item?.volume || item?.volume) }}
                  {{ item?.item?.volumeUnit?.name || item?.volumeUnit?.name }}
                </template>
              </td>
              <td>
                {{ formatNumberWithSpaces(item?.priceSale) }}
                <!-- <CInputNumber v-model:value="item.priceSale" :disabled="loading" :placeholder="$t('priceSale')"
                :schema="v$.whDocumentItems.$each.$response.$data[index].priceSale" :error-text="false" /> -->
              </td>
              <td class="flex flex-row justify-center">
                <ButtonIcon icon="tabler:minus" icon-class="!text-error" @click="removeItem(index)" />
              </td>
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
        <template v-if="form.documentStatus === 'WAITING_FOR_WAREHOUSE'">
          <NButton size="medium" type="error" :loading="loading" @click="save('SUSPENDED')">
            {{ $t('backAll') }}
          </NButton>
          <NButton size="medium" type="primary" :loading="loading" @click="save('READY')">
            {{ $t('saveAndExit') }}
          </NButton>
        </template>
        <template v-else>
          <NButton size="medium" type="warning" :loading="loading" @click="save('SUSPENDED')">
            {{ $t('save') }}
          </NButton>
          <NButton size="medium" type="primary" :loading="loading" @click="save('WAITING_FOR_WAREHOUSE')">
            {{ $t('saveAndExit') }}
          </NButton>
        </template>
      </div>
    </NCard>
  </NSpace>
</template>
