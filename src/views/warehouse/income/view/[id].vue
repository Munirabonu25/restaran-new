<script setup>
import { WdIncomeService } from '@/services/main/wd-income.service'
import { useRoute, useRouter } from 'vue-router';
import { onMounted, ref } from 'vue';
import { formatNumberWithSpaces } from '@/utils/helper';

const router = useRouter()
const route = useRoute()

const data = ref()

const getData = async () => {
  try {
    const { data: response } = await WdIncomeService.get(route?.params?.id);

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

onMounted(() => {
  getData()
})
</script>

<template>
  <div class="p-4">
    <div class="print-area">
      <div class="flex flex-col font-semibold">
        <div class="flex flex-row gap-2">
          <span>{{ $t('department') }}:</span>
          <span>{{ data?.toDepartmentName }}</span>
        </div>
        <div class="flex flex-row gap-2">
          <span>{{ $t('contractor') }}:</span>
          <span>{{ data?.contractorName }}</span>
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
              <th>{{ $t('totalPrice') }}</th>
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
                {{ formatNumberWithSpaces(item?.count) }}
              </td>
              <td>
                {{ formatNumberWithSpaces(item?.count * item?.volume) }}
                {{ item?.volumeUnit?.name }}
              </td>
              <td>
                {{ formatNumberWithSpaces(item?.incomePrice) }}
              </td>
              <td>
                {{ formatNumberWithSpaces(item?.count * item?.incomePrice) }}
              </td>
              <td>
                {{ formatNumberWithSpaces(item?.priceSale) }}
              </td>
            </tr>
          </tbody>
          <tfoot>
            <tr>
              <td colspan="4" class="text-end">{{ $t('total') }}</td>
              <td>{{formatNumberWithSpaces(data?.whDocumentItems?.reduce((a, b) => a + (b?.count || 0), 0))}}</td>
              <td>
                {{formatNumberWithSpaces(data?.whDocumentItems?.reduce((a, b) => a + ((b?.count || 0) * (b?.volume ||
                  0)), 0))}}
              </td>
              <td></td>
              <td>
                {{formatNumberWithSpaces(data?.whDocumentItems?.reduce((a, b) => a + (b?.count || 0) * (b?.incomePrice
                  || 0), 0))}}
              </td>
            </tr>
          </tfoot>
        </n-table>
      </div>
    </div>

    <NCard class="card-wrapper no-print">
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton size="medium" type="info" :loading="loading" @click="printPage">
          {{ $t('print') }}
        </NButton>
      </div>
    </NCard>
  </div>
</template>
