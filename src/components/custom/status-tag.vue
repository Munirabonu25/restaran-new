<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    item: Object;
    paramName: String;
    key: String;
  }>(),
  {
  }
);

const getType = () => {
  if (['READY', 'PAID'].includes(props.item?.[props?.paramName])) {
    return 'success'
  }

  else if (['SUSPENDED'].includes(props.item?.[props?.paramName])) {
    return 'warning'
  }

  else if (['CANCEL', 'UNPAID'].includes(props.item?.[props?.paramName])) {
    return 'error'
  }

  else if ([].includes(props.item?.[props?.paramName])) {
    return 'info'
  }

  return ''
}

</script>

<template>
  <n-tag :bordered="false" :type="getType()">
    {{ $t(`${key ? key + '.' : ''}${item[paramName]}`) }}
  </n-tag>
</template>
