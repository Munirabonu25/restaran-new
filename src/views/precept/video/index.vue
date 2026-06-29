<script setup>
import { ref } from 'vue';
import { $t } from '@/locales';

const videos = ref([
  {
    url: 'https://www.youtube.com/watch?v=4deVCNJq3qc',
    description: 'Naive UI bilan chiroyli UI yaratish'
  },
  {
    url: 'https://www.youtube.com/watch?v=Wy9q22isx3U',
    description: 'Vue Router asoslari'
  }
]);

function getEmbedUrl(url) {
  const videoId = url.split('v=')[1]?.split('&')[0];
  return `https://www.youtube.com/embed/${videoId}`;
}
</script>

<template>
  <NSpace vertical :size="16">
    <NCard class="card-wrapper" :bordered="false">
      <template #header>
        <p class="text-lg font-bold">{{ $t('precept.title') }}</p>
      </template>

      <div class="grid gap-6 sm:grid-cols-1 md:grid-cols-2 lg:grid-cols-3">
        <NCard v-for="(video, index) in videos" :key="index" class="card-wrapper" :bordered="true">
          <div class="aspect-w-16 aspect-h-9 mb-4 rounded overflow-hidden">
            <iframe class="w-full h-full" :src="getEmbedUrl(video.url)" frameborder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowfullscreen></iframe>
          </div>
          <div class="text-sm text-gray-600">
            {{ video.description }}
          </div>
        </NCard>
      </div>
    </NCard>
  </NSpace>
</template>

<style scoped>
.aspect-w-16 {
  aspect-ratio: 16 / 9;
}
</style>
