<script setup>
import { h, ref, watch } from 'vue';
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

const search = ref({
  endDate: null,
  startDate: null,
  contractorId: +props.contractorId || null
})

const getData = async () => {
  if (!search.value.startDate || !search.value.endDate) return

  try {
    loading.value = true

    const payload = {
      ...search.value
    }

    const { data: response } = await ContractorService.reconciliationActView(payload);

    data.value = response.data;
  } catch (error) {
    console.log(error);
  } finally {
    loading.value = false
  }
}

watch(search.value, () => {
  getData()
})

</script>

<template>
  <NSpace vertical :size="16">
    <!-- <div class="min-h-500px flex-col-stretch gap-16px"> -->

    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-12 md:col-span-4">
          <NDatePicker v-model:formatted-value="search.startDate" v-maska="'##.##.####'" type="date" :actions="null"
            format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('startDate')" :first-day-of-week="0"
            clearable :status="search.startDate ? '' : 'error'" />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NDatePicker v-model:formatted-value="search.endDate" v-maska="'##.##.####'" type="date" :actions="null"
            format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('endDate')" :first-day-of-week="0" clearable
            :status="search.endDate ? '' : 'error'" />
        </div>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('act-view') }}</p>
        </div>
      </template>

      <div class="h-[calc(100%-50px)] overflow-x-auto table-class rounded-md border border-gray-200">
        <n-table :bordered="false" :single-line="false" size="small">
          <thead>
            <tr>
              <th>{{ $t('index') }}</th>
              <th>{{ $t('serviceName') }}</th>
              <th>{{ $t('count') }}</th>
              <th>{{ $t('price') }}</th>
              <th>{{ $t('total') }}</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(item, index) in data?.summaries" :key="item.id || index">
              <td>{{ index + 1 }}</td>
              <td>{{ item?.serviceName }}</td>
              <td>{{ formatNumberWithSpaces(item?.count) }}</td>
              <td>{{ formatNumberWithSpaces(item?.price) }}</td>
              <td>{{ formatNumberWithSpaces(item?.total) }}</td>
            </tr>
          </tbody>

          <tfoot>
            <tr>
              <td colspan="2" class="text-right font-bold">{{ $t('total') }}</td>
              <td class="font-bold">{{formatNumberWithSpaces(data?.summaries?.reduce((a, b) => a + (b?.count || 0), 0))
                }}
              </td>
              <td class="font-bold">{{formatNumberWithSpaces(data?.summaries?.reduce((a, b) => a + (b?.price || 0), 0))
                }}
              </td>
              <td class="font-bold">{{formatNumberWithSpaces(data?.summaries?.reduce((a, b) => a + (b?.total || 0), 0))
                }}
              </td>
            </tr>
          </tfoot>
        </n-table>

        <!-- <NDataTable size='small' :scroll-x="1000" :loading="loading" :columns="columns" :data="data"
          :row-key="row => row.id" :pagination="false" bordered :single-line="false" /> -->
      </div>

      <div class="h-[calc(100%-50px)] overflow-x-auto table-class rounded-md border border-gray-200 mt-6">
        <n-table :bordered="false" :single-line="false" size="small">
          <thead>
            <tr>
              <th>{{ $t('index') }}</th>
              <th>{{ $t('fullName') }}</th>
              <th>{{ $t('serviceType') }}</th>
              <th>{{ $t('total') }}</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(item, index) in data?.details" :key="item.id || index">
              <td>{{ index + 1 }}</td>
              <td>{{ item?.fullName }}</td>
              <td>{{ item?.serviceTypeName }}</td>
              <td>{{ formatNumberWithSpaces(item?.total) }}</td>
            </tr>
          </tbody>

          <tfoot>
            <tr>
              <td colspan="3" class="text-right font-bold">{{ $t('total') }}</td>
              <td class="font-bold">{{formatNumberWithSpaces(data?.details?.reduce((a, b) => a + (b?.total || 0), 0))}}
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
