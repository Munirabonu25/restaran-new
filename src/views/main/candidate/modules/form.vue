<script setup>
import { computed, onMounted, ref, watch } from 'vue';
import { helpers, required, requiredIf } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { LaboratoryServiceTypeService } from '@/services/main/laboratory-service-type.service';
import { CandidateService } from '@/services/main/candidate.service';
import { DistinctiveTraitsService } from '@/services/main/distinctive-traits.service';
import { ServiceTypeService } from "@/services/main/service-type.service";
import { LaboratoryTestNameService } from "@/services/main/laboratory-test-name.service";
import { ZetReportService } from '@/services/main/zet-report.service';
import { ContractorService } from '@/services/main/contractor.service';
import { TokenService } from '@/services/token.service';
import { disableFutureDates, formatNumberWithSpaces, getSelectLabel } from '@/utils/helper';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { useRoute, useRouter } from 'vue-router';

const router = useRouter()
const route = useRoute()

const serviceLicenseCategoryList = ref([{ id: 'A' }, { id: 'B', }, { id: 'C', }, { id: 'D', }, { id: 'E' }])
const genderList = [{ id: 'MALE', name: 'MALE' }, { id: 'FEMALE', name: 'FEMALE' }]
const cashBox = ref(TokenService.getCashBox())
const laboratoryServiceTypeList = ref([]);
const laboratoryTestNameList = ref([]);
const distinctiveTraitsList = ref([]);
const paymentFormModal = ref(false)
const serviceTypeList = ref([]);
const contractorList = ref([])
const loading = ref(false);
const canAdd = ref(false);

const passportFormat = helpers.withMessage(
  $t('passportValidation'),
  helpers.regex(/^[A-Z]{2}[0-9]{7}$/)
)

const initialValue = {
  id: null,
  pinfl: '',
  address: '',
  gender: null,
  lastName: '',
  // position: '',
  firstName: '',
  birthDate: '',
  workplace: '',
  parentName: '',
  phoneNumber: '',
  passportNumber: '',
  photoBase64: null,
  contractor: {
    id: null
  },
  service: {
    cashBoxId: null,
    laboratories: [],
    serviceTypeId: null,
    laboratoryTests: [],
    licenseCategories: [],
    distinctiveTraitIds: [],
  },
};

const form = ref(jsonClone(initialValue));

const rules = {
  workplace: {},
  photoBase64: {},
  pinfl: { required },
  gender: { required },
  address: { required },
  // position: { required },
  lastName: { required },
  firstName: { required },
  birthDate: { required },
  parentName: { required },
  phoneNumber: { required },
  passportNumber: {
    required,
    // passportFormat
  },
  contractor: {
    id: {}
  },

  service: {
    laboratoryTests: {},
    cashBoxId: { required },
    distinctiveTraitIds: {},
    serviceTypeId: { required },
    laboratories: {
      required: requiredIf(() => is90.value)
    },
    licenseCategories: {
      required: requiredIf(() => is86.value)
    }
  }
};

const v$ = useVuelidate(rules, form, { $scope: false });

const selectedLaboratories = computed(() => {
  const labs = form.value.service.laboratories ?? []
  return laboratoryServiceTypeList.value?.filter(item =>
    item?.id && labs.includes(item.id)
  ) ?? []
})

const selectedService = computed(() =>
  serviceTypeList.value?.find(item =>
    item?.id === form.value.service.serviceTypeId
  ) ?? null
)

watch(selectedService, (selected) => {
  form.value.service.laboratoryTests =
    selected?.laboratoryTestNames?.map(item => item?.id) ?? []
})

const is83 = computed(() => selectedService.value?.code === '83')
const is90 = computed(() => selectedService.value?.code === '90')
const is86 = computed(() => selectedService.value?.code === '86')

const serviceAmount = computed(() => {
  const servicePrice = selectedService.value?.price ?? 0
  const laboratoriesPrice = selectedLaboratories.value
    .reduce((sum, lab) => sum + (lab?.price ?? 0), 0)

  return servicePrice + laboratoriesPrice
})

// 💡 laboratory testlar umumiy narxi
const laboratoryTestNamePrice = computed(() => {
  const selectedTests = form.value.service.laboratoryTests ?? []
  return laboratoryTestNameList.value
    ?.filter(item => selectedTests.includes(item.id))
    ?.reduce((sum, item) => sum + (item?.price ?? 0), 0) ?? 0
})

// 💡 laboratoriyalar umumiy narxi
const laboratoriesPrice = computed(() => {
  const selectedLabs = form.value.service.laboratories ?? []
  return laboratoryServiceTypeList.value
    ?.filter(item => selectedLabs.includes(item.id))
    ?.reduce((sum, item) => sum + (item?.price ?? 0), 0) ?? 0
})

const validate = async () => {
  return await v$.value.$validate();
};

const setDefault = () => {
  form.value = jsonClone(initialValue);

  v$.value.$reset();
};

const cancel = () => {
  setDefault();

  router.push('/main/candidate')
};

const successPaymentForm = () => {
  paymentFormModal.value = false
  router.push(`/main/candidate/print/${form.value?.service?.id}`)
  if (!route.params?.id) setDefault()
}

const cancelPayment = () => {
  paymentFormModal.value = false
  router.push(`/main/candidate/view/${form.value?.id}`)
  if (!route.params?.id) setDefault()
}

const save = async () => {
  if (await validate()) {
    try {
      loading.value = true;

      const payload = {
        ...form.value,
        service: {
          ...form.value.service,
          cashBoxId: TokenService.getCashBox()?.id,
          licenseCategories: form.value.service.licenseCategories?.join(','),
          laboratoryTests: form.value.service.laboratoryTests?.map(id => ({ labTestId: id })),
          laboratories: form.value.service.laboratories?.map(id => ({ laboratoryServiceTypeId: id })),
        }
      }

      const { data: response } = await CandidateService.registration(payload);

      window.$message?.success($t(`messages.${route.params?.id ? 'update' : 'create'}`));

      // getUpdatingItem(response.data?.id, true)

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

const getUpdatingItem = async (id, forPay = false) => {
  try {
    loading.value = true

    const { data: response } = await CandidateService.get(id);

    setItem(response.data)

    if (forPay) {
      form.value.service.id = response?.data?.serviceUsages?.[0]?.id
      paymentFormModal.value = true
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
};

const setItem = (updateItem) => {
  form.value.id = updateItem?.id;
  form.value.pinfl = updateItem?.pinfl || '';
  form.value.gender = updateItem?.gender || null;
  form.value.address = updateItem?.address || '';
  // form.value.position = updateItem?.position || '';
  form.value.lastName = updateItem?.lastName || '';
  form.value.workplace = updateItem?.workplace || '';
  form.value.firstName = updateItem?.firstName || '';
  form.value.birthDate = updateItem?.birthDate || '';
  form.value.parentName = updateItem?.parentName || '';
  form.value.phoneNumber = updateItem?.phoneNumber || '';
  form.value.photoBase64 = updateItem?.photoBase64 || null;
  form.value.passportNumber = updateItem?.passportNumber || '';
  form.value.contractor.id = updateItem?.contractor?.id || null;

  form.value.status = updateItem?.status;
}

const getByPinfl = async (pinfl) => {
  try {
    const { data: response } = await CandidateService.byPinfl(pinfl);

    if (response.data) setItem(response.data)
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

watch(() => form.value.pinfl, () => {
  if (form.value.pinfl.length === 14) {
    getByPinfl(form.value.pinfl)
  }
})

const selectedCashBox = () => {
  router.push(cashBox.value ? '/main/sale' : '/manage/cash-box')
}

const checkCashBox = async () => {
  if (!cashBox.value) return canAdd.value = false

  try {
    const { data: response } = await ZetReportService.status(cashBox.value?.id);

    if (response.data) {
      canAdd.value = true
      TokenService.setZetReportId(response.data)
      form.value.service.cashBoxId = cashBox.value?.id
    } else {
      TokenService.removeZetReportId()
      canAdd.value = false
    }
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const getServiceTypeList = async () => {
  try {
    const { data: response } = await ServiceTypeService.list({
      limit: 1000,
      page: 0,
      search: {
        value: ""
      }
    });

    serviceTypeList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const getLaboratoryServiceTypeList = async () => {
  try {
    const { data: response } = await LaboratoryServiceTypeService.list({
      limit: 1000,
      page: 0,
      search: {
        value: ""
      }
    });

    laboratoryServiceTypeList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const getLaboratoryTestNameList = async () => {
  try {
    const { data: response } = await LaboratoryTestNameService.list({
      limit: 1000,
      page: 0,
      search: {
        value: ""
      }
    });

    laboratoryTestNameList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const getDistinctiveTraitsList = async () => {
  try {
    const { data: response } = await DistinctiveTraitsService.list({
      limit: 1000,
      page: 0,
      search: {
        value: ""
      }
    });

    distinctiveTraitsList.value = response.data.list;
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
        contractorType: 'BUYER'
      }
    }

    const { data: response } = await ContractorService.list(payload);

    contractorList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

onMounted(() => {
  setDefault();

  checkCashBox()

  if (route.params?.id) {
    getUpdatingItem(route.params?.id);
  }

  getContractorList()
  getServiceTypeList()
  getDistinctiveTraitsList()
  getLaboratoryTestNameList()
  getLaboratoryServiceTypeList()
})
</script>

<template>
  <NSpace vertical :size="16">
    <NCard class="card-wrapper">
      <template #header>
        <div class="flex items-center justify-between">
          <p>
            {{ route.params?.id ? $t('candidate.update-title') : $t('candidate.create-title') }}
          </p>

        </div>
      </template>

      <div v-if="canAdd" class="grid grid-cols-12 gap-2">
        <CInput class="col-span-12 md:col-span-4" v-model:value="form.pinfl" :disabled="loading" :label="$t('pinfl')"
          :schema="v$.pinfl" v-maska="'##############'" />

        <div class="col-span-12 border"></div>
        <CInput v-model:value="form.lastName" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('lastName')" :schema="v$.lastName" />
        <CInput v-model:value="form.firstName" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('firstName')" :schema="v$.firstName" />
        <CInput v-model:value="form.parentName" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('parentName')" :schema="v$.parentName" />
        <CDatepicker v-model:value="form.birthDate" :schema="v$.birthDate" :label="$t('birthDate')" clearable
          class="col-span-12 md:col-span-4" :is-date-disabled="disableFutureDates" />
        <!-- <CInput v-model:value="form.pinfl" :disabled="loading" class="col-span-12 md:col-span-4" :label="$t('pinfl')"
          :schema="v$.pinfl" v-maska="'##############'" /> -->
        <!-- <CInput v-model:value="form.passportNumber" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('passportNumber')" :schema="v$.passportNumber" v-maska="{
            mask: 'AA#######',
            tokens: {
              'A': { pattern: /[A-Za-z]/, transform: v => v.toUpperCase() }
            }
          }" /> -->
        <CInput v-model:value="form.passportNumber" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('passportNumber')" :schema="v$.passportNumber" v-maska="{
            mask: 'AAAAAAAAAAAAAAAAAAAA',
            tokens: {
              'A': { pattern: /[A-Za-z0-9]/, transform: v => v.toUpperCase() }
            }
          }" />
        <CInput v-model:value="form.phoneNumber" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('phoneNumber')" :schema="v$.phoneNumber" v-maska="'+998 ## ### ## ##'" />
        <CSelect v-model:value="form.gender" :disabled="loading" class="col-span-12 md:col-span-4" :label="$t('gender')"
          :options="genderList" :schema="v$.gender" :render-label="item => $t(`${item?.name}`)" value-field="id" />
        <CSelect v-model:value="form.contractor.id" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('BUYER')" :options="contractorList" :schema="v$.contractor.id" :render-label="item => item?.name"
          value-field="id"
          @update:value="form.workplace = contractorList.find(item => item.id === form.contractor.id)?.name" />
        <CInput v-model:value="form.address" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('address')" :schema="v$.address" />
        <CInput v-model:value="form.workplace" :disabled="loading || form.contractor.id"
          class="col-span-12 md:col-span-4" :label="$t('workplace')" :schema="v$.workplace" />

        <div class="col-span-12 border"></div>

        <CSelect v-model:value="form.service.serviceTypeId" :disabled="loading" class="col-span-12 md:col-span-4"
          :label="$t('serviceType')" :options="serviceTypeList" :schema="v$.service.serviceTypeId"
          :render-label="item => item?.name" value-field="id" />

        <CSelect v-if="is86 || is83" v-model:value="form.service.laboratoryTests" :disabled="loading"
          class="col-span-12 md:col-span-4"
          :label="`${$t('laboratoryTestName')} ${formatNumberWithSpaces(laboratoryTestNamePrice)}`"
          :options="laboratoryTestNameList" :schema="v$.service.laboratoryTests"
          :render-label="item => `${item?.name} - ${formatNumberWithSpaces(item?.price)}`" value-field="id" multiple />

        <CSelect v-if="is90" v-model:value="form.service.laboratories" :disabled="loading"
          class="col-span-12 md:col-span-4"
          :label="`${$t('laboratories')} ${formatNumberWithSpaces(laboratoriesPrice)}`"
          :options="laboratoryServiceTypeList" :schema="v$.service.laboratories"
          :render-label="item => `${item?.name} - ${formatNumberWithSpaces(item?.price)}`" value-field="id" multiple />

        <!-- <div class="col-span-12 md:col-span-4">
          <label>
            <div class="text">{{ $t('price') }}</div>
            <NInput v-model:value="serviceAmount" disabled />
          </label>
        </div> -->

        <CSelect v-if="is86" v-model:value="form.service.licenseCategories" :disabled="loading"
          class="col-span-12 md:col-span-4" :label="$t('licenseCategories')" :options="serviceLicenseCategoryList"
          :schema="v$.service.licenseCategories" :render-label="item => item?.id" value-field="id" multiple />

        <CSelect v-if="is86" v-model:value="form.service.distinctiveTraitIds" :disabled="loading"
          class="col-span-12 md:col-span-4" :label="$t('distinctiveTraits')" :options="distinctiveTraitsList"
          :schema="v$.service.distinctiveTraitIds" :render-label="item => getSelectLabel(item, 'name')" value-field="id"
          multiple />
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
          <NButton :disabled="!canAdd" size="medium" type="primary" :loading="loading" @click="save">
            {{ $t('save') }}
          </NButton>
        </div>
      </template>
    </NCard>

    <!-- <payment-form :service-id="form.service?.id" :isOpen="paymentFormModal" @cancel="cancelPayment"
      @success="successPaymentForm" /> -->
  </NSpace>
</template>
