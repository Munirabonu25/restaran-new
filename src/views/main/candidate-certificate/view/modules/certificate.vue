<script setup>

const props = defineProps({
  usageData: {
    type: Object
  },
});

let qrUrl = import.meta.env.VITE_SERVICE_QR_URL;

</script>

<template>
  <div class="shadow-md"
    style="width: 200mm;background-color: #fff; padding:16px; color:#000; display:flex; flex-direction:column; justify-content:space-between; height:1060px; font-family:Arial, sans-serif;">
    <div>
      <!-- Header -->
      <div style="display:flex; flex-direction:row; justify-content:space-between; align-items:center;">
        <div style="width:320px; font-size:20px; font-weight:normal;">
          "ТОШКЕНТ ШАХАР СОГЛИКНИ САКЛАШ ТИББИЙ КЎРИК" МЧЖ
        </div>
        <img alt="Tibbiy ko'rik" style="width:200px;" src="/logo-full.png" />
      </div>

      <!-- Title -->
      <div
        style="text-align:center; font-size:18px; font-weight:normal; margin-top:32px; width:440px; margin-left:auto; margin-right:auto;">
        Тиббий кўрикдан отказиш натижалари бўйича
      </div>
      <div
        style="text-align:center; font-size:18px; font-weight:bold; margin-top:16px; margin-left:auto; margin-right:auto;">
        МАЛУМОТНОМА
      </div>
      <div
        style="text-align:center; font-size:18px; font-weight:bold; margin-top:16px; margin-left:auto; margin-right:auto;">
        № TK0{{ usageData?.serviceTypeCode }}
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
          Паспорт / ID карта серия ва раками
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
        <span style="font-size:18px; font-weight:normal;">Ушбу маълумотнинг амал қилиш муддати</span>
        <span style="font-size:18px; font-weight:500;">
          {{ usageData?.certificateExpireDate }} гача
        </span>
      </div>

      <!-- Commission -->
      <div
        style="display:flex; flex-direction:row; justify-content:space-between; align-items:center; margin-top:24px;">
        <span style="font-size:18px; font-weight:normal;">Комиссия раиси Ф.И.О</span>
        <span style="font-size:18px; font-weight:500;">
          {{ `${usageData?.commissionMember?.lastName || ''} ${usageData?.commissionMember?.firstName
            ||
            ''}
          ${usageData?.commissionMember?.parentName || ''}` }}
        </span>
      </div>
    </div>

    <!-- Footer -->
    <div style="display:flex; flex-direction:row; align-items:center; gap:16px;">
      <div style="min-width: 130px; min-height: 130px;">
        <n-qr-code :value="`${qrUrl}/check/${usageData?.uuid}`"
          style="padding: 0px !important; min-width: 100%; min-height: 100%;" :size="130" />
      </div>

      <span style="font-size:40px; color:#9ca3af; font-weight:500;">
        {{ usageData?.verificationCode }}
      </span>

      <div style="display:flex; white-space: wrap; font-size:14px; line-height:1.4;">
        QR-код сканер қилинганда, ушбу ҳужжатнинг нусхаси “ТОШКЕНТ ШАҲАР СОҒЛИҚНИ САКЛАШ ТИББИЙ КЎРИК”
        МЧЖнинг
        расмий ахборот ресурсидан tshtk.uz домени орқали генерация қилинади. 083/х шаклидаги тиббий
        маълумотнома.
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
  .print-bg {
    -webkit-print-color-adjust: exact !important;
    /* Chrome / Safari */
    color-adjust: exact !important;
    /* Firefox */
    print-color-adjust: exact !important;
  }
}
</style>
