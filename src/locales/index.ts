import type { App } from 'vue';
import { useStorage } from '@vueuse/core';
import { createI18n } from 'vue-i18n';
import { LangService } from '@/services/lang.service';

const messages = useStorage('messages', {
  uz: {},
  ru: {},
  lt: {},
  en: {}
});

const defaultLocale = useStorage('locale', 'lt');

export const i18n = createI18n({
  locale: defaultLocale.value,
  messages: messages.value,
  legacy: false,
  missing: (locale, code) => {
    if (!Object.values((messages.value as any)[locale]).includes(code)) {
      LangService.create({
        code,
        localeName: {
          en: code,
          lt: code,
          ru: code,
          uz: code
        }
      });
      messages.value.uz[code] = code;
      messages.value.ru[code] = code;
      messages.value.lt[code] = code;
      messages.value.en[code] = code;
    }
  }
});

export const setupI18n = (app: App) => {
  app.use(i18n);
};

export const $t = i18n.global.t as App.I18n.$T;

export const setLocale = (locale: App.I18n.LangType) => {
  i18n.global.locale.value = locale;
};
