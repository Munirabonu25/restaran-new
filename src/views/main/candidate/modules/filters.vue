<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { ContractorService } from '@/services/main/contractor.service';
import { DepartmentService } from '@/services/main/department.service';
import { $t } from '@/locales';

const props = defineProps({
  search: {
    type: Object
  },
  hiddenContractor: {
    type: Boolean,
    default: false
  },
  showAgeFilter: {
    type: Boolean,
    default: false
  }
});

const departmentList = ref([])
const contractorList = ref([]);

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

const getContractorList = async () => {
  try {
    const payload = {
      page: 0,
      limit: 1000,
      search: {
        value: '',
        contractorType: 'BUYER'
      }
    }

    const { data: response } = await ContractorService.list(payload);

    contractorList.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

onMounted(() => {
  getDepartmentList()
  if (!props.hiddenContractor) getContractorList()
})
</script>

<template>
  <NCard class="card-wrapper">
    <div class="grid grid-cols-12 gap-2">
      <div class="col-span-12 md:col-span-4">
        <NTreeSelect :options="departmentList" v-model:value="search.departmentId" filterable clearable remote
          key-field="id" label-field="name" :placeholder="$t('department')" />
      </div>
      <div v-if="!hiddenContractor" class="col-span-12 md:col-span-4">
        <NSelect v-model:value="search.contractorId" :placeholder="$t('BUYER')" :options="contractorList"
          label-field="name" value-field="id" filterable clearable show-on-focus />
      </div>
      <div class="col-span-12 md:col-span-4">
        <NInput :placeholder="$t('search')" v-model:value="search.value" clearable />
      </div>
      <div v-if="showAgeFilter" class="col-span-6 md:col-span-1">
        <NInputNumber :placeholder="$t('minAge')" v-model:value="search.minAge" :min="0" :max="100" />
      </div>
      <div v-if="showAgeFilter" class="col-span-6 md:col-span-1">
        <NInputNumber :placeholder="$t('maxAge')" v-model:value="search.maxAge" :min="0" :max="100" />
      </div>
    </div>
  </NCard>
</template>
