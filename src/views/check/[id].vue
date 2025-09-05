<script setup>
import { useAppStore } from '@/store/modules/app';
import { useThemeStore } from '@/store/modules/theme';
import useVuelidate from '@vuelidate/core';
import { required } from '@vuelidate/validators';
import { PublicService } from '@/services/public.service';
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import Certificate from '@/views/main/candidate-certificate/view/modules/certificate.vue';

const themeStore = useThemeStore();
const appStore = useAppStore();
const route = useRoute()

const usageData = ref(null)
const loading = ref(false)

const initialValue = {
  password: ''
};

const form = ref(initialValue);

const rules = {
  password: { required }
};

const v$ = useVuelidate(rules, form, { $scope: false });

const validate = async () => {
  return await v$.value.$validate();
};

const handleSubmit = async () => {
  if (await validate()) {
    try {
      const payload = {
        uuid: route.params?.id,
        'verification-code': form.value.password
      }

      const { data: response } = await PublicService.verifyDocument(payload);

      usageData.value = response.data
    } catch (error) {
      console.log(error);

      window.$message?.error(error.response?.data?.error || $t('errorMessage'));
    }
  }
};

</script>

<template>
  <div :class="{
    'relative size-full flex-center overflow-hidden': !usageData,
    'overflow-auto': usageData
  }">
    <div v-if="usageData" class="flex flex-row justify-center certificate py-20 w-[220mm]">
      <Certificate :usageData="usageData" />
    </div>

    <NCard v-else :bordered="false" class="relative z-4 w-auto rd-12px">
      <div class="w-400px lt-sm:w-300px">
        <header class="flex-y-center justify-between">
          <img alt="Tibbiy ko'rik" style="width:180px;" src="/logo-full.png" />

          <div class="i-flex-col">
            <ThemeSchemaSwitch :theme-schema="themeStore.themeScheme" :show-tooltip="false"
              class="text-20px lt-sm:text-18px" @switch="themeStore.toggleThemeScheme" />
            <LangSwitch v-if="themeStore.header.multilingual.visible" :lang="appStore.locale"
              :lang-options="appStore.localeOptions" :show-tooltip="false" @change-lang="appStore.changeLocale" />
          </div>
        </header>
        <main class="pt-24px">
          <NForm ref="formRef" :model="model" :rules="rules" size="large" :show-label="false"
            @keyup.enter="handleSubmit">
            <div class="flex flex-col space-y-4">
              <CInput size="large" v-model:value="form.password" :label="$t('verificationCode')" :schema="v$.password"
                type="password" show-password-on="click" />

              <NButton type="primary" size="large" block :loading="loading" @click="handleSubmit">
                {{ $t('confirm') }}
              </NButton>
            </div>
          </NForm>
        </main>
      </div>
    </NCard>
  </div>
</template>

<style lang="scss">
@media print {
  .certificate {
    .shadow-md {
      box-shadow: none;
    }
  }
}
</style>
