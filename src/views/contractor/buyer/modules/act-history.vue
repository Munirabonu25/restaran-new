<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { ContractorService } from '@/services/main/contractor.service';
import { useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import { formatNumberWithSpaces } from '@/utils/helper';

const props = defineProps({
  contractorId: {
    type: String
  },
});

const loading = ref(false);
const data = ref([])

const getData = async () => {
  try {
    loading.value = true

    const { data: response } = await ContractorService.reconciliationActHistory(props.contractorId);

    data.value = response.data;
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false
  }
}

onMounted(() => {
  getData()
})

</script>

<template>
  <NSpace vertical :size="16">
    <!-- <div class="min-h-500px flex-col-stretch gap-16px"> -->
    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('act-history') }}</p>
        </div>
      </template>

      <div class="h-[calc(100%-50px)] overflow-x-auto table-class rounded-md border border-gray-200">
        <n-table :bordered="false" :single-line="false" size="small">
          <thead>
            <tr>
              <th>{{ $t('index') }}</th>
              <th>{{ $t('createdDate') }}</th>
              <th>{{ $t('startDate') }}</th>
              <th>{{ $t('endDate') }}</th>
              <th>{{ $t('candidateCount') }}</th>
              <th>{{ $t('totalAmount') }}</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(item, index) in data" :key="item.id || index">
              <td>{{ index + 1 }}</td>
              <td>{{ item?.createdDate }}</td>
              <td>{{ item?.startDate }}</td>
              <td>{{ item?.endDate }}</td>
              <td>{{ formatNumberWithSpaces(item?.candidateCount) }}</td>
              <td>{{ formatNumberWithSpaces(item?.totalAmount) }}</td>
            </tr>
          </tbody>

          <tfoot>
            <tr>
              <td colspan="4" class="text-right font-bold">{{ $t('total') }}</td>
              <td class="font-bold">
                {{formatNumberWithSpaces(data?.reduce((a, b) => a + (b?.candidateCount || 0), 0))}}
              </td>
              <td class="font-bold">
                {{formatNumberWithSpaces(data?.reduce((a, b) => a + (b?.totalAmount || 0), 0))}}
              </td>
            </tr>
          </tfoot>
        </n-table>

        <!-- <NDataTable size='small' :scroll-x="1000" :loading="loading" :columns="columns" :data="data"
          :row-key="row => row.id" :pagination="false" bordered :single-line="false" /> -->
      </div>
    </NCard>
    <!-- </div> -->

  </NSpace>
</template>

<style lang="scss" scoped>
:deep(.el-card) {
  .ht50 {
    height: calc(100% - 50px);
  }
}
</style>
