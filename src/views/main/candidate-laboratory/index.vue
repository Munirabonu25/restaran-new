<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { CandidateService } from '@/services/main/candidate.service';
import { useTable } from '@/hooks/common/table';
import LaboratoryForm from './modules/form.vue';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import { useRouter } from 'vue-router';
import Filters from '../candidate/modules/filters.vue';

const router = useRouter()

const paymentFormModal = ref(false)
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
  pagination,
  mobilePagination,
} = useTable({
  apiFn: async pagination => {
    const payload = {
      page: pagination?.current - 1,
      limit: pagination?.size,
      search: {
        ...search.value,
        paymentStatus: null,
        medicalExaminationStatus: null,
        laboratoryServicesAvailable: true,
        laboratoryStatus: 'IN_LABORATORY',
      }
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
    size: 50
  },
  columns: () => [
    { key: 'index', title: $t('index'), width: 64 },
    { key: 'laboratoryReceivedDate', title: $t('laboratoryReceivedDate'), minWidth: 100 },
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
    {
      key: 'laboratoryServiceType', title: $t('laboratoryServiceType'), minWidth: 100,
      render(row) {
        return row?.laboratories?.map(item => item?.laboratoryServiceTypeName)?.join(', ')
      }
    },
    {
      key: 'operate',
      title: $t('action'),
      align: 'center',
      render(row) {
        const uploadBtn = row?.medicalExaminationStatus === 'UNDER_EXAMINATION' && h(ButtonIcon, {
          size: 'small',
          icon: 'solar:cloud-upload-bold-duotone',
          iconClass: '!text-primary',
          permission: 'upload certificate',
          tooltipContent: $t('uploadCertificateBtn'),
          onClick: () => {
            activeItem.value = row
            uploadFormModal.value = true
          }
        });

        return [uploadBtn];
      }
    }
  ]
});

watch(search.value, () => {
  pagination.onUpdatePage(1)
})

const createOrUpdate = (item = null) => {
  if (item) {
    router.push(`/main/candidate/update/${item?.id}`)
  } else {
    router.push(`/main/candidate/create`)
  }
};

const successPaymentForm = () => {
  paymentFormModal.value = false
  print(activeItem.value)
}

const successUploadForm = () => {
  uploadFormModal.value = false
  getData()
}

const print = (item) => {
  if (['86', '83'].includes(item?.serviceTypeCode)) {
    router.push(`/main/candidate/print/${item?.id}`)
  }
}

</script>

<template>
  <NSpace vertical :size="16">
    <Filters :search="search" />

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('candidateLaboratory') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @add="createOrUpdate()"
            @refresh="getData" :add-button="false" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)]">
        <NDataTable size='small' :scroll-x="1000" :loading="loading" :columns="columns" :data="data"
          :row-key="row => row.id" :pagination="false" bordered :single-line="false" />
      </div>

      <div class="mt-20px flex justify-end">
        <NPagination v-model:page="mobilePagination.page" v-model:page-size="mobilePagination.pageSize"
          :item-count="mobilePagination.itemCount" :page-sizes="mobilePagination.pageSizes"
          :page-slot="mobilePagination.pageSlot" :show-size-picker="mobilePagination.showSizePicker"
          @update:page="mobilePagination.onUpdatePage" @update:page-size="mobilePagination.onUpdatePageSize" />
      </div>
    </NCard>
    <!-- </div> -->

    <laboratory-form :service-id="activeItem?.id" :isOpen="uploadFormModal" @cancel="uploadFormModal = false"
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
