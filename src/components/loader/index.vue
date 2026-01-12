<script setup>
import { bgBlur } from '@/utils/helper';
import { computed } from 'vue'

const props = defineProps({
  loading: {
    type: Boolean,
    default: false,
  },
  sx: {
    type: Object,
    default: () => ({}),
  },
})

const containerStyle = computed(() => ({
  position: 'absolute',
  top: 0,
  left: 0,
  width: '100%',
  height: '100%',
  zIndex: 9,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  ...bgBlur({ color: `rgb(var(--container-bg-color))` }),
  ...props.sx,
}))
</script>

<template>
  <div v-if="loading" :style="containerStyle" class="loader-wrapper">
    <div class="progress" />
  </div>
</template>

<style scoped>
.loader-wrapper::before {
  content: "";
  position: absolute;
  inset: 0;
  background: inherit;
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.progress {
  width: 100%;
  max-width: 320px;
  height: 4px;
  background-color: rgba(0, 0, 0, 0.1);
  overflow: hidden;
  position: relative;
}

.progress::after {
  content: "";
  position: absolute;
  left: -40%;
  width: 40%;
  height: 100%;
  background-color: currentColor;
  animation: loading 1.2s infinite;
}

@keyframes loading {
  0% {
    left: -40%;
  }

  100% {
    left: 100%;
  }
}
</style>
