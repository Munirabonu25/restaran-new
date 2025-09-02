<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    label: string;
    type: string;
    clearable: boolean;
    icon?: IconName;
    schema?: any;
    value?: any;
    message?: string;
    disabled?: boolean;
    placeholder?: string;
    size?: string;
    min?: number;
    max?: number;
    errorText?: boolean;
  }>(),
  {
    label: '',
    type: 'text',
    clearable: true,
    errorText: true
  }
);

const emits = defineEmits(['update:value']);

const compVal = computed({
  get() {
    return props.value;
  },
  set(val) {
    emits('update:value', val);
  }
});

const id = Math.random().toString(36).substring(7);
</script>

<template>
  <div>
    <label :for="id" :class="[
      schema?.$error ? 'error' : '',
    ]">
      <div v-if="label" class="text">
        {{ label }}
        <span v-if="schema?.required" class="text-error">*</span>
      </div>
      <NInputNumber :id="id" v-bind="props" v-model:value="compVal" :status="schema?.$error ? 'error' : ''" clearable>
        <template #prefix>
          <slot name="prefix" />
        </template>

        <template #suffix>
          <slot name="suffix" />
        </template>
      </NInputNumber>
    </label>
    <p v-if="schema?.$error && errorText" class="mt-[2px] text-sm text-error"
      :class="[size === 'small' ? 'text-xs' : '']">
      {{ message ? message : schema?.$model ? $t('error.invalid') : $t('error.empty') }}
    </p>
  </div>
</template>
