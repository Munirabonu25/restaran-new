<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { CandidateService } from '@/services/main/candidate.service';
import { useTable, useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import { useRouter } from 'vue-router';
import CandidateForm from './modules/form-modal.vue';
import filters from './modules/filters.vue';

const router = useRouter()

const props = defineProps({
  contractorId: {
    type: String
  },
});

const activeItem = ref(null)
const isOpen = ref(false)

const search = ref({
  value: '',
  minAge: null,
  maxAge: null,
  departmentId: null,
  contractorId: props.contractorId || null,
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
      search: search.value
    }

    const { data: response } = await CandidateService.list(payload);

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
    {
      key: 'fullName', title: $t('fullName'), minWidth: 100,
      render(row) {
        return `${row?.lastName || ''} ${row?.firstName || ''} ${row?.parentName || ''}`
      }
    },
    { key: 'pinfl', title: $t('pinfl'), minWidth: 100 },
    { key: 'birthDate', title: $t('birthDate'), minWidth: 100 },
    { key: 'phoneNumber', title: $t('phoneNumber'), minWidth: 100 },
    { key: 'address', title: $t('address'), minWidth: 100 },
    {
      key: 'operate',
      title: $t('action'),
      align: 'center',
      render(row) {
        const updateBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:pen-bold-duotone',
          iconClass: '!text-info',
          permission: 'create candidate',
          tooltipContent: $t('updateBtn'),
          onClick: () => {
            activeItem.value = row
            isOpen.value = 'candidate-form'
          }
        });

        const viewBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:eye-bold-duotone',
          iconClass: '!text-info',
          tooltipContent: $t('viewBtn'),
          onClick: () => viewItem(row)
        });

        const registrationBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'tabler:plus',
          iconClass: '!text-primary',
          permission: 'create candidate',
          tooltipContent: $t('registrationBtn'),
          onClick: () => createOrUpdate(row)
        });

        const deleteBtn = h(ButtonIcon, {
          size: 'small',
          icon: 'solar:trash-bin-trash-bold-duotone',
          withConfirm: true,
          iconClass: '!text-error',
          permission: 'delete candidate',
          tooltipContent: $t('deleteBtn'),
          positiveClick: () => handleDelete(row)
        });

        return h('div', { class: 'flex items-center justify-center gap-2' }, [updateBtn, viewBtn, registrationBtn, deleteBtn].filter(Boolean));
      }
    }
  ]
});

const { onDeleted } = useTableOperate(getData);

const handleDelete = async item => {
  try {
    await CandidateService.delete(item?.id);

    onDeleted();

    getData();
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
};

watch(search.value, () => {
  pagination.onUpdatePage(1)
})

const succesForm = () => {
  isOpen.value = false
  getData()
}

const createOrUpdate = (item = null) => {
  if (item) {
    router.push(`/main/candidate/update/${item?.id}`)
  } else {
    router.push(`/main/candidate/create`)
  }
};

const viewItem = item => {
  router.push(`/main/candidate/view/${item?.id}`)
}

</script>

<template>
  <NSpace vertical :size="16">
    <filters :search="search" :hiddenContractor="props.contractorId" showAgeFilter />

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('candidate') }}</p>

          <TableHeaderOperation v-model:columns="columnChecks" :loading="loading" @add="createOrUpdate()"
            @refresh="getData" :add-button="props.contractorId ? false : $can('registration candidate')" />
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

    <CandidateForm :is-open="Boolean(isOpen === 'candidate-form')" :item="activeItem" @cancel="isOpen = false"
      @success="succesForm" />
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
