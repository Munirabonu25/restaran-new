<script setup>
import { TokenService } from '@/services/token.service';
import { ZetReportService } from '@/services/main/zet-report.service';
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { $t } from '@/locales';
import ZReportForm from './modules/z-report-form.vue';
import XReport from './modules/x-report.vue';
import ServiceUsageByCashBox from './modules/service-usage-by-cash-box.vue';
import PlasmaLabPayment from './modules/plasma-lab-payment.vue';

const router = useRouter()

const cashBox = ref(TokenService.getCashBox())
const loading = ref(false)
const isOpen = ref(false)
const data = ref(null)

const startSale = async () => {
  try {
    const { data: response } = await ZetReportService.status(cashBox.value?.id);

    if (response.data) {
      isOpen.value = false
      TokenService.setZetReportId(response.data)
      router.push('/main/candidate/pending-unpaid')
    } else {
      TokenService.removeZetReportId()
      isOpen.value = 'z-report-form'
    }
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const selectedCashBox = () => {
  router.push('/directory/cash-box')
}

const viewIncome = () => {
  router.push('/main/sale/income')
}

const viewRegistryDaily = () => {
  router.push('/main/sale/registry-daily')
}

const zetReportClose = async () => {
  try {
    const { data: response } = await ZetReportService.close(cashBox.value?.id);

    TokenService.removeZetReportId()

    window.$message?.success(response?.message || $t('messages.closed'));

    data.value = response.data
    isOpen.value = 'x-report'
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const getXReport = async () => {
  try {
    const { data: response } = await ZetReportService.xReport(cashBox.value?.id);

    data.value = response.data
    isOpen.value = 'x-report'
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const getServiceUsageByCashBox = async () => {
  try {
    isOpen.value = 'service-usage-by-cash-box'
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const plasmaLabPayment = async () => {
  isOpen.value = 'plasma-lab-payment'
}

const confirmAction = (type) => {
  window.$dialog?.info({
    title: $t('confirmation'),
    content: $t('areYouSure'),
    positiveText: $t('confirm'),
    negativeText: $t('cancel'),
    onPositiveClick: () => {
      if (type === 'zet-report-close') {
        zetReportClose()
      }
    }
  });
}

</script>

<template>
  <div class="flex flex-col gap-4">
    <template v-if="cashBox">
      <div
        class="flex flex-wrap justify-start md:justify-center gap-x-2 gap-y-1 text-[1rem] bg-[#DFE3E8] dark:bg-[#1C252E] rounded p-4">
        <div class="flex gap-2">
          <span class="font-semibold">{{ $t('department') }}</span>
          <span>{{ cashBox?.departmentName }}</span>
        </div>
        <div class="flex gap-2">
          <span class="font-semibold">{{ $t('cashBox') }}</span>
          <span>{{ cashBox?.name }}</span>
        </div>
      </div>

      <div class="grid grid-cols-12 gap-4">
        <div class="col-span-12 md:col-span-4">
          <NButton class="w-full h-[200px]" size="medium" tertiary type="primary" :loading="loading" @click="startSale">
            <div class="flex flex-col justify-center items-center gap-4">
              <div class="bg-success rounded-full p-3">
                <SvgIcon icon="solar:cart-large-4-bold-duotone" class="w-14 h-14 !text-white" />
              </div>

              <span class="text-2xl font-semibold">{{ $t('startSale') }}</span>
            </div>
          </NButton>
        </div>
        <div class="col-span-12 md:col-span-4">
          <NButton class="w-full h-[200px]" size="medium" tertiary type="primary" :loading="loading"
            @click="getXReport">
            <div class="flex flex-col justify-center items-center gap-4">
              <div class="bg-error rounded-full p-3">
                <div class="text-[3.5rem] min-w-14 text-white font-semibold">X</div>
              </div>

              <span class="text-2xl font-semibold">{{ $t('xReport') }}</span>
            </div>
          </NButton>
        </div>
        <div class="col-span-12 md:col-span-4">
          <NButton class="w-full h-[200px]" size="medium" tertiary type="primary" :loading="loading"
            @click="confirmAction('zet-report-close')">
            <div class="flex flex-col justify-center items-center gap-4">
              <div class="bg-error rounded-full p-3">
                <div class="text-[3.5rem] min-w-14 text-white font-semibold">Z</div>
              </div>

              <span class="text-2xl font-semibold">{{ $t('zReport') }}</span>
            </div>
          </NButton>
        </div>
        <div class="col-span-12 md:col-span-4">
          <NButton class="w-full h-[200px]" size="medium" tertiary type="primary" :loading="loading"
            @click="getServiceUsageByCashBox">
            <div class="flex flex-col justify-center items-center gap-4">
              <div class="bg-info rounded-full p-3">
                <SvgIcon icon="solar:bill-list-bold-duotone" class="w-14 h-14 !text-white" />
              </div>

              <span class="text-2xl font-semibold">{{ $t('salesList') }}</span>
            </div>
          </NButton>
        </div>
        <div class="col-span-12 md:col-span-4">
          <NButton class="w-full h-[200px]" size="medium" tertiary type="primary" :loading="loading"
            @click="viewIncome">
            <div class="flex flex-col justify-center items-center gap-4">
              <div class="bg-info rounded-full p-3">
                <SvgIcon icon="solar:cloud-download-bold-duotone" class="w-14 h-14 !text-white" />
              </div>

              <span class="text-2xl font-semibold">{{ $t('incomeList') }}</span>
            </div>
          </NButton>
        </div>
        <div class="col-span-12 md:col-span-4">
          <NButton class="w-full h-[200px]" size="medium" tertiary type="primary" :loading="loading"
            @click="viewRegistryDaily">
            <div class="flex flex-col justify-center items-center gap-4">
              <div class="bg-primary rounded-full p-3">
                <SvgIcon icon="solar:bill-list-bold-duotone" class="w-14 h-14 !text-white" />
              </div>

              <span class="text-2xl font-semibold">{{ $t('registryDaily') }}</span>
            </div>
          </NButton>
        </div>
        <div class="col-span-12 md:col-span-4">
          <NButton class="w-full h-[200px]" size="medium" tertiary type="primary" :loading="loading"
            @click="plasmaLabPayment">
            <div class="flex flex-col justify-center items-center gap-4">
              <div class="bg-primary rounded-full p-3">
                <SvgIcon icon="lets-icons:money-duotone" class="w-14 h-14 !text-white" />
              </div>

              <span class="text-2xl font-semibold">{{ $t('plasmaLabPayment') }}</span>
            </div>
          </NButton>
        </div>
      </div>
    </template>
    <template v-else>
      <div class="grid grid-cols-12 gap-4">
        <div class="col-span-12 md:col-span-4 md:col-start-5">
          <NButton class="w-full h-[200px]" size="medium" tertiary type="primary" :loading="loading"
            @click="selectedCashBox">
            <div class="flex flex-col justify-center items-center gap-4">
              <div class="bg-warning rounded-full p-3">
                <SvgIcon icon="typcn:warning" class="w-14 h-14 !text-white" />
              </div>

              <span class="text-2xl font-semibold">{{ $t('cashBoxNotSelected') }}</span>
            </div>
          </NButton>
        </div>
      </div>
    </template>

    <ZReportForm :is-open="Boolean(isOpen === 'z-report-form')" :item="cashBox" @cancel="isOpen = false"
      @success="isOpen = false" />
    <XReport :is-open="Boolean(isOpen === 'x-report')" :data="data" @cancel="isOpen = false" />
    <ServiceUsageByCashBox :is-open="Boolean(isOpen === 'service-usage-by-cash-box')" @cancel="isOpen = false"
      :cashBoxId="cashBox?.id" />
    <PlasmaLabPayment :is-open="Boolean(isOpen === 'plasma-lab-payment')" @cancel="isOpen = false" @success="isOpen = false" />
  </div>
</template>
