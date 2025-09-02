<script lang="ts" setup>
import type { VNode } from 'vue';
import { computed, h, ref } from 'vue';
import type { SelectOption } from 'naive-ui';
import { NTooltip } from 'naive-ui';

const props = withDefaults(
  defineProps<{
    schema?: any;
    label?: string;
    icon?: IconName;
    value?: any;
    options?: SelectOption[];
    onUpdateShow?: any;
    loading?: boolean;
    defaultValueLabel?: string;
    size?: string;
    valueObj?: any;
    light?: boolean;
    multiple?: boolean;
    disabled?: boolean;
    renderLabel?: string;
    renderTag?: string;
    errorText?: boolean
    valueField?: string
  }>(),
  {
    errorText: true
  }
);

const emits = defineEmits(['update:value', 'search', 'update:show', 'update:valueObj']);

const compVal = computed({
  get: () => props.value,
  set: v => {
    emits(
      'update:valueObj',
      props.options?.find(el => el.id == v)
    );
    emits('update:value', v);
  }
});

const id = Math.random().toString(36).substring(7);

const renderOption = ({ node, option }: { node: VNode; option: SelectOption }) => {
  if ((option?.name as string)?.length > 50) {
    return h(
      NTooltip,
      { class: 'select-tooltip', placement: 'right' },
      {
        trigger: () => node,
        default: () => `${option?.name}`
      }
    );
  }
  return node;
};

const optionsComp = computed(() => {
  if (props.options?.some(el => el.id == props.value)) {
    return props.options;
  } else if (props.defaultValueLabel && props.value) {
    return [{ id: props.value, name: props.defaultValueLabel }];
  }
  return props.options;
});
</script>

<template>
  <div>
    <label :for="id" :class="[
      schema?.$error ? 'error' : '',
      light ? 'light' : '',
    ]">
      <div v-if="label" class="text">
        {{ label }}
        <span v-if="schema?.required" class="text-error">*</span>
      </div>
      <NSelect :id="id" value-field="id" label-field="name" v-bind="props" v-model:value="compVal" filterable clearable
        remote show-on-focus :status="schema?.$error ? 'error' : ''" :render-option="renderOption"
        :options="optionsComp" @search="(s: string) => $emit('search', s)" />
    </label>
    <p v-if="schema?.$error && errorText" class="mt-[2px] text-sm text-error"
      :class="[size === 'small' ? 'text-xs' : '']">
      {{ $t('error.empty') }}
    </p>
  </div>
</template>
