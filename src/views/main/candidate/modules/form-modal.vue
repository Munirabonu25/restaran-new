<script setup>
import { ref, toRefs, watch } from 'vue';
import { helpers, required, requiredIf } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { CandidateService } from '@/services/main/candidate.service';
import { ContractorService } from '@/services/main/contractor.service';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { disableFutureDates } from '@/utils/helper';

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  item: {
    type: Object
  },
  isOpen: {
    type: Boolean,
    default: false
  }
});

const { item, isOpen } = toRefs(props);

const genderList = [{ id: 'MALE', name: 'MALE' }, { id: 'FEMALE', name: 'FEMALE' }]
const contractorList = ref([])
const loading = ref(false);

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
  parentName: '',
  phoneNumber: '',
  passportNumber: '',
  contractor: {
    id: null
  },
};

const form = ref(jsonClone(initialValue));

const rules = {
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
    id: { required: requiredIf(() => !form.value?.id) }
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
  emit('cancel');

  setDefault();
};

const success = async () => {
  emit('success');

  setDefault();
};

const save = async () => {
  if (await validate()) {
    try {
      loading.value = true;

      await CandidateService[form.value?.id ? 'update' : 'create'](form.value);

      window.$message?.success($t(`messages.create`));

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

const getUpdatingItem = async id => {
  try {
    loading.value = true

    const { data: response } = await CandidateService.get(id);

    setItem(response.data)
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
  form.value.firstName = updateItem?.firstName || '';
  form.value.birthDate = updateItem?.birthDate || '';
  form.value.parentName = updateItem?.parentName || '';
  form.value.phoneNumber = updateItem?.phoneNumber || '';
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

watch(() => form.value.pinfl, () => {
  if (form.value.pinfl.length === 14) {
    getByPinfl(form.value.pinfl)
  }
})

watch(
  [item, isOpen],
  () => {
    if (isOpen.value) {
      setDefault();
      getContractorList()

      if (item.value?.id) {
        getUpdatingItem(item.value?.id);
      }

      if (item.value?.contractor?.id) {
        form.value.contractor.id = item.value?.contractor?.id
      }
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-4xl" :title="$t('add-candidate')" :show="isOpen" preset="card" @close="cancel">
    <div class="grid grid-cols-12 gap-2">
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
        value-field="id" />
      <CInput v-model:value="form.address" :disabled="loading" class="col-span-12 md:col-span-4" :label="$t('address')"
        :schema="v$.address" />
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
  </NModal>
</template>
