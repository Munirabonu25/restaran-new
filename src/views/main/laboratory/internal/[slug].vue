<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { CandidateService } from '@/services/main/candidate.service';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { DepartmentService } from '@/services/main/department.service';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import { useRoute, useRouter } from 'vue-router';
import uploadAnswerForm from '../modules/upload-answer-form.vue';

const router = useRouter()
const route = useRoute()

const activeTab = ref('IN_LABORATORY')
const departmentList = ref([])
const activeItem = ref(null)
const isOpen = ref(false)

const search = ref({
  value: '',
  endDate: null,
  startDate: null,
  departmentId: null,
  documentStatus: null,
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
        laboratoryStatus: activeTab.value,
        laboratoryType: route.params?.slug,
      }
    }

    const { data: response } = await CandidateService.listLaboratoryTestName(payload);

    return {
      data: {
        ...pagination,
        total: response.data?.total,
        records: response.data?.list?.map(item => ({
          ...item,
          laboratories: activeTab.value === 'IN_LABORATORY' ?
            item?.laboratoryTests?.filter(item => item?.laboratoryStatus === 'IN_LABORATORY') :
            item?.laboratoryTests?.filter(item => item?.forLaboratory)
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
    {
      key: 'createdDate', title: $t('createdDate'), minWidth: 100,
      render(row) {
        return row?.laboratories?.[0]?.createdDate || ''
      }
    },
    {
      key: 'laboratoryReceivedDate', title: $t('laboratoryReceivedDate'), minWidth: 100,
      render(row) {
        return row?.laboratories?.[0]?.laboratoryReceivedDate || ''
      }
    },
    { key: 'departmentName', title: $t('department'), minWidth: 100 },
    {
      key: 'fullName', title: $t('fullName'), minWidth: 100,
      render(row) {
        return `${row?.candidate?.lastName || ''} ${row?.candidate?.firstName || ''} ${row?.candidate?.parentName || ''}`
      }
    },
    { key: 'candidate.pinfl', title: $t('pinfl'), minWidth: 130 },
    { key: 'candidate.birthDate', title: $t('birthDate'), minWidth: 100 },
    { key: 'candidate.address', title: $t('address'), minWidth: 100 },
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
        const uploadBtn = activeTab.value === 'IN_LABORATORY' && h(ButtonIcon, {
          size: 'small',
          icon: 'solar:cloud-upload-bold-duotone',
          iconClass: '!text-primary',
          // permission: 'upload certificate',
          tooltipContent: $t('answer'),
          onClick: () => {
            activeItem.value = row
            isOpen.value = true
          }
        });

        const viewBtn = activeTab.value !== 'IN_LABORATORY' && h(ButtonIcon, {
          size: 'small',
          icon: 'solar:eye-bold-duotone',
          iconClass: '!text-info',
          tooltipContent: $t('viewBtn'),
          onClick: () => viewItem(row)
        });

        return [viewBtn, uploadBtn];
      }
    }
  ]
});

watch([search, activeTab], () => {
  pagination.onUpdatePage(1)
}, { deep: true })

const successForm = () => {
  isOpen.value = false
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

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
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
          <NTreeSelect :options="departmentList" v-model:value="search.departmentId" filterable clearable key-field="id"
            label-field="name" :placeholder="$t('department')" />
        </div>
        <div class="col-span-12 md:col-span-2">
          <NDatePicker v-model:formatted-value="search.startDate" v-maska="'##.##.####'" type="date" :actions="null"
            format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('startDate')" :first-day-of-week="0"
            clearable />
        </div>
        <div class="col-span-12 md:col-span-2">
          <NDatePicker v-model:formatted-value="search.endDate" v-maska="'##.##.####'" type="date" :actions="null"
            format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('endDate')" :first-day-of-week="0"
            clearable />
        </div>
        <div class="col-span-12 md:col-span-4">
          <NInput :placeholder="$t('search')" v-model:value="search.value" clearable />
        </div>

        <n-tabs v-model:value="activeTab" type="segment" animated class="col-span-12">
          <n-tab name="IN_LABORATORY">
            {{ $t('inLaboratory') }}
          </n-tab>
          <n-tab name="COMPLETED">
            {{ $t('completed') }}
          </n-tab>
        </n-tabs>
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t(`internal.${route.params?.slug}`) }}</p>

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

    <upload-answer-form :selectedItem="activeItem" :isOpen="isOpen" @cancel="isOpen = false" @success="successForm"
      laboratoryType="LABORATORY_TEST_NAME" />
  </NSpace>
</template>

<style lang="scss" scoped>
:deep(.el-card) {
  .ht50 {
    height: calc(100% - 50px);
  }
}
</style>
