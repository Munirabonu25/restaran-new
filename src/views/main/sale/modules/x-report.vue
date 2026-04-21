<script setup>
import { ref } from 'vue';
import { formatNumberWithSpaces, getSelectLabel } from '@/utils/helper';
import { $t } from '@/locales';

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  data: {
    type: Object
  },
  isOpen: {
    type: Boolean,
    default: false
  }
});

const loading = ref(false);

const cancel = () => {
  emit('cancel');
};

</script>

<template>
  <NModal class="w-4xl" :title="$t('xReport')" :show="isOpen" preset="card" @close="cancel">
    <div>
      <div class="flex flex-col font-semibold">
        <div class="flex flex-row gap-2">
          <span>{{ $t('reportOpenedBy') }}:</span>
          <span>{{ data?.cashierFullName }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('startDate') }}:</span>
          <span>{{ data?.startDate }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('endDate') }}:</span>
          <span>{{ data?.endDate }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('usageServiceCount') }}:</span>
          <span>{{ data?.usageServiceCount }}</span>
        </div>
      </div>

      <div class="intro-y my-4">
        <n-table :single-line="false" size="small">
          <thead>
            <tr>
              <th>{{ $t('paymentType') }}</th>
              <th>{{ $t('value') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in data?.payments" :key="index">
              <td>
                {{ getSelectLabel(item, 'name') }}
              </td>
              <td>
                {{ formatNumberWithSpaces(item?.value) }}
              </td>
            </tr>
          </tbody>
        </n-table>
      </div>
      <div class="intro-y my-4">
        <h2 class="mr-auto text-[18px] font-semibold">{{ $t('plasmaLabPayments') }}</h2>
        <n-table :single-line="false" size="small">
          <thead>
            <tr>
              <th>{{ $t('paymentType') }}</th>
              <th>{{ $t('value') }}</th>
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in data?.plasmaLabPayments" :key="index">
              <td>
                {{ getSelectLabel(item, 'name') }}
              </td>
              <td>
                {{ formatNumberWithSpaces(item?.value) }}
              </td>
            </tr>
          </tbody>
        </n-table>
      </div>
    </div>
    <template #footer>
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>
