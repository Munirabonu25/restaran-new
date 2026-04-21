<script setup lang="ts">
const props = withDefaults(
  defineProps<{
    item: Object;
    paramName: String;
    translateKey: String;
    size?: String;
  }>(),
  {
  }
);

const getType = () => {
  if (['READY', 'PAID', 'ACCEPTED', 'COMPLETED'].includes(props.item?.[props?.paramName])) {
    return 'success'
  }

  else if (['SUSPENDED', 'PENDING', 'REVIEW', 'COUNTING'].includes(props.item?.[props?.paramName])) {
    return 'warning'
  }

  else if (['CANCEL', 'UNPAID', 'REJECTED'].includes(props.item?.[props?.paramName])) {
    return 'error'
  }

  else if ([].includes(props.item?.[props?.paramName])) {
    return 'info'
  }

  return ''
}

</script>

<template>
  <n-tag :bordered="false" :type="getType()" v-bind="props">
    {{ $t(`${translateKey ? translateKey + '.' : ''}${item?.[paramName]}`) }}
  </n-tag>
</template>
