<script setup lang="ts">
import { computed, ref } from 'vue';
import moment from 'moment';

const props = withDefaults(
  defineProps<{
    label: string;
    type: string;
    clearable: boolean;
    showPasswordOn?: 'click' | 'mousedown';
    schema?: any;
    value?: any;
    isNextDisabled?: boolean;
    beginDate?: string;
    endDate?: string;
    size?: string;
  }>(),
  {
    label: '',
    type: 'text',
    clearable: true,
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

const dateDisabled = (ts: number) => {
  if (props.isNextDisabled) {
    return ts + 24 * 60 * 60 * 1000 >= Date.now();
  } else if (props.beginDate) {
    return ts + 24 * 60 * 60 * 1000 <= moment(props.beginDate, 'DD.MM.YYYY').valueOf();
  } else if (props.endDate) {
    return ts + 24 * 60 * 60 * 1000 >= moment(props.endDate, 'DD.MM.YYYY').valueOf();
  }
  return false;
};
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
      <NDatePicker v-model:formatted-value="compVal" v-maska="'####'" type="year" :actions="null" format="yyyy"
        value-format="yyyy" :status="schema?.$error ? 'error' : 'success'" :first-day-of-week="0" clearable
        :is-date-disabled="dateDisabled" />
    </label>
    <p v-if="schema?.$error" class="mt-[2px] text-sm text-error" :class="[size === 'small' ? 'text-xs' : '']">
      {{ $t('error.empty') }}
    </p>
  </div>
</template>
