<script lang="ts" setup>
import { onMounted, ref } from 'vue';
import { useStorage } from '@vueuse/core';
import { useI18n } from 'vue-i18n';
import { required } from '@vuelidate/validators';
import useVuelidate from '@vuelidate/core';
import { LangService } from '@/services/lang.service';
import { i18n } from '@/locales';
import { toCyrill, toLatin } from '@/locales/translate';

const { messages, t, locale } = useI18n();

const currentLocale = locale.value as 'uz' | 'ru' | 'lt' | 'en';

const getMessages = async () => {
  try {
    const { data: response } = await LangService.getMessages();

    const messages: Record<string, Record<string, string>> = {
      uz: {},
      ru: {},
      lt: {},
      en: {}
    };

    response.data.forEach((item: { name: string; code: string; localeName: any }) => {
      messages.uz[item.code] = item.localeName.uz;
      messages.ru[item.code] = item.localeName.ru;
      messages.lt[item.code] = item.localeName.lt;
      messages.en[item.code] = item.localeName.en;
    });

    Object.keys(messages).forEach((lang) => {
      i18n.global.setLocaleMessage(lang, messages[lang]);
    });

    useStorage('messages', {
      uz: messages.uz,
      ru: messages.ru,
      lt: messages.lt,
      en: messages.en
    });
  } finally {
  }
};

getMessages();

const selectionText = ref();

const showEditLang = ref(false);

const form = ref({
  uz: '',
  ru: '',
  lt: '',
  en: ''
});

const rules = {
  uz: { required },
  lt: { required },
  en: { required },
  ru: { required }
};

const v$ = useVuelidate(rules, form, { $scope: false });

const validate = async () => {
  return await v$.value.$validate();
};

const textKey = ref('');
const textId = ref('');

const loading = ref(false);

const addLocale = async () => {
  if (await validate()) {
    try {
      loading.value = true;

      await LangService.update({
        code: textKey.value,
        localeName: form.value,
        id: textId.value || null
      });

      messages.value[currentLocale][textKey.value] = form.value[currentLocale];

      showEditLang.value = false;

      window.$message?.success(t(`success.saved`));
    } catch (error) {
      // eslint-disable-next-line no-console
      console.log(error);

      window.$message?.error(error.response?.data?.error || t('errorMessage'));
    } finally {
      loading.value = false;
    }
  }
};

onMounted(() => {
  document.addEventListener('selectionchange', () => {
    if (showEditLang.value) return;
    selectionText.value = document.getSelection()?.anchorNode?.nodeValue;
  });

  document.addEventListener('keyup', async e => {
    if (e.ctrlKey && e.keyCode === 13 && selectionText.value) {
      textKey.value =
        Object.keys(messages.value[currentLocale]).find(
          item => messages.value[currentLocale][item] === selectionText.value
        ) || '';
      if (textKey.value) {
        try {
          showEditLang.value = true;

          loading.value = true;

          const { data: response } = await LangService.getByCode(textKey.value);

          textId.value = response.data?.id;
          form.value = response.data.localeName;
        } finally {
          loading.value = false;
        }
      }
    }
  });
});
</script>

<template>
  <div>
    <NModal class="w-md" :title="$t('edit')" :show="showEditLang" preset="card" @close="showEditLang = false">
      <div class="grid grid-cols-12 gap-2">
        <CInput v-model:value="form.lt" :disabled="loading" class="col-span-12" :label="$t('uzbekLatin')"
          :schema="v$.lt" translate @translate="form.lt = toLatin(form.uz)">
          <template #suffix>
            <ButtonIcon size="small" icon="heroicons:language" @click="form.lt = toLatin(form.uz)" />
          </template>
        </CInput>
        <CInput v-model:value="form.uz" :disabled="loading" class="col-span-12" :label="$t('uzbekKrill')"
          :schema="v$.uz" translate>
          <template #suffix>
            <ButtonIcon size="small" icon="heroicons:language" @click="form.uz = toCyrill(form.lt)" />
          </template>
        </CInput>
        <CInput v-model:value="form.ru" :disabled="loading" class="col-span-12" :label="$t('russian')"
          :schema="v$.ru" />
        <CInput v-model:value="form.en" :disabled="loading" class="col-span-12" :label="$t('english')"
          :schema="v$.en" />

        <NInput :placeholder="$t('code')" class="col-span-12" :value="textKey" disabled />
      </div>
      <template #footer>
        <div class="flex flex-row justify-end space-x-2">
          <NButton size="medium" :loading="loading" @click="showEditLang = false">
            {{ $t('back') }}
          </NButton>
          <NButton size="medium" type="primary" :loading="loading" @click="addLocale">
            {{ $t('save') }}
          </NButton>
        </div>
      </template>
    </NModal>
  </div>
</template>
