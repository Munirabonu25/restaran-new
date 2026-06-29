<script setup>
import { ref } from 'vue';

const docEmbedUrl = ref(
  'https://docs.google.com/document/d/1SgLgefRR8A9Yf8S_G0BECG-g1c7n8RW107o4zdWIG4w/edit?tab=t.0'
);
</script>

<template>
  <NCard class="card-wrapper" :bordered="false">
    <iframe class="w-full" style="height: calc(100vh - 200px);" :src="docEmbedUrl" frameborder="0"></iframe>
  </NCard>
</template>
