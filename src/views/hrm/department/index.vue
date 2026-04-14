<script setup>
import { h, onMounted, ref, watch } from 'vue';
import { DepartmentService } from '@/services/main/department.service';
import { useTableOperate } from '@/hooks/common/table';
import { $t } from '@/locales';
import ButtonIcon from '@/components/custom/button-icon.vue';
import DepartmentForm from './modules/form.vue';
import SvgIcon from '@/components/custom/svg-icon.vue';

const activeItem = ref(null);
const isOpen = ref(false);
const data = ref();

const search = ref({
  value: ''
})

const getData = async () => {
  try {
    const payload = {
      page: 0,
      limit: 10000,
      search: search.value
    }

    const { data: response } = await DepartmentService.list(payload);

    data.value = response.data.list;
  } catch (error) {
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  }
}

const { handleAdd, handleEdit, onDeleted } = useTableOperate(getData);

const handleDelete = async item => {
  try {
    await DepartmentService.delete(item?.id);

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

const createOrUpdate = (item = null) => {
  activeItem.value = item;

  isOpen.value = true;
};

const succesForm = () => {
  if (activeItem.value) {
    handleEdit();
  } else {
    handleAdd();
  }

  getData()

  isOpen.value = false;
};

const selectDepartment = (arrId) => {
  activeItem.value = data.value?.deepFind('children', el => el.id === arrId?.[0]);
}

const renderSwitcherIcon = ({ expanded }) => {
  return h(SvgIcon, { icon: expanded ? 'qlementine-icons:folder-open-24' : 'heroicons:folder-open-solid' })
}

onMounted(() => {
  getData()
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
      </div>
    </NCard>

    <NCard class="card-wrapper sm:flex-1-hidden" body-class="ht50">
      <template #header>
        <div class="flex items-center justify-between">
          <p>{{ $t('department') }}</p>

          <div class="flex flex-row">
            <ButtonIcon v-if="$can('create department')" :tooltip-content="$t('addBtn')" size="small"
              icon="ic-round-plus" icon-class="!text-info"
              @click="createOrUpdate(activeItem ? { parentId: activeItem?.id } : null)" />

            <ButtonIcon v-if="$can('update department')" :tooltip-content="$t('updateBtn')" :disabled="!activeItem"
              size="small" icon="solar:pen-bold-duotone" icon-class="!text-info" @click="createOrUpdate(activeItem)" />

            <ButtonIcon v-if="$can('delete department')" :tooltip-content="$t('deleteBtn')" withConfirm
              :disabled="!activeItem" size="small" icon="solar:trash-bin-trash-bold-duotone" icon-class="!text-error"
              :positiveClick="() => handleDelete(activeItem)" />

            <ButtonIcon :disabled="!activeItem" :tooltip-content="$t('closeBtn')" size="small" icon="ic-round-close"
              icon-class="!text-warning" @click="activeItem = null" />
          </div>
        </div>
      </template>

      <div class="h-[calc(100%-50px)] tree-class">
        <n-tree block-line :data="data" :default-expanded-keys="defaultExpandedKeys" key-field="id" label-field="name"
          selectable show-line :selected-keys="[activeItem?.id]" :on-update:selected-keys="selectDepartment"
          :render-switcher-icon="renderSwitcherIcon" />
      </div>

    </NCard>
    <!-- </div> -->

    <DepartmentForm :is-open="isOpen" :item="activeItem" @cancel="isOpen = false" @success="succesForm"
      :parentList="data" />
  </NSpace>
</template>

<style lang="scss">
:deep(.el-card) {
  .ht50 {
    height: calc(100% - 50px);
  }
}

.tree-class {
  .n-tree-node-switcher--expanded {
    transform: none !important;
  }
}
</style>
