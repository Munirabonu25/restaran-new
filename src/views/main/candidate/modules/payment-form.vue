<script setup>
import { computed, ref, toRefs, watch } from 'vue';
import { maxValue, minValue, required, requiredIf } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { PaymentTypeService } from "@/services/main/payment-type.service";
import { CandidateService } from '@/services/main/candidate.service';
import { ZetReportService } from '@/services/main/zet-report.service';
import { TokenService } from '@/services/token.service';
import { $t } from '@/locales';
import { ContractorService } from '@/services/main/contractor.service';
import { jsonClone } from '~/packages/utils/src';
import { formatNumberWithSpaces, getSelectLabel } from '@/utils/helper';
import { useRouter } from 'vue-router';

const router = useRouter()

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  serviceId: {
    type: Object
  },
  isOpen: {
    type: Boolean,
    default: false
  }
});

const { serviceId, isOpen } = toRefs(props);

const cashBox = ref(JSON.parse(TokenService.getCashBox()))
const zetReportId = ref(TokenService.getZetReportId())
const contractorList = ref([])
const usageData = ref(null)
const loading = ref(false);
const canPay = ref(false);

const isDisabled = computed(() => form.value.payments.some(item => item?.amount > 0))

const discountPrice = computed(() => {
  if (form.value.percentage) {
    return (usageData.value?.servicePrice + (form.value.additionalPrice || 0)) / 100 * form.value.percentage
  } else if (form.value.fixed) {
    return form.value.fixed
  }

  return 0
})

const paymentAmount = computed(() => ((usageData.value?.servicePrice + (form.value.additionalPrice || 0)) - form.value.payments?.reduce((a, b) => a + (b?.amount || 0), 0)) - discountPrice.value)

const maxFixedValue = computed(() => usageData.value?.servicePrice);

const initialValue = {
  fixed: '',
  payments: [],
  percentage: '',
  contractorId: null,
  additionalPrice: '',
  promotionComment: '',

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  payments: {},

  fixed: {
    minValue: minValue(0),
    maxValue: maxValue(maxFixedValue),
  },

  percentage: {
    minValue: minValue(0),
    maxValue: maxValue(100),
  },

  additionalPrice: {
    minValue: minValue(0),
  },

  contractorId: {
    required: requiredIf(() => isBank.value)
  },

  promotionComment: {
    required: requiredIf(() => Boolean(form.value.fixed || form.value.percentage))
  },
};

const v$ = useVuelidate(rules, form, { $scope: false });

const isBank = computed(() => form.value.payments?.find(item => item?.code?.toLowerCase() === 'bank')?.amount)

const validate = async () => {
  console.log(v$.value);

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
  router.push(cashBox.value ? '/main/sale' : '/manage/cash-box')
}

const save = async () => {
  if (await validate()) {
    try {
      loading.value = true;

      const payload = {
        id: props.serviceId,
        promotionComment: form.value.promotionComment,
        promotionAmount: form.value.percentage || form.value.fixed || null,
        promotionType: form.value.percentage
          ? 'PERCENTAGE'
          : form.value.fixed
            ? 'FIXED_AMOUNT'
            : 'NONE',
        zetReportId: zetReportId.value,
        servicePrice: usageData.value?.servicePrice,
        contractorId: isBank.value ? form.value.contractorId : null,
        payments: form.value.payments?.filter(item => item?.amount > 0),
        afterServicePrice: usageData.value?.servicePrice + (form.value?.additionalPrice || 0),
      };

      const { data: response } = await CandidateService.recordPayment(payload);

      window.$message?.success(response?.message);

      success();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);

      window.$message?.error(error.response?.data?.error || $t('errorMessage'));
    } finally {
      loading.value = false;
    }
  }
};

const getUsageService = async () => {
  try {
    const { data: response } = await CandidateService.getUsageService(props.serviceId);

    usageData.value = {
      ...response.data,
      servicePrice: response.data?.laboratoryTestNames?.reduce((a, b) => a + (b?.price || 0), 0) + response.data?.laboratories?.reduce((a, b) => a + (b?.laboratoryServicePrice || 0), 0)
    };

    form.value.contractorId = response.data?.candidate?.contractor?.id || null
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
}

const getPaymentTypeList = async () => {
  try {
    const { data: response } = await PaymentTypeService.list({
      page: 0,
      limit: 1000,
      search: {
        value: null
      }
    });

    form.value.payments = response.data.list?.map(item => ({
      ...item, amount: 0, paymentType: {
        id: item?.id
      },
    }));
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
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
        contractorType: 'BUYER'
      }
    }

    const { data: response } = await ContractorService.list(payload);

    contractorList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
}

watch(
  [serviceId, isOpen],
  () => {
    if (serviceId.value && isOpen.value) {
      setDefault()
      checkCashBox()
      getUsageService()
      getContractorList()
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
        <span class="text-success">
          {{ $t('total') }}:
        </span>
        {{ formatNumberWithSpaces(paymentAmount) }} SO'M
      </h2>
    </template>
    <div v-if="canPay" class="grid grid-cols-12 gap-2">
      <CInputNumber size="large" v-model:value="form.percentage" class="col-span-6" :label="$t('discountPercentage')"
        :schema="v$.percentage" :disabled="isDisabled || form.fixed > 0 || loading">
        <template #suffix>
          %
        </template>
      </CInputNumber>

      <CInputNumber size="large" v-model:value="form.fixed" :disabled="isDisabled || form.percentage > 0 || loading"
        class="col-span-6" :label="$t('discountFixed')" :schema="v$.fixed" />

      <CInput v-model:value="form.promotionComment" :disabled="loading" class="col-span-12" :label="$t('comment')"
        :schema="v$.promotionComment" type="textarea" />

      <CInputNumber size="large" v-model:value="form.additionalPrice" class="col-span-12" :label="$t('additionalPrice')"
        :schema="v$.percentage" :disabled="isDisabled || loading">
        <template #suffix>
          SO'M
        </template>
      </CInputNumber>

      <CSelect v-if="isBank" v-model:value="form.contractorId" :disabled="loading" class="col-span-12"
        :label="$t('BUYER')" :options="contractorList" :schema="v$.contractorId" :render-label="item => item?.name"
        value-field="id" />

      <div class="col-span-12 flex flex-col gap-2 mt-3">
        <div v-for="(item, index) in form.payments" :key="index" class="grid grid-cols-12 gap-2">
          <div class="col-span-4 flex items-center justify-end">
            <span class="font-semibold text-[18px]">
              {{ getSelectLabel(item, 'name', true) }}:
            </span>
          </div>
          <div class="col-span-8 flex flex-row items-center gap-2">
            <ButtonIcon :quaternary="false" type="success" size="small" icon="material-symbols:check-rounded"
              icon-class="!text-light" @click="item.amount = paymentAmount" :disabled="!paymentAmount" />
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

      <div class="col-span-12 flex flex-col w-full gap-2 p-3 bg-[#F6F6F6] rounded-lg">
        <!-- <div v-if="isBank" class="flex flex-row justify-between">
          <span>{{ $t('contractor') }}</span>
          <span class="text-info">{{ usageData?.candidate?.contractor?.name }}</span>
        </div> -->
        <div class="flex flex-row justify-between">
          <span>{{ $t('service') }}</span>
          <span>{{ usageData?.serviceTypeName }}</span>
        </div>
        <div class="flex flex-row justify-between">
          <span>{{ $t('laboratoryServiceType') }}</span>
          <span>
            {{usageData?.laboratories?.map(item => item?.laboratoryServiceTypeName)?.join(', ')}}
          </span>
        </div>
        <div class="flex flex-row justify-between">
          <span>{{ $t('servicePrice') }}</span>
          <span>
            {{ formatNumberWithSpaces((usageData?.servicePrice + (form.additionalPrice || 0))) }} so'm
          </span>
        </div>
        <div class="flex flex-row justify-between">
          <span>{{ $t('discount') }}</span>
          <span v-if="form.percentage">{{ form.percentage }}%</span>
          <span v-else>{{ formatNumberWithSpaces(form.fixed || 0) }} so'm</span>
        </div>
        <div class="flex flex-row justify-between">
          <span>{{ $t('paymentType') }}</span>
          <span>
            {{form.payments?.filter(item => item?.amount)?.map(item => getSelectLabel(item,
              'name', true))?.join(', ')}}
          </span>
        </div>
        <div class="border"></div>
        <div class="flex flex-row justify-between text-[24px] font-semibold">
          <span>{{ $t('total') }}</span>
          <span>
            {{ formatNumberWithSpaces((usageData?.servicePrice + (form.additionalPrice || 0)) - discountPrice) }} so'm
          </span>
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
        <NButton size="medium" type="primary" :loading="loading" :disabled="paymentAmount !== 0" @click="save">
          {{ $t('save') }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>
