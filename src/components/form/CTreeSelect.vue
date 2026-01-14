<script lang="ts" setup>
import { computed, ref } from 'vue';
import type { SelectOption } from 'naive-ui';

const props = withDefaults(
  defineProps<{
    schema?: any;
    label: string;
    size: string;
    icon?: IconName;
    value?: any;
    options?: SelectOption[];
    onUpdateShow?: any;
    loading?: boolean;
    defaultExpandedKeys?: number[];
    medium?: boolean;
    multiple?: boolean;
    small?: boolean;
    disabled?: boolean;
    errorText?: boolean
  }>(),
  {
    errorText: true,
    medium: true
  }
);

const emits = defineEmits(['update:value', 'search', 'update:show', 'update:valueObj']);

const compVal = computed({
  get: () => props.value,
  set: v => {
    emits('update:value', v);
    if (props.multiple && Array.isArray(v)) {
      emits(
        'update:valueObj',
        v.map(el => findElementById(props.options?.[0], el))
      );
    } else {
      emits('update:valueObj', findElementById(props.options?.[0], v));
    }
  }
});

const id = Math.random().toString(36).substring(7);

const findElementById = (tree: any, id: string) => {
  if (tree?.id === id) {
    return tree;
  }
  if (Array.isArray(tree.children)) {
    for (const child of tree.children) {
      const result: any = findElementById(child, id);
      if (result) {
        return result;
      }
    }
  }
  return null;
};
</script>

<template>
  <div>
    <label :for="id" :class="[
      icon ? 'with-icon' : '',
      schema?.$error ? 'error' : '',
    ]">
      <div v-if="label" class="text">
        {{ label }}
        <span v-if="schema?.required" class="text-error">*</span>
      </div>
      <NTreeSelect :id="id" v-bind="props" v-model:value="compVal" filterable clearable remote key-field="id"
        label-field="name" :status="schema?.$error ? 'error' : ''" />
    </label>
    <p v-if="schema?.$error && errorText" class="mt-[2px] text-sm text-error" :class="[size === 'small' ? 'text-xs' : '']">
      {{ $t('error.empty') }}
    </p>
  </div>
</template>
