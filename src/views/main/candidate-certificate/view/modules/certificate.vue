<script setup>
import { ref, onMounted } from "vue";
import QRCodeStyling from "qr-code-styling";

const props = defineProps({
  usageData: Object,
});

let qrUrl = import.meta.env.VITE_SERVICE_QR_URL;
const qrRef = ref(null);
const qrBase64 = ref(null);

onMounted(async () => {
  const qrCode = new QRCodeStyling({
    width: 150,
    height: 150,
    data: `${qrUrl}/check/${props.usageData?.uuid}`,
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

  qrCode.append(qrRef.value);

  const blob = await qrCode.getRawData("png");
  qrBase64.value = await blobToBase64(blob);

});
</script>

<template>
  <div class="shadow-md"
    style="width: 200mm;background-color: #fff; padding:16px; color:#000; display:flex; flex-direction:column; justify-content:space-between; height:1040px; font-family:Arial, sans-serif;">
    <div>
      <!-- Header -->
      <div style="display:flex; flex-direction:row; justify-content:space-between; align-items:center;">
        <div style="width:320px; font-size:20px; font-weight:normal;">
          "ТОШКЕНТ ШАҲАР СОҒЛИҚНИ САҚЛАШ ТИББИЙ КЎРИК" МЧЖ
        </div>
        <img alt="Tibbiy ko‘rik" style="width:200px;" src="/logo-full.png" />
      </div>

      <!-- Title -->
      <div
        style="text-align:center; font-size:18px; font-weight:normal; margin-top:32px; width:440px; margin-left:auto; margin-right:auto;">
        Тиббий кўрикдан ўтказиш натижалари бўйича
      </div>
      <div
        style="text-align:center; font-size:18px; font-weight:bold; margin-top:16px; margin-left:auto; margin-right:auto;">
        МАЪЛУМОТНОМА
      </div>
      <div
        style="text-align:center; font-size:18px; font-weight:bold; margin-top:16px; margin-left:auto; margin-right:auto;">
        № TK
        <span style="color:#3b82f6;">#{{ usageData?.orderNumber }}</span>
      </div>

      <!-- Candidate -->
      <div style="font-weight:bold; font-size:18px; margin-top:32px;">
        {{ `${usageData?.candidate?.lastName || ''} ${usageData?.candidate?.firstName || ''}
        ${usageData?.candidate?.parentName || ''}` }}
      </div>

      <div style="display: grid; grid-template-columns: repeat(12, 1fr); gap: 10px; margin-top: 16px;">
        <div style="grid-column: span 4; display: flex; flex-direction: row; align-items: center;">
          ЖШШИР
        </div>
        <div style="grid-column: span 8;">
          <div class="print-bg">
            {{ usageData?.candidate?.pinfl }}
          </div>
        </div>

        <div style="grid-column: span 4; display: flex; flex-direction: row; align-items: center;">
          Паспорт / ID-карта серия ва рақами
        </div>
        <div style="grid-column: span 8;">
          <div class="print-bg">
            {{ usageData?.candidate?.passportNumber }}
          </div>
        </div>

        <div style="grid-column: span 4; display: flex; flex-direction: row; align-items: center;">
          Туғилган сана
        </div>
        <div style="grid-column: span 8;">
          <div class="print-bg">
            {{ usageData?.candidate?.birthDate }}
          </div>
        </div>

        <div style="grid-column: span 4; display: flex; flex-direction: row; align-items: center;">
          Яшаш манзили
        </div>
        <div style="grid-column: span 8;">
          <div class="print-bg">
            {{ usageData?.candidate?.address }}
          </div>
        </div>

        <div style="grid-column: span 4; display: flex; flex-direction: row; align-items: center;">
          Иш/ўқиш жойи
        </div>
        <div style="grid-column: span 8;">
          <div class="print-bg">
            {{ usageData?.candidate?.workplace }}
          </div>
        </div>

        <div style="grid-column: span 4; display: flex; flex-direction: row; align-items: center;">
          Тиббий кўрикдан ўтган сана
        </div>
        <div style="grid-column: span 8;">
          <div class="print-bg">
            {{ usageData?.createdDate }}
          </div>
        </div>
      </div>

      <div style="border-top:1px solid #ccc; margin:16px 0;"></div>

      <!-- Summary -->
      <div style="text-align:center; font-size:18px; font-weight:normal; margin-left:auto; margin-right:auto;">
        Тиббий кўрик натижалари бўйича
      </div>
      <div
        style="text-align:center; font-size:18px; font-weight:bold; margin-top:16px; margin-left:auto; margin-right:auto;">
        ХУЛОСА
      </div>
      <div style="text-align:left; font-size:18px; font-weight:normal; margin-top:16px;">
        {{ usageData?.summary }}
      </div>

      <div style="border-top:1px solid #ccc; margin:16px 0;"></div>

      <!-- Expire Date -->
      <div
        style="display:flex; flex-direction:row; justify-content:space-between; align-items:center; margin-top:24px;">
        <span style="font-size:18px; font-weight:normal;">Ушбу маълумотноманинг амал қилиш муддати</span>
        <span style="font-size:18px; font-weight:500;">
          {{ usageData?.certificateExpireDate }} гача
        </span>
      </div>

      <!-- Commission -->
      <div
        style="display:flex; flex-direction:row; justify-content:space-between; align-items:center; margin-top:24px;">
        <span style="font-size:18px; font-weight:normal;">Комиссия раиси Ф.И.О</span>
        <span style="font-size:18px; font-weight:500;">
          {{ `${usageData?.commissionMember?.lastName || ''} ${usageData?.commissionMember?.firstName || ''}
          ${usageData?.commissionMember?.parentName || ''}` }}
        </span>
      </div>
    </div>

    <!-- Footer -->
    <div style="display:flex; flex-direction:row; align-items:center; gap:16px;">
      <div style="min-width: 150px; min-height: 150px; max-width: 150px; max-height: 150px;">
        <div ref="qrRef"></div>
      </div>

      <span style="font-size:40px; color:#9ca3af; font-weight:500;">
        {{ usageData?.verificationCode }}
      </span>

      <div style="display:flex; white-space: wrap; font-size:14px; line-height:1.4;">
        QR-код сканер қилинганда, ушбу ҳужжатнинг нусхаси “ТОШКЕНТ ШАҲАР СОҒЛИҚНИ САҚЛАШ ТИББИЙ КЎРИК”
        МЧЖнинг расмий ахборот ресурсидан tshtk.uz домени орқали генерация қилинади.
        083/Х шаклидаги тиббий маълумотнома.
      </div>
    </div>
  </div>
</template>

<style lang="scss">
.print-bg {
  background-color: #F4F6F8 !important;
  border-radius: 4px;
  padding: 4px 8px;
}

@media print {
  @page {
    size: A4;
    margin: 0;
  }

  body {
    margin: 0;
  }

  .print-bg {
    -webkit-print-color-adjust: exact !important;
    color-adjust: exact !important;
    print-color-adjust: exact !important;
  }
}
</style>
