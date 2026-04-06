<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { CandidateService } from '@/services/main/candidate.service';
import { useTable } from '@/hooks/common/table';
import UploadForm from '../modules/upload-form.vue';
import SendLaboratoryForm from '../modules/send-laboratory-form.vue';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import { useRouter } from 'vue-router';
import { NTag } from 'naive-ui';
import Filters from '../modules/filters.vue';

const router = useRouter()

const activeItem = ref(null)
const isOpen = ref(false)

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
        medicalExaminationStatus: 'UNDER_EXAMINATION',
      }
    }

    const { data: response } = await CandidateService.serviceUsageListMedicalExamination(payload);

    return {
      data: {
        ...pagination,
        total: response.data?.total,
        records: response.data?.list?.map(item => ({
          ...item,
          laboratories: [...(item?.laboratories || []), ...item?.laboratoryTests?.filter(item => item?.forLaboratory)]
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
    { key: 'paymentDate', title: $t('paymentDate'), minWidth: 100 },
    {
      key: 'laboratoryTime', title: $t('laboratoryTime'), minWidth: 100,
      render(row) {
        return `${row?.laboratoryCompletedDate || ''}`
      }
    },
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
      key: 'status',
      title: $t('status'),
      align: 'center',
      render(row) {
        return h(
          NTag,
          {
            bordered: false,
            type: row?.laboratoryStatus === 'IN_LABORATORY' ? 'warning' : row?.laboratoryStatus === 'COMPLETED' ? 'info' : 'success'
          },
          {
            default: () => $t(`${row?.laboratoryStatus || row?.medicalExaminationStatus}`)
          }
        )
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

        // const uploadBtn = (row?.medicalExaminationStatus === 'UNDER_EXAMINATION' && !row?.laboratoryStatus) && h(ButtonIcon, {
        //   size: 'small',
        //   icon: 'solar:cloud-upload-bold-duotone',
        //   iconClass: '!text-primary',
        //   permission: 'upload certificate',
        //   tooltipContent: $t('uploadBtn'),
        //   onClick: () => {
        //     activeItem.value = row
        //     isOpen.value = 'form'
        //   }
        // });

        return h('div', { class: 'flex items-center justify-center gap-2' }, [viewBtn].filter(Boolean));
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

const viewItem = (item) => {
  router.push(`/main/candidate-laboratory/view/${item?.id}`)
}

const sendLaboratory = laboratoryType => {
  activeItem.value = { laboratoryType }
  isOpen.value = 'send-laboratory'
}

</script>

<template>
  <NSpace vertical :size="16">
    <Filters :search="search" />

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('candidatePendingPaid') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData"
            :add-button="false">
            <template #prefix>
              <NButton v-if="$can('send-laboratory')" size="small" type="primary"
                @click="sendLaboratory('LABORATORY')">
                <template #icon>
                  <icon-lets-icons:send-duotone-line class="text-icon" />
                </template>
                {{ $t('sendLaboratory') }}
              </NButton>
              <NButton v-if="$can('send-laboratory')" size="small" type="info"
                @click="sendLaboratory('LABORATORY_TEST_NAME')">
                <template #icon>
                  <icon-lets-icons:send-duotone-line class="text-icon" />
                </template>
                {{ $t('sendLaboratoryTestName') }}
              </NButton>
            </template>
          </TableHeaderOperation>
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

    <upload-form :service-id="activeItem?.id" :isOpen="isOpen === 'form'" @cancel="isOpen = false"
      @success="successForm" />
    <send-laboratory-form :laboratory-type="activeItem?.laboratoryType" :isOpen="isOpen === 'send-laboratory'"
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
