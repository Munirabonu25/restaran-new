<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { helpers, minValue, required, requiredIf } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { ItemService } from "@/services/main/item.service";
import { DepartmentService } from '@/services/main/department.service';
import { ContractorService } from '@/services/main/contractor.service';
import { WriteOffService } from '@/services/main/write-off.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { useRoute, useRouter } from 'vue-router';
import { getSelectLabel } from '@/utils/helper';

const router = useRouter()
const route = useRoute()

const contractorList = ref([]);
const departmentList = ref([]);
const loading = ref(false);
const itemList = ref([]);

const initialValue = {
  id: '',
  comment: '',
  regDate: '',
  regNumber: '',
  contractorId: null,
  toDepartmentId: null,
  documentStatus: '',

  action: 'INCOME',

  whDocumentItems: [
    {
      count: '',
      itemId: null,
      priceSale: '',
      termOfItem: '',
      incomePrice: '',
    }
  ],
};

const form = ref(jsonClone(initialValue));

const rules = {
  comment: {},
  regNumber: {},
  contractorId: {},
  regDate: { required },
  toDepartmentId: { required },

  whDocumentItems: {
    $each: helpers.forEach({
      termOfItem: {},
      count: { required },
      itemId: { required },
      priceSale: { required, minValue: minValue(0.000001) },
      incomePrice: { required, minValue: minValue(0.000001) },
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

  router.push('/warehouse/write-off')
};

const save = async (status) => {
  if (await validate()) {
    try {
      loading.value = true;

      const payload = {
        ...form.value,
        documentStatus: status,
      }

      await WriteOffService.create(payload);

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

    const { data: response } = await WriteOffService.get(id);

    const updateItem = response.data;

    form.value.id = updateItem?.id;
    form.value.action = updateItem?.action || '';
    form.value.comment = updateItem?.comment || '';
    form.value.regDate = updateItem?.regDate || '';
    form.value.regNumber = updateItem?.regNumber || '';
    form.value.contractorId = updateItem?.contractorId || null;
    form.value.documentStatus = updateItem?.documentStatus || '';
    form.value.toDepartmentId = updateItem?.toDepartmentId || null;
    form.value.whDocumentItems = updateItem?.whDocumentItems || [];
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
};

const addItem = () => {
  form.value.whDocumentItems.unshift({
    count: '',
    itemId: null,
    priceSale: '',
    termOfItem: '',
    incomePrice: '',
  })
}

const removeItem = (index) => {
  if (form.value.whDocumentItems?.length > 1) {
    form.value.whDocumentItems.splice(index, 1)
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
  getContractorList();
  getItemList();
})
</script>

<template>
  <NSpace vertical :size="16">
    <NCard class="card-wrapper">
      <template #header>
        <div class="flex items-center justify-between">
          <p>
            {{ route.params?.id ? $t('writeOff.update-title') : $t('writeOff.create-title') }}
          </p>

        </div>
      </template>

      <div class="grid grid-cols-12 gap-2">
        <CTreeSelect v-model:value="form.toDepartmentId" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('department')" :options="departmentList" :schema="v$.toDepartmentId"
          :render-label="item => getSelectLabel(item, 'name')" value-field="id" />

        <CSelect v-model:value="form.contractorId" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('contractor')" :options="contractorList" :schema="v$.contractorId"
          :render-label="item => item?.name" value-field="id" />

        <CDatepicker v-model:value="form.regDate" :schema="v$.regDate" :label="$t('regDate')" clearable
          class="col-span-12 md:col-span-4" />

        <CInput v-model:value="form.comment" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('comment')" :schema="v$.comment" />
      </div>
    </NCard>

    <NCard class="card-wrapper">
      <div class="overflow-x-auto">
        <n-table :single-line="false" size="small">
          <thead>
            <tr>
              <th>№</th>
              <th>{{ $t('item') }}</th>
              <th>{{ $t('itemUnit') }}</th>
              <th>{{ $t('termOfItem') }}</th>
              <th>{{ $t('count') }}</th>
              <th>{{ $t('volume') }}</th>
              <th>{{ $t('incomePrice') }}</th>
              <th>{{ $t('priceSale') }}</th>
              <th style="text-align: center;">{{ $t('actions') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in form.whDocumentItems" :key="index">
              <td>{{ index + 1 }}</td>
              <td class="min-w-[200px]">
                <CSelect v-model:value="item.itemId" :disabled="loading" :placeholder="$t('item')" :options="itemList"
                  :schema="v$.whDocumentItems.$each.$response.$data[index].itemId" :render-label="item => item?.name"
                  value-field="id" :error-text="false" />
              </td>
              <td class="min-w-[150px]">
                {{itemList?.find(i => i.id === item.itemId)?.itemUnit?.name}}
              </td>
              <td class="min-w-[150px]">
                <CDatepicker v-model:value="item.termOfItem"
                  :schema="v$.whDocumentItems.$each.$response.$data[index].termOfItem" :placeholder="$t('termOfItem')"
                  clearable :error-text="false" />
              </td>
              <td class="min-w-[150px]">
                <CInputNumber v-model:value="item.count" :disabled="loading" :placeholder="$t('count')"
                  :schema="v$.whDocumentItems.$each.$response.$data[index].count" :error-text="false" />
              </td>
              <td class="whitespace-nowrap text-warning">
                {{item.count ? item.count * itemList?.find(i => i.id === item.itemId)?.volume : itemList?.find(i => i.id
                  ===
                item.itemId)?.volume}}
                {{itemList?.find(i => i.id === item.itemId)?.volumeUnit?.name}}
              </td>
              <td class="min-w-[150px]">
                <CInputNumber v-model:value="item.incomePrice" :disabled="loading" :placeholder="$t('incomePrice')"
                  :schema="v$.whDocumentItems.$each.$response.$data[index].incomePrice" :error-text="false" />
              </td>
              <td class="min-w-[150px]">
                <CInputNumber v-model:value="item.priceSale" :disabled="loading" :placeholder="$t('priceSale')"
                  :schema="v$.whDocumentItems.$each.$response.$data[index].priceSale" :error-text="false" />
              </td>
              <td class="flex flex-row justify-center">
                <ButtonIcon icon="tabler:plus" icon-class="!text-primary" @click="addItem()" />
                <ButtonIcon icon="tabler:minus" icon-class="!text-error" @click="removeItem(index)"
                  :disabled="form.whDocumentItems?.length === 1" />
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
        <NButton size="medium" type="warning" :loading="loading" @click="save('SUSPENDED')">
          {{ $t('save') }}
        </NButton>
        <NButton size="medium" type="primary" :loading="loading" @click="save('READY')">
          {{ $t('saveAndExit') }}
        </NButton>
      </div>
    </NCard>
  </NSpace>
</template>
