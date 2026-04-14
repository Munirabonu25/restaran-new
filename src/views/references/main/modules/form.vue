<script setup>
import { computed, ref, toRefs, watch } from 'vue';
import useVuelidate from '@vuelidate/core';
import { $t } from '@/locales';
import { jsonClone } from '~/packages/utils/src';
import { createRefService } from "@/services/references/main";
import { references } from "@/services/references";
import { toCyrill, toLatin } from '@/locales/translate';

const emit = defineEmits(['cancel', 'success']);

const props = defineProps({
  item: {
    type: Object
  },
  isOpen: {
    type: Boolean,
    default: false
  },
  slug: {
    type: String,
    required: true
  }
});

const config = computed(() => references?.find((item) => item?.slug === props?.slug));

const Service = createRefService(config.value)

const { item, isOpen } = toRefs(props);

const loading = ref(false);

const createFormField = () => {
  let form = {};
  config.value.fields.forEach((field) => {
    if (field.children?.length) {
      form[field.key] = {};
      field.children.forEach((childField) => {
        form[field.key][childField.key] = childField.default ?? '';
      });
    } else {
      form[field.key] = field.default ?? '';
    }
  });
  return form;
}

const form = ref(createFormField());

const createRules = () => {
  let rules = {};
  config.value.fields.forEach((field) => {
    if (field.children?.length) {
      rules[field.key] = {};
      field.children.forEach((childField) => {
        rules[field.key][childField.key] = childField.validation ?? '';
      });
    } else {
      rules[field.key] = field.validation ?? '';
    }
  });
  return rules;
}

const rules = ref(createRules());

const v$ = useVuelidate(rules, form, { $scope: false });

const validate = async () => {
  return await v$.value.$validate();
};

const setDefault = () => {
  form.value = jsonClone(createFormField());

  v$.value.$reset();
};

const cancel = () => {
  emit('cancel');

  setDefault();
};

const success = async () => {
  emit('success');

  setDefault();
};

const save = async () => {
  if (await validate()) {
    try {
      loading.value = true;

      await Service[item.value ? 'update' : 'create'](form.value);

      window.$message?.success($t(`messages.${item.value ? 'update' : 'create'}`));

      success();
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);

      window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
    } finally {
      loading.value = false;
    }
  }
};

const getUpdatingItem = async id => {
  try {
    loading.value = true

    const { data: response } = await Service.get(id);

    const updateItem = response.data;

    for (const key in form.value) {
      if (Object.prototype.hasOwnProperty.call(form.value, key)) {
        if (typeof form.value[key] == "object") {
          if (updateItem?.[key] && typeof updateItem?.[key] == "object") {
            form.value[key] = { ...updateItem?.[key] };
          }
        } else {
          form.value[key] = updateItem?.[key];
        }
      }
    }
  } catch (error) {
    // eslint-disable-next-line no-console
    console.log(error);

    window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
  } finally {
    loading.value = false
  }
};

watch(
  [item, isOpen],
  () => {
    if (isOpen.value) {
      setDefault();

      if (item.value) {
        getUpdatingItem(item.value?.id);
      }
    }
  },
  { immediate: true }
);
</script>

<template>
  <NModal class="w-md" :title="$t(item ? 'update' : 'add')" :show="isOpen" preset="card" @close="cancel">
    <div class="grid grid-cols-1 gap-2">
      <template v-for="(item, index) in config.fields" :key="index">
        <template v-if="item?.children?.length" v-for="(childItem, key) in item.children">
          <CInput v-if="childItem.type == 'input'" v-model:value="form[item.key][childItem.key]"
            :schema="v$[item.key][childItem.key]" v-maska="childItem.mask" :label="$t(childItem.label)"
            :icon="item.icon || 'draft'">
            <template #suffix>
              <ButtonIcon size="small" v-if="childItem.key == 'lt'" icon="heroicons:language"
                @click="form[item.key]['lt'] = toLatin(form[item.key]['uz'])" />
              <ButtonIcon size="small" v-if="childItem.key == 'uz'" icon="heroicons:language"
                @click="form[item.key]['uz'] = toCyrill(form[item.key]['lt'])" />
            </template>
          </CInput>
          <CInput v-else-if="childItem.type == 'textarea'" type="textarea" v-model:value="form[item.key][childItem.key]"
            :schema="v$[item.key][childItem.key]" v-maska="childItem.mask" :label="$t(childItem.label)"
            :icon="item.icon || 'draft'" />
          <CDatepicker v-else-if="childItem.type == 'datepicker'" v-model:value="form[item.key][childItem.key]"
            :schema="v$[item.key][childItem.key]" :label="$t(childItem.label)" />
        </template>
        <template v-else>
          <CInput v-if="item.type == 'input'" v-model:value="form[item.key]" :schema="v$[item.key]"
            v-maska="props.config.fields[index].mask" :label="$t(item.label)" :icon="item.icon || 'draft'" />
          <CInput v-else-if="item.type == 'textarea'" type="textarea" v-model:value="form[item.key]"
            :schema="v$[item.key]" v-maska="props.config.fields[index].mask" :label="$t(item.label)"
            :icon="item.icon || 'draft'" />
          <CInput v-else-if="item.type == 'number'" type="number" v-model:value="form[item.key]" :schema="v$[item.key]"
            v-maska="props.config.fields[index].mask" :label="$t(item.label)" :icon="item.icon || 'draft'" />
          <CDatepicker v-else-if="item.type == 'datepicker'" v-model:value="form[item.key]" :schema="v$[item.key]"
            :label="$t(item.label)" clearable />
          <div v-else-if="item.type == 'none'">{{ form[item.key] }}</div>
        </template>
      </template>
    </div>
    <template #footer>
      <div class="flex flex-row justify-end space-x-2">
        <NButton size="medium" :loading="loading" @click="cancel">
          {{ $t('back') }}
        </NButton>
        <NButton size="medium" type="primary" :loading="loading" @click="save">
          {{ $t('save') }}
        </NButton>
      </div>
    </template>
  </NModal>
</template>
