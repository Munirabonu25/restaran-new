<script setup>
import { WdRequestService } from '@/services/main/wd-request.service';
import { useRoute, useRouter } from 'vue-router';
import { onMounted, ref } from 'vue';
import { useI18n } from 'vue-i18n';
import StatusTag from '@/components/custom/status-tag.vue';
import ConfirmationModal from '@/components/custom/confirmation-modal.vue';

const router = useRouter()
const route = useRoute()
const { t } = useI18n()

const isOpen = ref(false)
const data = ref()

const getData = async () => {
  try {
    const { data: response } = await WdRequestService.get(route?.params?.id);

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

const accept = async () => {
  try {
    const { data: response } = await WdRequestService.accept(data.value?.id);

    window.$message?.success(response?.message);

    router.push(`/warehouse/transfer/update/${response?.data}`)
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const reject = async (value) => {
  try {
    const payload = {
      id: data.value?.id,
      rejectReason: value?.comment || ''
    }

    const { data: response } = await WdRequestService.reject(payload);

    window.$message?.success(response?.message);

    isOpen.value = false

    getData()
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const confirmAction = () => {
  window.$dialog?.info({
    title: t('confirmation'),
    content: t('areYouSure'),
    positiveText: t('confirm'),
    negativeText: t('cancel'),
    onPositiveClick: () => {
      accept();
    }
  });
}

const rejectAction = () => {
  isOpen.value = true;
}

onMounted(() => {
  getData()
})
</script>

<template>
  <div class="p-4">
    <div class="print-area">
      <div class="grid grid-cols-1 md:grid-cols-2">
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
            <span>{{ $t('comment') }}:</span>
            <span>{{ data?.comment }}</span>
          </div>
        </div>
        <div class="flex flex-col font-semibold">
          <div class="flex flex-row gap-2">
            <span>{{ $t('createdDate') }}:</span>
            <span>{{ data?.createdDate }}</span>
          </div>
          <div class="flex flex-row gap-2">
            <span>{{ $t('updatedDate') }}:</span>
            <span>{{ data?.updatedDate }}</span>
          </div>
          <div class="flex flex-row gap-2">
            <span>{{ $t('fromEmployee') }}:</span>
            <span>{{ `${data?.fromEmployeeLastName || ''} ${data?.fromEmployeeFirstName || ''}
              ${data?.fromEmployeeParentName || ''}` }}</span>
          </div>
          <div class="flex flex-row gap-2">
            <span>{{ $t('status') }}:</span>
            <span>
              <StatusTag :item="data" :translate-key="'request'" :param-name="'documentStatus'" />
            </span>
          </div>
          <div class="flex flex-row gap-2">
            <span>{{ $t('rejectReason') }}:</span>
            <span>{{ data?.rejectReason }}</span>
          </div>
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
            </tr>
          </thead>
          <tbody>
            <tr v-for="(item, index) in data?.whRequestItems" :key="index">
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
        <NButton v-if="data?.documentStatus === 'PENDING' && $can('reject warehouse-request')" size="medium"
          type="warning" :loading="loading" @click="rejectAction()">
          {{ $t('reject') }}
        </NButton>
        <NButton v-if="data?.documentStatus === 'PENDING' && $can('accept warehouse-request')" size="medium"
          type="primary" :loading="loading" @click="confirmAction()">
          {{ $t('accept') }}
        </NButton>
        <NButton v-if="data?.documentStatus === 'READY'" size="medium" type="info" :loading="loading"
          @click="printPage">
          {{ $t('print') }}
        </NButton>
      </div>
    </NCard>

    <ConfirmationModal @success="reject" :is-open="isOpen" :title="$t('rejectConfirmation')"
      :positiveText="$t('reject')" :negativeText="$t('cancel')" :positiveButtonProps="{ type: 'warning' }"
      @cancel="isOpen = false" />
  </div>
</template>
