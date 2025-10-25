<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { CandidateService } from '@/services/main/candidate.service';
import { useTable } from '@/hooks/common/table';
import UploadForm from '../modules/upload-form.vue';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import { useRouter } from 'vue-router';
import Filters from '../modules/filters.vue';
import { getSelectLabel } from '@/utils/helper';

const router = useRouter()

const uploadFormModal = ref(false)
const activeItem = ref(null)

const search = ref({
  value: '',
  departmentId: null,
  contractorId: null,
})

const {
  columns,
  columnChecks,
  data,
  getData,
  loading,
  mobilePagination,
  pagination
} = useTable({
  apiFn: async pagination => {
    const payload = {
      page: pagination?.current - 1,
      limit: pagination?.size,
      search: {
        ...search.value,
        paymentStatus: null,
        laboratoryServicesAvailable: null,
        medicalExaminationStatus: 'DIAGNOSED_ILLNESS',
      }
    }

    const { data: response } = await CandidateService.serviceUsageList(payload);

    return {
      data: {
        ...pagination,
        total: response.data?.total,
        records: response.data?.list?.map(item => ({
          ...item,
          laboratories: [...item?.laboratories, ...item?.laboratoryTests]?.filter(item => item?.forLaboratory)
        })),
      }
    };
  },
  showTotal: true,
  apiParams: {
    current: 1,
    size: 10
  },
  columns: () => [
    { key: 'index', title: $t('index'), width: 64 },
    { key: 'diagnosedIllnessDate', title: $t('diagnosedIllnessDate'), minWidth: 100 },
    {
      key: 'fullName', title: $t('fullName'), minWidth: 100,
      render(row) {
        return `${row?.candidate?.lastName || ''} ${row?.candidate?.firstName || ''} ${row?.candidate?.parentName || ''}`
      }
    },
    { key: 'candidate.birthDate', title: $t('birthDate'), minWidth: 100 },
    { key: 'candidate.phoneNumber', title: $t('phoneNumber'), minWidth: 100 },
    { key: 'candidate.address', title: $t('address'), minWidth: 100 },
    {
      key: 'diseaseTypes', title: $t('diseaseTypes'), minWidth: 100, render(row) {
        return row?.diseaseTypes?.map(item => getSelectLabel(item, 'name'))?.join(', ')
      }
    },
    { key: 'serviceTypeName', title: $t('serviceName'), minWidth: 100 },
    {
      key: 'laboratoryServiceType', title: $t('laboratoryServiceType'), minWidth: 100,
      render(row) {
        return row?.laboratories?.map(item => item?.labTestName)?.join(', ')
      }
    },
    {
      key: 'operate',
      title: $t('action'),
      align: 'center',
      render(row) {
        const viewBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:eye-bold-duotone',
          iconClass: '!text-info',
          tooltipContent: $t('viewBtn'),
          onClick: () => viewItem(row)
        });

        return [viewBtn];
      }
    }
  ]
});

watch(search.value, () => {
  pagination.onUpdatePage(1)
})

const successUploadForm = () => {
  uploadFormModal.value = false
  getData()
}

const viewItem = (item) => {
  router.push(`/main/candidate/view/${item?.candidate?.id}`)
}

</script>

<template>
  <NSpace vertical :size="16">
    <Filters :search="search" />

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('candidateIllness') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData"
            :add-button="false" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)]">
        <NDataTable size='small':scroll-x="1000" :loading="loading" :columns="columns" :data="data" :row-key="row => row.id"
          :pagination="false" bordered :single-line="false" />
      </div>

      <div class="mt-20px flex justify-end">
        <NPagination v-model:page="mobilePagination.page" v-model:page-size="mobilePagination.pageSize"
          :item-count="mobilePagination.itemCount" :page-sizes="mobilePagination.pageSizes"
          :page-slot="mobilePagination.pageSlot" :show-size-picker="mobilePagination.showSizePicker"
          @update:page="mobilePagination.onUpdatePage" @update:page-size="mobilePagination.onUpdatePageSize" />
      </div>
    </NCard>
    <!-- </div> -->

    <upload-form :service-id="activeItem?.id" :isOpen="uploadFormModal" @cancel="uploadFormModal = false"
      @success="successUploadForm" />
  </NSpace>
</template>

<style lang="scss" scoped>
:deep(.el-card) {
  .ht50 {
    height: calc(100% - 50px);
  }
}
</style>
