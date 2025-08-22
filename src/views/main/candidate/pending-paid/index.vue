<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { CandidateService } from '@/services/main/candidate.service';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { DepartmentService } from '@/services/main/department.service';
import UploadForm from '../modules/upload-form.vue';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import { useRouter } from 'vue-router';
import StatusTag from '@/components/custom/status-tag.vue';
import { NTag } from 'naive-ui';

const router = useRouter()

const uploadFormModal = ref(false)
const departmentList = ref([])
const activeItem = ref(null)

const search = ref({
  value: '',
  departmentId: null,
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

    const { data: response } = await CandidateService.listServiceUsages(payload);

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
    { key: 'paymentDate', title: $t('paymentDate'), minWidth: 100 },
    {
      key: 'laboratoryTime', title: $t('laboratoryTime'), minWidth: 100,
      render(row) {
        return `${row?.laboratoryReceivedDate || ''} / ${row?.laboratoryCompletedDate || ''}`
      }
    },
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
      key: 'status',
      title: $t('status'),
      align: 'center',
      render(row) {
        return h(
          NTag,
          {
            bordered: false,
            type: row?.laboratoryStatus === 'IN_LABORATORY' ? 'warning' : item?.laboratoryStatus === 'COMPLETED' ? 'info' : 'success'
          },
          {
            default: () => $t(row?.laboratoryStatus || row?.medicalExaminationStatus)
          }
        )
      }
    },
    {
      key: 'operate',
      title: $t('action'),
      align: 'center',
      render(row) {
        const viewBtn = row?.laboratoryStatus === 'COMPLETED' && h(ButtonIcon, {
          size: 'small',
          icon: 'solar:eye-bold-duotone',
          iconClass: '!text-info',
          vIf: false,
          onClick: () => viewItem(row)
        });

        const uploadBtn = (row?.medicalExaminationStatus === 'UNDER_EXAMINATION' && !row?.laboratoryStatus) && h(ButtonIcon, {
          size: 'small',
          icon: 'solar:cloud-upload-bold-duotone',
          iconClass: '!text-primary',
          permission: 'upload certificate',
          onClick: () => {
            activeItem.value = row
            uploadFormModal.value = true
          }
        });

        return [viewBtn, uploadBtn];
      }
    }
  ]
});

watch(search.value, () => {
  getData()
})

const successUploadForm = () => {
  uploadFormModal.value = false
  getData()
}

const viewItem = (item) => {
  router.push(`/main/candidate-laboratory/view/${item?.id}`)
}

const getDepartmentList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: ''
      }
    }

    const { data: response } = await DepartmentService.list(payload);

    departmentList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || $t('errorMessage'));
  }
}

onMounted(() => {
  getDepartmentList()
})
</script>

<template>
  <NSpace vertical :size="16">
    <!-- <div class="min-h-500px flex-col-stretch gap-16px"> -->
    <NCard class="card-wrapper">
      <div class="grid grid-cols-12 gap-2">
        <div class="col-span-12 md:col-span-4">
          <NInput :placeholder="$t('search')" v-model:value="search.value" clearable />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NTreeSelect :options="departmentList" v-model:value="search.departmentId" filterable clearable remote
            key-field="id" label-field="name" :placeholder="$t('department')" />
        </div>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('candidatePendingPaid') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @refresh="getData"
            :add-button="false" />
        </div>
      </template>

      <div class="h-[calc(100%-50px)]">
        <NDataTable :loading="loading" :columns="columns" :data="data" :row-key="row => row.id" :pagination="false"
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
