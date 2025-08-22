<script setup lang="ts">
import { computed } from 'vue';
import { NConfigProvider, darkTheme, dateRuRU, ruRU } from 'naive-ui';
import type { NDateLocale, NLocale, WatermarkProps } from 'naive-ui';
import { useThemeStore } from './store/modules/theme';
import { useAuthStore } from './store/modules/auth';
import TranslateGlobalForm from './views/references/translate/modules/translate-global-form.vue';
import { useAppStore } from './store/modules/app';
import { uzLt } from './locales/naive/uzLt';
import { uzCr } from './locales/naive/uzCr';

import 'devextreme/dist/css/dx.light.css';

defineOptions({
  name: 'App'
});

const appStore = useAppStore();

const currentNaiveLocale = computed<{
  locale: NLocale | null;
  dateLocale: NDateLocale | null;
}>(() => {
  if (appStore.locale === 'ru') {
    return {
      locale: ruRU,
      dateLocale: dateRuRU
    };
  } else if (appStore.locale === 'lt') {
    return {
      locale: uzLt,
      dateLocale: dateRuRU
    };
  } else if (appStore.locale === 'uz') {
    return {
      locale: uzCr,
      dateLocale: dateRuRU
    };
  }
  return {
    locale: null,
    dateLocale: null
  };
});

const themeStore = useThemeStore();
const authStore = useAuthStore();

const naiveDarkTheme = computed(() => (themeStore.darkMode ? darkTheme : undefined));

const watermarkProps = computed<WatermarkProps>(() => {
  const content =
    themeStore.watermark.enableUserName && authStore.userInfo.userName
      ? authStore.userInfo.userName
      : themeStore.watermark.text;

  return {
    content,
    cross: true,
    fullscreen: true,
    fontSize: 16,
    lineHeight: 16,
    width: 384,
    height: 384,
    xOffset: 12,
    yOffset: 60,
    rotate: -15,
    zIndex: 9999
  };
});
</script>

<template>
  <NConfigProvider :theme="naiveDarkTheme" :theme-overrides="themeStore.naiveTheme" :locale="currentNaiveLocale?.locale"
    :date-locale="currentNaiveLocale?.dateLocale" class="h-full">
    <AppProvider>
      <RouterView class="bg-layout" />
      <NWatermark v-if="themeStore.watermark.visible" v-bind="watermarkProps" />

      <TranslateGlobalForm />
    </AppProvider>
  </NConfigProvider>
</template>

<style scoped></style>
