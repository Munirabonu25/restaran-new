<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { CandidateService } from '@/services/main/candidate.service';
import { useTable } from '@/hooks/common/table';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import { useRouter } from 'vue-router';
import Filters from '../candidate/modules/filters.vue';
import UpdateExpireDate from './modules/update-expire-date.vue';
import UpdateFile from './modules/update-file.vue';
import { ServiceTypeService } from '@/services/main/service-type.service';

const router = useRouter()

const serviceTypeList = ref([]);
const activeItem = ref(null)
const isOpen = ref(false)

const search = ref({
  value: '',
  departmentId: null,
  contractorId: null,
  paymentStatus: null,
  serviceTypeId: null,
  medicalExaminationStatus: 'CERTIFICATE_ISSUED',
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

    const { data: response } = await CandidateService.listPreparedCertificate(payload);

    return {
      data: {
        ...pagination,
        total: response.data?.total,
        records: response.data?.list?.map(item => ({
          ...item,
          laboratories: [...(item?.laboratories || []), ...(item?.laboratoryTests?.filter(item => item?.forLaboratory) || [])]
        })),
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
    { key: 'certificateCreatedDate', title: $t('certificateCreatedDate'), minWidth: 100 },
    { key: 'certificateExpireDate', title: $t('certificateExpireDate'), minWidth: 100 },
    {
      key: 'fullName', title: $t('fullName'), minWidth: 100,
      render(row) {
        return `${row?.candidate?.lastName || ''} ${row?.candidate?.firstName || ''} ${row?.candidate?.parentName || ''}`
      }
    },
    { key: 'candidate.pinfl', title: $t('pinfl'), minWidth: 130 },
    { key: 'candidate.birthDate', title: $t('birthDate'), minWidth: 100 },
    { key: 'candidate.address', title: $t('address'), minWidth: 100 },
    { key: 'serviceTypeName', title: $t('serviceName'), minWidth: 100 },
    {
      key: 'laboratoryServiceType', title: $t('laboratoryServiceType'), minWidth: 100,
      render(row) {
        return row?.laboratories?.map(item => item?.labTestName || item?.laboratoryServiceTypeName)?.join(', ')
      }
    },
    {
      key: 'operate',
      title: $t('action'),
      align: 'center',
      render(row) {
        const viewBtn = row?.medicalExaminationStatus === 'CERTIFICATE_ISSUED' && h(ButtonIcon, {
          size: 'small',
          icon: 'solar:eye-bold-duotone',
          iconClass: '!text-info',
          tooltipContent: $t('viewBtn'),
          onClick: () => print(row)
        });

        const updatBtn = row?.medicalExaminationStatus === 'CERTIFICATE_ISSUED' && h(ButtonIcon, {
          size: 'small',
          icon: 'solar:pen-bold-duotone',
          iconClass: '!text-info',
          permission: 'update certificate-expire-date',
          tooltipContent: $t('updateCertificateExpireDateBtn'),
          onClick: () => {
            activeItem.value = row
            isOpen.value = 'update-expire-date'
          }
        });

        const changeFileBtn = row?.serviceTypeCode === '86' && h(ButtonIcon, {
          size: 'small',
          icon: 'fa7-solid:file-pen',
          iconClass: '!text-primary',
          permission: 'change certificate-file',
          tooltipContent: $t('changeCertificateFileBtn'),
          onClick: () => {
            activeItem.value = row
            isOpen.value = 'change-file'
          }
        });

        return h('div', { class: 'flex items-center justify-center gap-2' }, [viewBtn, updatBtn, changeFileBtn].filter(Boolean));
      }
    }
  ]
});

watch(search.value, () => {
  pagination.onUpdatePage(1)
})

const successForm = () => {
  isOpen.value = false
  getData()
}

const print = (item) => {
  router.push(`/main/candidate-certificate/view/${item?.id}`)
}

const getServiceTypeList = async () => {
  try {
    const { data: response } = await ServiceTypeService.list({
      limit: 1000,
      page: 0,
      search: {
        value: ""
      }
    });

    serviceTypeList.value = response.data.list?.filter(item => ['83', '86'].includes(item.code));
    search.value.serviceTypeId = serviceTypeList.value[0]?.id
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

onMounted(() => {
  getServiceTypeList()
})

</script>

<template>
  <NSpace vertical :size="16">
    <n-tabs v-model:value="search.serviceTypeId" type="segment" animated>
      <n-tab v-for="item in serviceTypeList" :key="item.id" :name="item.id">
        {{ item.name }}
      </n-tab>
    </n-tabs>

    <Filters :search="search" />

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('candidateCertificate') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData"
            :add-button="false" />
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

    <update-expire-date :service-id="activeItem?.id" :isOpen="isOpen === 'update-expire-date'"
      @cancel="isOpen = false" @success="successForm" />

    <update-file :service-id="activeItem?.id" :isOpen="isOpen === 'change-file'"
      @cancel="isOpen = false" @success="successForm" />
  </NSpace>
</template>

<style lang="scss" scoped>
:deep(.el-card) {
  .ht50 {
    height: calc(100% - 50px);
  }
}
</style>
