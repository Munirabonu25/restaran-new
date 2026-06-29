<script setup>
import { computed, ref, toRefs, watch } from 'vue';
import useVuelidate from '@vuelidate/core';
import { PaymentTypeService } from "@/services/main/payment-type.service";
import { ZetReportService } from '@/services/main/zet-report.service';
import { TokenService } from '@/services/token.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import {  getSelectLabel } from '@/utils/helper';
import { useRouter } from 'vue-router';

const router = useRouter()

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  }
});

const { isOpen } = toRefs(props);

const cashBox = ref(TokenService.getCashBox())
const zetReportId = ref(TokenService.getZetReportId())
const loading = ref(false);
const canPay = ref(false);

const paymentAmount = computed(() => form.value.payments?.reduce((a, b) => a + (b?.amount || 0), 0))

const initialValue = {
  payments: [],

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  payments: {},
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

const selectedCashBox = () => {
  router.push(cashBox.value ? '/main/sale' : '/directory/cash-box')
}

const save = async () => {
  if (await validate()) {
    try {
      loading.value = true;

      const payload = form.value.payments?.filter(item => item?.amount > 0);

      const { data: response } = await ZetReportService.plasmaLabPayment(zetReportId.value, payload);

      window.$message?.success(response?.message);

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

const getPaymentTypeList = async () => {
  try {
    const { data: response } = await PaymentTypeService.list({
      page: 0,
      limit: 1000,
      search: {
        value: null
      }
    });

    form.value.payments = response.data.list?.filter(item => item?.code?.toLowerCase() !== 'bank')?.map(item => ({
      ...item, amount: 0, paymentType: {
        id: item?.id
      },
    }));
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const checkCashBox = async () => {
  if (!cashBox.value) return canPay.value = false

  try {
    const { data: response } = await ZetReportService.status(cashBox.value?.id);

    if (response.data) {
      canPay.value = true
      zetReportId.value = response.data
      TokenService.setZetReportId(response.data)
    } else {
      TokenService.removeZetReportId()
      canPay.value = false
    }
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

watch(
  [isOpen],
  () => {
    if (isOpen.value) {
      setDefault()
      checkCashBox()
      getPaymentTypeList()
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-xl" :show="isOpen" preset="card" @close="cancel">
    <template #header>
      <h2 class="mr-auto text-[18px] font-semibold">
        {{ $t('plasmaLabPayment') }}
      </h2>
    </template>
    <div v-if="canPay" class="grid grid-cols-12 gap-2">

      <!-- <CInputNumber size="large" v-model:value="form.price" class="col-span-12" :label="$t('price')" :schema="v$.price"
        :disabled="isDisabled || loading">
        <template #suffix>
          SO'M
        </template>
      </CInputNumber> -->

      <div class="col-span-12 flex flex-col gap-2 mt-3">
        <div v-for="(item, index) in form.payments" :key="index" class="grid grid-cols-12 gap-2">
          <div class="col-span-4 flex items-center justify-end">
            <span class="font-semibold text-[18px]">
              {{ getSelectLabel(item, 'name', true) }}:
            </span>
          </div>
          <div class="col-span-8 flex flex-row items-center gap-2">
            <!-- <ButtonIcon :quaternary="false" type="success" size="small" icon="material-symbols:check-rounded"
              icon-class="!text-light" @click="item.amount = paymentAmount" :disabled="!paymentAmount" /> -->
            <NInputNumber size="large" class="text-center" v-model:value="item.amount" clearable
              button-placement="both">
              <template #suffix>
                SO'M
              </template>
            </NInputNumber>
            <ButtonIcon :quaternary="false" type="error" size="small" icon="material-symbols:close-rounded"
              icon-class="!text-light" @click="item.amount = 0" :disabled="!item.amount" />
          </div>
        </div>
      </div>
    </div>
    <NButton v-else class="w-full h-[200px]" size="medium" tertiary type="primary" :loading="loading"
      @click="selectedCashBox">
      <div class="flex flex-col justify-center items-center gap-4">
        <div class="bg-warning rounded-full p-3">
          <SvgIcon icon="typcn:warning" class="w-14 h-14 !text-white" />
        </div>

        <span class="text-2xl font-semibold">{{ $t(cashBox ? 'zReportNotOpened' : 'cashBoxNotSelected') }}</span>
      </div>
    </NButton>
    <template #footer>
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton size="medium" type="primary" :loading="loading" :disabled="paymentAmount === 0" @click="save">
          {{ $t('save') }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>
