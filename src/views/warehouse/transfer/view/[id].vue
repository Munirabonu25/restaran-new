<script setup>
import { WdTransferService } from '@/services/main/wd-transfer.service'
import { useRoute, useRouter } from 'vue-router';
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';

const router = useRouter()
const route = useRoute()
const { t } = useI18n()

const data = ref()

const getData = async () => {
  try {
    const { data: response } = await WdTransferService.get(route?.params?.id);

    data.value = response.data
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const cancel = () => {
  router.back()
}

const printPage = () => {
  window.print()
}

const confirmTransfer = async (type) => {
  try {
    const { data: response } = await WdTransferService[type](data.value?.id);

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
      confirmTransfer(type);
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
          <span>{{ $t('fromDepartment') }}:</span>
          <span>{{ data?.fromDepartmentName }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('toDepartment') }}:</span>
          <span>{{ data?.toDepartmentName }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('regDate') }}:</span>
          <span>{{ data?.regDate }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('comment') }}:</span>
          <span>{{ data?.comment }}</span>
        </div>
      </div>

      <div class="intro-y my-4">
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
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in data?.whDocumentItems" :key="index">
              <td>{{ index + 1 }}</td>
              <td>
                {{ item?.itemName }}
              </td>
              <td>
                {{ item?.itemUnit?.name }}
              </td>
              <td>
                {{ item?.termOfItem }}
              </td>
              <td>
                {{ item?.count }}
              </td>
              <td>
                {{ item?.count * item?.volume }}
                {{ item?.volumeUnit?.name }}
              </td>
              <td>
                {{ item?.incomePrice }}
              </td>
              <td>
                {{ item?.priceSale }}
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
        <NButton v-if="data?.documentStatus === 'PENDING' && $can('return pending-document')" size="medium"
          type="warning" :loading="loading" @click="confirmAction('returnPendingDocument')">
          {{ $t('backAll') }}
        </NButton>
        <NButton v-if="data?.documentStatus === 'PENDING' && $can('receive pending-document')" size="medium"
          type="primary" :loading="loading" @click="confirmAction('receivePendingDocument')">
          {{ $t('acceptAll') }}
        </NButton>
        <NButton v-if="data?.documentStatus === 'READY'" size="medium" type="info" :loading="loading"
          @click="printPage">
          {{ $t('print') }}
        </NButton>
      </div>
    </NCard>
  </div>
</template>
