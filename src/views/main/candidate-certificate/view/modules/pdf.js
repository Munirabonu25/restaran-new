const getHtml = ({ usageData }) => {
  if (!usageData) return '';

  return `
    <html>
      <head>
        <meta charset="utf-8">
        <title>ARIZA</title>
        <style>
          body { font-family: "Arial", sans-serif; }
          @page { size: A4; margin: 2cm 1.5cm 2cm 2cm; }
          .container { width: 200mm; background: #fff; padding:16px; color:#000; display:flex; flex-direction:column; justify-content:space-between; height:1060px; }
          .header, .footer { display:flex; justify-content:space-between; align-items:center; }
          .info-grid { display:grid; grid-template-columns:repeat(3, 1fr); gap:8px; margin-top:16px; font-size:16px; }
          .section-title { text-align:center; font-size:18px; margin-top:16px; font-weight:bold; }
          .section-subtitle { text-align:center; font-size:18px; margin-top:32px; font-weight:normal; }
          .border-top { border-top:1px solid #ccc; margin:24px 0; }
        </style>
      </head>
      <body>
        <div class="container">
          <!-- Header -->
          <div class="header">
            <div style="width:320px; font-size:20px;">"ТОШКЕНТ ШАҲАР СОҒЛИҚНИ САКЛАШ ТИББИЙ КЎРИК" МЧЖ</div>
            <img src="/logo-full.png" alt="Logo" style="width:200px;" />
          </div>

          <!-- Title -->
          <div class="section-subtitle">Тиббий кўрикдан отказиш натижалари бўйича</div>
          <div class="section-title">МАЛУМОТНОМА</div>
          <div class="section-title">
            № TK0${usageData.serviceTypeCode} <span style="color:#3b82f6;">#${usageData.orderNumber}</span>
          </div>

          <!-- Candidate -->
          <div style="font-weight:bold; font-size:18px; margin-top:32px;">
            ${usageData.candidate.lastName || ''} ${usageData.candidate.firstName || ''} ${usageData.candidate.parentName || ''}
          </div>

          <!-- Info Grid -->
          <div class="info-grid">
            <div><span>Паспорт / ID карта серия ва раками</span><span style="font-weight:500;">${usageData.candidate.passportNumber}</span></div>
            <div><span>ЖШШИР</span><span style="font-weight:500;">${usageData.candidate.pinfl}</span></div>
            <div><span>Туғилган сана</span><span style="font-weight:500;">${usageData.candidate.birthDate}</span></div>
            <div><span>Яшаш манзили</span><span style="font-weight:500;">${usageData.candidate.address}</span></div>
            <div><span>Иш/ўқиш жойи</span><span style="font-weight:500;">${usageData.candidate.workplace}</span></div>
            <div><span>Сана</span><span style="font-weight:500;">${usageData.createdDate}</span></div>
          </div>

          <div class="border-top"></div>

          <!-- Summary -->
          <div class="section-subtitle">Тиббий кўрик натижалари бўйича</div>
          <div class="section-title">ХУЛОСА</div>
          <div style="text-align:left; font-size:18px; margin-top:24px;">${usageData.summary}</div>

          <div class="border-top"></div>

          <!-- Expire & Commission -->
          <div class="header" style="margin-top:24px;">
            <span>Ушбу маълумотнинг амал қилиш муддати</span>
            <span style="font-weight:500;">${usageData.certificateExpireDate} гача</span>
          </div>

          <div class="header" style="margin-top:24px;">
            <span>Комиссия раиси Ф.И.О</span>
            <span style="font-weight:500;">
              ${usageData.commissionMember.lastName || ''} ${usageData.commissionMember.firstName || ''} ${usageData.commissionMember.parentName || ''}
            </span>
          </div>

          <!-- Footer -->
          <div class="footer" style="margin-top:24px; gap:16px;">
            <div style="min-width:130px; min-height:130px;">
              <!-- QR kod PNG yoki SVG sifatida joylashtiring -->
              <img src="http://localhost:3038/check/${usageData.uuid}/qr.png" style="width:130px; height:130px;" />
            </div>
            <span style="font-size:40px; color:#9ca3af; font-weight:500;">${usageData.verificationCode}</span>
            <div style="font-size:14px; line-height:1.4; white-space:pre-wrap;">
              QR-код сканер қилинганда, ушбу ҳужжатнинг нусхаси “ТОШКЕНТ ШАҲАР СОҒЛИҚНИ САКЛАШ ТИББИЙ КЎРИК” МЧЖнинг расмий ахборот ресурсидан tshtk.uz домени орқали генерация қилинади. 083/х шаклидаги тиббий маълумотнома.
            </div>
          </div>
        </div>
      </body>
    </html>
  `;
};

export default { getHtml };
