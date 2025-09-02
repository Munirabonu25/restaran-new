<script setup lang="ts">
import { computed, ref } from 'vue';

const props = withDefaults(
  defineProps<{
    label: string;
    clearable: boolean;
    schema?: any;
    value?: any;
    message?: string;
    disabled?: boolean;
    light?: boolean;
    placeholder?: string;
    size?: string;
  }>(),
  {
    label: '',
    clearable: true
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

const datepickerRef = ref<any>(null);

const show = ref(false);
</script>

<template>
  <div>
    <label :for="id" :class="[
      schema?.$error ? 'error' : '',
      light ? 'bg-white' : '',
    ]">
      <div class="text">
        {{ $t('tabel.fromDate') }} / {{ $t('tabel.endDate') }}
        <span v-if="schema?.required" class="text-error">*</span>
      </div>
      <NDatePicker ref="datepickerRef" v-model:formatted-value="compVal" v-model:show="show" end-placeholder=" "
        start-placeholder=" " :placeholder="$t('dateFormat')" type="daterange" clearable format="dd.MM.yyyy"
        value-format="dd.MM.yyyy" :actions="null" :update-value-on-close="true" :close-on-select="true"
        :first-day-of-week="0" :status="schema?.$error ? 'error' : 'success'" />
    </label>
    <p v-if="schema?.$error" class="mt-[2px] text-sm text-error" :class="[size === 'small' ? 'text-xs' : '']">
      {{ message ? message : schema?.$model ? $t('error.invalid') : $t('error.empty') }}
    </p>
  </div>
</template>
