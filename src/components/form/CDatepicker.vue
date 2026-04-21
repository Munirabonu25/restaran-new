<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    label: string;
    type: string;
    clearable: boolean;
    schema?: any;
    value?: any;
    message?: string;
    disabled?: boolean;
    size?: string;
    placeholder?: string;
    errorText?: boolean
    isDateDisabled?: any
  }>(),
  {
    label: '',
    type: 'text',
    errorText: true,
    clearable: true,
    disabled: false,
  }
);

const emits = defineEmits(['update:value']);

const compVal = computed({
  get() {
    return props.value || null;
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
      <NDatePicker v-model:formatted-value="compVal" v-maska="'##.##.####'" type="date" :actions="null"
        format="dd.MM.yyyy" value-format="dd.MM.yyyy" :placeholder="$t('dateFormat')"
        :status="schema?.$error ? 'error' : 'success'" :first-day-of-week="0" clearable
        :is-date-disabled="isDateDisabled" :disabled="disabled" />
    </label>
    <p v-if="schema?.$error && errorText" class="mt-[2px] text-sm text-error"
      :class="[size === 'small' ? 'text-xs' : '']">
      {{ message ? message : schema?.$model ? $t('error.invalid') : $t('error.empty') }}
    </p>
  </div>
</template>
