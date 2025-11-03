<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { CandidateService } from '@/services/main/candidate.service';
import { useTable } from '@/hooks/common/table';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import CandidateCertificateForm from '../modules/form.vue';
import Filters from '../../candidate/modules/filters.vue';

const certificateFormModal = ref(false)
const activeItem = ref(null)

const search = ref({
  value: '',
  departmentId: null,
  contractorId: null,
  paymentStatus: null,
  medicalExaminationStatus: 'CERTIFICATE_IN_PROGRESS',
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
      search: search.value
    }

    const { data: response } = await CandidateService.serviceUsageList(payload);

    return {
      data: {
        ...pagination,
        records: response.data?.list,
        total: response.data?.total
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
    { key: 'movedToCertificateProcessingDate', title: $t('movedToCertificateProcessingDate'), minWidth: 100 },
    { key: 'departmentName', title: $t('department'), minWidth: 100 },
    {
      key: 'fullName', title: $t('fullName'), minWidth: 100,
      render(row) {
        return `${row?.candidate?.lastName || ''} ${row?.candidate?.firstName || ''} ${row?.candidate?.parentName || ''}`
      }
    },
    { key: 'candidate.birthDate', title: $t('birthDate'), minWidth: 100 },
    { key: 'candidate.phoneNumber', title: $t('phoneNumber'), minWidth: 100 },
    { key: 'candidate.address', title: $t('address'), minWidth: 100 },
    { key: 'serviceTypeName', title: $t('serviceName'), minWidth: 100 },
    // {
    //   key: 'laboratoryServiceType', title: $t('laboratoryServiceType'), minWidth: 100,
    //   render(row) {
    //     return row?.laboratories?.map(item => item?.labTestName || item?.laboratoryServiceTypeName)?.join(', ')
    //   }
    // },
    {
      key: 'operate',
      title: $t('action'),
      align: 'center',
      render(row) {
        const checkBtn = row?.medicalExaminationStatus === 'CERTIFICATE_IN_PROGRESS' && h(ButtonIcon, {
          size: 'small',
          icon: 'material-symbols:check-rounded',
          iconClass: '!text-info',
          permission: 'certificate-issued',
          tooltipContent: $t('acceptCertificateBtn'),
          onClick: () => {
            activeItem.value = row
            certificateFormModal.value = true
          }
        });

        return [checkBtn];
      }
    }
  ]
});

watch(search.value, () => {
  pagination.onUpdatePage(1)
})

const successCertificateForm = async () => {
  certificateFormModal.value = false
  getData()
}

</script>

<template>
  <NSpace vertical :size="16">
    <Filters :search="search" />

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('candidateCertificateProcess') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData"
            :add-button="false" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)]">
        <NDataTable size='small':scroll-x="1000":loading="loading" :columns="columns" :data="data" :row-key="row => row.id" :pagination="false"
          bordered :single-line="false" />
      </div>

      <div class="mt-20px flex justify-end">
        <NPagination v-model:page="mobilePagination.page" v-model:page-size="mobilePagination.pageSize"
          :item-count="mobilePagination.itemCount" :page-sizes="mobilePagination.pageSizes"
          :page-slot="mobilePagination.pageSlot" :show-size-picker="mobilePagination.showSizePicker"
          @update:page="mobilePagination.onUpdatePage" @update:page-size="mobilePagination.onUpdatePageSize" />
      </div>
    </NCard>
    <!-- </div> -->

    <candidate-certificate-form :service-id="activeItem?.id" :isOpen="certificateFormModal"
      @cancel="certificateFormModal = false" @success="successCertificateForm" />
  </NSpace>
</template>

<style lang="scss" scoped>
:deep(.el-card) {
  .ht50 {
    height: calc(100% - 50px);
  }
}
</style>
