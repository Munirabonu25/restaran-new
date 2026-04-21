<script setup>
import { InventoryDocumentService } from '@/services/main/inventory-document.service'
import { helpers, minValue, required, requiredIf } from '@vuelidate/validators';
import { useRoute, useRouter } from 'vue-router';
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import { jsonClone } from '~/packages/utils/src';
import useVuelidate from '@vuelidate/core';
import { formatNumberWithSpaces } from '@/utils/helper';
import { $t } from '@/locales';
import StatusTag from '@/components/custom/status-tag.vue';

const router = useRouter()
const route = useRoute()
const { t } = useI18n()

const initialValue = {
  id: '',
  regDate: '',
  regNumber: '',
  description: '',
  departmentId: null,
  inventoryStatus: '',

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

const getData = async () => {
  try {
    const { data: response } = await InventoryDocumentService.get(route?.params?.id);

    form.value = {
      ...response.data,
      items: response.data?.items?.map(item => ({
        ...item,

        oldPriceSale: item?.priceSale,
        oldIncomePrice: item?.incomePrice,
      }))
    }
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const cancel = () => {
  setDefault();

  router.push('/warehouse/inventory-document')
};

const printPage = () => {
  window.print()
}

const acceptInventoryDocument = async () => {
  if (await validate()) {
    try {
      const payload = form.value.items?.map(value => ({
        itemId: value?.item?.id,
        priceSale: value?.priceSale,
        incomePrice: value?.incomePrice,
      }))

      const { data: response } = await InventoryDocumentService.accept(form.value?.id, payload);

      window.$message?.success(response?.message);

      getData()
    } catch (error) {
      console.log(error);

      window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
    }
  }
}

const rejectInventoryDocument = async () => {
  try {
    const { data: response } = await InventoryDocumentService.reject(form.value?.id);

    window.$message?.success(response?.message);

    getData()
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const confirmAction = (type) => {
  window.$dialog?.info({
    title: t('confirmation'),
    content: t('areYouSure'),
    positiveText: t('confirm'),
    negativeText: t('cancel'),
    onPositiveClick: () => {
      type === 'accept' ? acceptInventoryDocument() : rejectInventoryDocument();
    }
  });
}

onMounted(() => {
  getData()
})
</script>

<template>
  <div class="p-4">
    <div class="print-area">
      <div class="flex flex-col font-semibold">
        <div class="flex flex-row gap-2">
          <span>{{ $t('departmentName') }}:</span>
          <span>{{ form?.departmentName }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('regDate') }}:</span>
          <span>{{ form?.regDate }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('regNumber') }}:</span>
          <span>{{ form?.regNumber }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('createdEmployeeFullName') }}:</span>
          <span>{{ form?.createdEmployeeFullName }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('countedEmployeeFullName') }}:</span>
          <span>{{ form?.countedEmployeeFullName }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('processedEmployeeFullName') }}:</span>
          <span>{{ form?.processedEmployeeFullName }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('description') }}:</span>
          <span>{{ form?.description }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('status') }}:</span>
          <span>
            <StatusTag size="small" :item="form" paramName="inventoryStatus" translateKey="inventoryStatus" />
          </span>
        </div>
      </div>

      <div class="intro-y my-4">
        <n-table :single-line="false" size="small">
          <thead>
            <tr>
              <th>№</th>
              <th>{{ $t('item') }}</th>
              <th>{{ $t('itemUnit') }}</th>
              <th>{{ $t('incomePrice') }}</th>
              <th>{{ $t('priceSale') }}</th>
              <th>{{ $t('systemQty') }}</th>
              <th>{{ $t('differenceQty') }}</th>
              <th>{{ $t('actualQty') }}</th>
              <th>{{ $t('volume') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(value, index) in form?.items" :key="index">
              <td>{{ index + 1 }}</td>
              <td>
                {{ value?.item?.name }}
              </td>
              <td>
                {{ value?.item?.itemUnit?.name }}
              </td>
              <td>
                <CInputNumber
                  v-if="form.inventoryStatus === 'REVIEW' && value?.differenceQty > 0 && !value?.oldIncomePrice"
                  v-model:value="value.incomePrice" :disabled="loading" :placeholder="$t('incomePrice')"
                  :schema="v$.items.$each.$response.$data[index].incomePrice" :error-text="false" />
                <span v-else>{{ formatNumberWithSpaces(value?.incomePrice) }}</span>
              </td>
              <td>
                <CInputNumber
                  v-if="form.inventoryStatus === 'REVIEW' && value?.differenceQty > 0 && !value?.oldPriceSale"
                  v-model:value="value.priceSale" :disabled="loading" :placeholder="$t('priceSale')"
                  :schema="v$.items.$each.$response.$data[index].priceSale" :error-text="false" />
                <span v-else>{{ formatNumberWithSpaces(value?.priceSale) }}</span>
              </td>
              <td>
                {{ formatNumberWithSpaces(value?.systemQty) }}
              </td>
              <td>
                <span :class="value?.differenceQty < 0 ? 'text-error' : 'text-success'">
                  {{ formatNumberWithSpaces(value?.differenceQty) }}
                </span>
              </td>
              <td>
                {{ formatNumberWithSpaces(value?.actualQty) }}
              </td>
              <td>
                {{ value?.actualQty * value?.item?.volume }}
                {{ value?.item?.volumeUnit?.name }}
              </td>
            </tr>
          </tbody>
        </n-table>
      </div>
    </div>

    <NCard class="card-wrapper no-print">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton v-if="form?.inventoryStatus === 'REVIEW' && $can('reject inventory')" size="medium" type="error"
          :loading="loading" @click="confirmAction('reject')">
          {{ $t('reject') }}
        </NButton>
        <NButton v-if="form?.inventoryStatus === 'REVIEW' && $can('accept inventory')" size="medium" type="success"
          :loading="loading" @click="confirmAction('accept')">
          {{ $t('accept') }}
        </NButton>
        <NButton v-if="form?.inventoryStatus === 'READY'" size="medium" type="info" :loading="loading"
          @click="printPage">
          {{ $t('print') }}
        </NButton>
      </div>
    </NCard>
  </div>
</template>
