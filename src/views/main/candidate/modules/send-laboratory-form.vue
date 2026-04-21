<script setup>
import { computed, ref, toRefs, watch } from 'vue';
import { helpers, required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { PaymentTypeService } from "@/services/main/payment-type.service";
import { CandidateService } from '@/services/main/candidate.service';
import { ZetReportService } from '@/services/main/zet-report.service';
import { TokenService } from '@/services/token.service';
import { $t } from '@/locales';
import { ContractorService } from '@/services/main/contractor.service';
import { jsonClone } from '~/packages/utils/src';
import { formatNumberWithSpaces, getSelectLabel, listWithDisabledIds } from '@/utils/helper';
import { useRouter } from 'vue-router';

const router = useRouter()

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  isOpen: {
    type: Boolean,
    default: false
  },
  laboratoryType: {
    type: String,
  }
});

const { laboratoryType, isOpen } = toRefs(props);

const candidateData = ref(null)
const loading = ref(false);

const initialValue = {
  pinfl: '',
  serviceUsageId: null,
  items: [
    {
      id: null,
      sampleNumber: ''
    }
  ],

  status: "ACTIVE",
};

const form = ref(jsonClone(initialValue));

const rules = {
  pinfl: {},
  serviceUsageId: { required },
  items: {
    $each: helpers.forEach({
      id: { required },
      sampleNumber: { required },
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
  emit('cancel');

  setDefault();
};

const success = async () => {
  emit('success');

  setDefault();
};

const addItem = () => {
  form.value.items.push({
    id: null,
    sampleNumber: '',
  })
}

const removeItem = (index) => {
  form.value.items.splice(index, 1)
}

const save = async () => {
  if (await validate()) {
    try {
      loading.value = true;

      const payload = form.value.items;

      const { data: response } = await CandidateService[laboratoryType.value === 'LABORATORY' ? 'sendLaboratory' : 'sendLaboratoryTestName'](payload);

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

const serviceUsagesList = computed(() => {
  return candidateData.value?.serviceUsages || []
})

const selectedServiceUsage = computed(() => {
  if (!form.value.serviceUsageId || !candidateData.value?.serviceUsages) return null
  return candidateData.value.serviceUsages.find(su => su.id === form.value.serviceUsageId)
})

const getByPinfl = async (pinfl) => {
  try {
    loading.value = true

    const { data: response } = await CandidateService.byPinfl(pinfl);

    if (response.data) {
      candidateData.value = response.data

      if (response.data?.serviceUsages?.length > 0) {
        form.value.serviceUsageId = response.data.serviceUsages[0].id
      }
    }
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
}

const getStatusType = (status) => {
  switch (status) {
    case 'COMPLETED':
      return 'success'
    case 'IN_PROGRESS':
      return 'warning'
    case 'PENDING':
      return 'info'
    case 'REJECTED':
      return 'error'
    default:
      return 'default'
  }
}

watch(() => form.value.pinfl, () => {
  if (form.value.pinfl?.length === 14) {
    getByPinfl(form.value.pinfl)
  } else {
    candidateData.value = null
    form.value.serviceUsageId = null
    form.value.items = [
      {
        id: null,
        sampleNumber: ''
      }
    ]
  }
})

// Watch for serviceUsageId changes to reset items
watch(() => form.value.serviceUsageId, () => {
  form.value.items = [
    {
      id: null,
      sampleNumber: ''
    }
  ]
})

watch(
  [laboratoryType, isOpen],
  () => {
    if (laboratoryType.value && isOpen.value) {
      setDefault()
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-4xl" :title="laboratoryType" :show="isOpen" preset="card" @close="cancel">
    <div class="grid grid-cols-12 gap-2">
      <CInput v-model:value="form.pinfl" :disabled="loading" :label="$t('pinfl')" :schema="v$.pinfl"
        v-maska="'##############'" class="col-span-12" />
      <CSelect v-model:value="form.serviceUsageId" :disabled="loading" :label="$t('serviceType')"
        :options="serviceUsagesList" :render-label="item => `${item?.serviceTypeName} - ${item?.createdDate}`"
        value-field="id" :error-text="false" class="col-span-12" :schema="v$.serviceUsageId" />
      <template v-if="candidateData">
        <div class="col-span-12 flex flex-col w-full gap-2 p-3 bg-[#F6F6F6] dark:bg-[#454F5B] rounded-lg">
          <div class="flex flex-row justify-between">
            <span>{{ $t('fullName') }}</span>
            <span>
              {{ `${candidateData?.lastName || ''} ${candidateData?.firstName || ''} ${candidateData?.parentName || ''}`
              }}
            </span>
          </div>
          <div class="flex flex-row justify-between">
            <span>{{ $t('serviceType') }}</span>
            <span>
              {{ selectedServiceUsage?.serviceTypeName }}
            </span>
          </div>
        </div>

        <div class="col-span-12 border"></div>

        <div class="col-span-12 md:col-span-4 flex flex-col w-full gap-2 p-3 bg-[#F6F6F6] dark:bg-[#454F5B] rounded-lg"
          v-for="(item, index) in selectedServiceUsage?.[laboratoryType === 'LABORATORY' ? 'laboratories' : 'laboratoryTests']?.filter(item => laboratoryType === 'LABORATORY' || item?.forLaboratory)"
          :key="index">
          <div class="flex justify-between items-center">
            <span class="font-semibold text-gray-800 dark:text-gray-100 text-sm line-clamp-1">
              {{ item?.labTestName || item?.laboratoryServiceTypeName }}
            </span>
            <n-tag size="small" :type="getStatusType(item?.laboratoryStatus)" round class="capitalize">
              {{ $t(`laboratoryStatus.${item?.laboratoryStatus}`) }}
            </n-tag>
          </div>

          <!-- Dates -->
          <div class="text-xs text-gray-600 dark:text-gray-400">
            <div>
              <i class="i-heroicons-calendar-days mr-1"></i>
              {{ item?.laboratoryReceivedDate }}
            </div>
            <div v-if="item?.laboratoryCompletedDate">
              <i class="i-heroicons-check-badge mr-1 text-green-500"></i>
              {{ item?.laboratoryCompletedDate }}
            </div>
          </div>

          <!-- Answer -->
          <div v-if="item?.laboratoryAnswer?.name"
            class="mt-1 text-sm font-medium text-blue-600 dark:text-blue-400 truncate">
            <i class="i-heroicons-document-text mr-1"></i>
            {{ item?.laboratoryAnswer?.name }}
          </div>
        </div>
      </template>

      <n-table :single-line="false" class="col-span-12" size="small">
        <thead>
          <tr>
            <th>№</th>
            <th>{{ $t('serviceType') }}</th>
            <th>{{ $t('sampleNumber') }}</th>
            <th style="text-align: center;">{{ $t('actions') }}</th>
          </tr>
        </thead>
        <tbody>
          <template v-if="form.items?.length">
            <tr v-for="(item, index) in form.items" :key="index">
              <td>{{ index + 1 }}</td>
              <td>
                <CSelect v-model:value="item.id" :disabled="loading" :placeholder="$t('item')"
                  :options="listWithDisabledIds(selectedServiceUsage?.[laboratoryType === 'LABORATORY' ? 'laboratories' : 'laboratoryTests']?.filter(item => item?.laboratoryStatus === 'BEFORE_LABORATORY' && (laboratoryType === 'LABORATORY' || item?.forLaboratory)), form.items?.map((value, key) => key !== index ? value?.id : ''))"
                  :schema="v$.items.$each.$response.$data[index].id"
                  :render-label="item => `${item?.labTestName || item?.laboratoryServiceTypeName}`" value-field="id"
                  :error-text="false" />
              </td>
              <td>
                <CInput v-model:value="item.sampleNumber" :disabled="loading" :placeholder="$t('sampleNumber')"
                  :schema="v$.items.$each.$response.$data[index].sampleNumber" :error-text="false" />
              </td>
              <td class="flex flex-row justify-center">
                <ButtonIcon icon="tabler:plus" icon-class="!text-primary" @click="addItem()" />
                <ButtonIcon icon="tabler:minus" icon-class="!text-error" @click="removeItem(index)"
                  :disabled="form.items?.length === 1" />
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
