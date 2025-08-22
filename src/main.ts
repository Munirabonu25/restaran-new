import { createApp } from 'vue';
import './plugins/assets';
import { checkPermission } from '@/utils/check-permission'
import { setupAppVersionNotification, setupDayjs, setupIconifyOffline, setupLoading, setupNProgress } from './plugins';
import { setupStore } from './store';
import { setupRouter } from './router';
import { setupI18n } from './locales';
import { vMaska } from "maska/vue"

import App from './App.vue';

async function setupApp() {
  setupLoading();

  setupNProgress();

  setupIconifyOffline();

  setupDayjs();

  const app = createApp(App).directive("maska", vMaska);

  setupStore(app);

  await setupRouter(app);

  setupI18n(app);

  setupAppVersionNotification();

  app.config.globalProperties.$can = checkPermission

  app.mount('#app');
}

setupApp();
