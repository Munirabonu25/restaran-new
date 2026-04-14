<script setup>
import { useAppStore } from '@/store/modules/app';
import { useThemeStore } from '@/store/modules/theme';
import useVuelidate from '@vuelidate/core';
import { required } from '@vuelidate/validators';
import { PublicService } from '@/services/public.service';
import { AttachmentService } from '@/services/main/attachment.service'
import { ref } from 'vue';
import { useRoute } from 'vue-router';
import pdfDocument from './modules/pdf';
import QRCodeStyling from "qr-code-styling";
import { blobToBase64 } from '@/utils/helper';

const themeStore = useThemeStore();
const appStore = useAppStore();
const route = useRoute()

let qrUrl = import.meta.env.VITE_SERVICE_QR_URL;

const usageData = ref(null)
const loading = ref(false)
const base64 = ref(null)

const initialValue = {
  password: ''
};

const form = ref(initialValue);

const rules = {
  password: { required }
};

const v$ = useVuelidate(rules, form);

const validate = async () => {
  return await v$.value.$validate();
};

const getQrCodeBase64 = async (usageData) => {
  const qrCode = new QRCodeStyling({
    width: 150,
    height: 150,
    data: `${qrUrl}/check/${usageData?.uuid}`,
    image: "/logo-full.png",
    dotsOptions: {
      color: "#333333",
      type: "rounded"
    },
    backgroundOptions: {
      color: "#ffffff"
    },
    cornersSquareOptions: {
      color: "#000000",
      type: "extra-rounded"
    },
    cornersDotOptions: {
      color: "#2563eb"
    }
  });

  const blob = await qrCode.getRawData("png");

  return await blobToBase64(blob);
}

const getPdf = async () => {
  try {
    const payload = {
      body: pdfDocument.getHtml({
        usageData: usageData.value,
        qrBase64: await getQrCodeBase64(usageData.value),
      }),
    }

    const { data: response } = await AttachmentService.convertPdf(payload);

    base64.value = response?.data;

    // downloadPdfFromBase64(
    //   response,
    //   `tibbiy-malumotnoma-${usageData.value?.orderNumber}.pdf`
    // );

  } catch (error) {
    console.log(error);
  }
}

const handleSubmit = async () => {
  if (await validate()) {
    try {
      const payload = {
        uuid: route.params?.id,
        'verification-code': form.value.password
      }

      const { data: response } = await PublicService.verifyDocument(payload);

      usageData.value = response.data

      getPdf();
    } catch (error) {
      console.log(error);

      window.$message?.error(error.response?.data?.error || error.response?.data?.message || $t('errorMessage'));
    }
  }
};

</script>

<template>
  <div :class="{
    'relative size-full flex-center overflow-hidden': !usageData,
    'flex flex-row justify-center overflow-auto': usageData
  }">

    <NCard v-if="usageData">
      <div v-if="base64">
        <iframe class="w-full h-[800px]" :src="`data:application/pdf;base64,` + base64" />
      </div>
    </NCard>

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
