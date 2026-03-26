import { logoBase64 } from "@/utils/helper";

const getHtml = ({ usageData, qrBase64 }) => {
  return `
<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8" />
  <title>Tibbiy maʼlumotnoma</title>

  <style>
    @page {
      size: 90mm 120mm;
      margin: 0;
    }
    * {
      box-sizing: border-box;
      font-family: 'Inter', sans-serif;
      color: #000;
      line-height: 1.1;
    }

    body {
      margin: 14px 0 0 14px;
      background: #fff;
      width: 90mm;
      height: 120mm;
      overflow: hidden;
    }

    .container {
      width: 100%;
      height: 100%;
      padding: 10px 14px;
    }

    /* Main layout table to replace Flexbox column */
    .main-layout {
      width: 100%;
      height: 100%;
      border-collapse: collapse;
    }

    .main-layout td {
      padding: 0;
      vertical-align: top;
    }

    .header-row {
      height: auto;
    }

    .content-row {
      height: 100%; /* Takes available space */
    }

    .footer-row {
      position: absolute;
      bottom: 0;
      padding: 0 14px 0 6px;
    }

    .header-name {
      font-size: 20px;
      font-weight: 500;
      margin-bottom: 6px;
      line-height: 1.1;
    }

    /* Data table styles */
    .data-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 9px;
      margin-top: 20px;
    }

    .data-table tr {
      border: none;
    }

    .data-table td {
      padding: 2px 4px;
      vertical-align: middle;
      border-radius: 2px;
      height: 36px;
    }

    /* Zebra striping */
    .data-table tr:nth-child(odd) td {
      background-color: #F8F9FA;
    }

    .data-table tr:nth-child(even) td {
      background-color: transparent;
    }

    .data-table td:first-child {
      width: 45%;
      color: #555;
      font-weight: 600;
    }

    .data-table td:last-child {
      width: 55%;
      text-align: right;
      font-weight: 700;
    }

    .commission-name {
      color: #000;
    }

    /* Footer Table */
    .footer-table {
      width: 100%;
      border-collapse: collapse;
    }

    .footer-table td {
      vertical-align: middle;
    }

    .footer-text {
      font-size: 8px;
      line-height: 1.1;
      text-align: justify;
    }

    .verification-code {
      font-size: 18px;
      color: #9ca3af;
      font-weight: bold;
      line-height: 1;
      margin-bottom: 2px;
    }

  </style>
</head>

<body>
<div class="container">
  <table class="main-layout">
    <!-- Header Row -->
    <tr class="header-row">
      <td>
        <div class="header-name">
          ${usageData?.candidate?.lastName || ""} ${usageData?.candidate?.firstName || ""} ${usageData?.candidate?.parentName || ""}
        </div>
      </td>
    </tr>

    <!-- Content Row -->
    <tr class="content-row">
      <td>
        <table class="data-table">
          <tr>
            <td>JSHSHIR</td>
            <td>${usageData?.candidate?.pinfl || ""}</td>
          </tr>
          <tr>
            <td>
              Pasport/ ID karta<br>
              seriya va raqami
            </td>
            <td>${usageData?.candidate?.passportNumber || ""}</td>
          </tr>
          <tr>
            <td>Tug'ilgan sana</td>
            <td>${usageData?.candidate?.birthDate || ""}</td>
          </tr>
          <tr>
            <td>
              Tibbiy ko'rikdan o'tgan<br>
              sana
            </td>
            <td>${usageData?.createdDate || ""}</td>
          </tr>
          <tr>
            <td>
              Tibbiy ko'rikdan qayta<br>
              o'tish sanasi
            </td>
            <td>${usageData?.certificateExpireDate || ""}</td>
          </tr>
          <tr>
            <td>
              Ishlashga ruxsat<br>
              beriladi
            </td>
            <td></td>
          </tr>
          <tr>
            <td>Komissiya raisi F.I.Sh</td>
            <td class="commission-name">
              ${usageData?.commissionMember?.lastName || ""} ${usageData?.commissionMember?.firstName || ""}
              <br>
              ${usageData?.commissionMember?.parentName || ""}
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>

<div class="footer-row">
          <table class="footer-table">
          <tr>
            <td style="width: 100;">
               <img src="${qrBase64}" style="width:100px; height:100px; display:block;" />
            </td>
            <td>
              <div class="verification-code">
                ${usageData?.verificationCode || ""}
              </div>
              <div class="footer-text">
                QR-kod skaner qilinganda, ushbu hujjatning nusxasi “TShSS TIBBIY KO'RIK” MCHJning rasmiy
                axborot resursidan tshtk.uz domeni orqali generatsiya qilinadigan tibbiy ma'lumotnoma.
              </div>
            </td>
          </tr>
        </table>
</div>
</body>
</html>
`;
};

const getHtmlOld = ({ usageData, qrBase64 }) => {
  return `
<!DOCTYPE html>
<html lang="uz">
<head>
  <meta charset="UTF-8" />
  <title>Tibbiy maʼlumotnoma</title>

  <style>
    * {
      box-sizing: border-box;
      font-family: Arial, sans-serif;
      color: #000;
    }

    body {
      margin: 0;
      background: #fff;
    }

    .container {
      min-height: 100vh;
    }

    .content {
      flex: 1;
    }

    .footer {
      display: flex;
      align-items: center;
      margin-top: 32px;
      position: absolute;
      bottom: 0;
    }

    .print-bg {
      background-color: #F4F6F8;
      border-radius: 4px;
      padding: 4px 8px;
    }

    table {
      width: 100%;
      border-spacing: 0 10px;
    }

    td:first-child {
      width: 30%;
      vertical-align: middle;
    }

    hr {
      border: none;
      border-top: 1px solid #ccc;
      margin: 16px 0;
    }
  </style>
</head>

<body>
<div class="container">

  <!-- ================= CONTENT ================= -->
  <div class="content">

    <!-- Header -->
    <div style="width: 100%;display:flex; justify-content:space-between; align-items:center;">
      <div style="width:320px; font-size:20px;">
        "ТОШКЕНТ ШАҲАР СОҒЛИҚНИ САҚЛАШ ТИББИЙ КЎРИК" МЧЖ
      </div>
      <img src="${logoBase64}" style="width:200px; margin-left:160px;" />
    </div>

    <!-- Title -->
    <div style="text-align:center; font-size:18px; margin-top:32px;">
      Тиббий кўрикдан ўтказиш натижалари бўйича
    </div>
    <div style="text-align:center; font-size:18px; font-weight:bold; margin-top:16px;">
      МАЪЛУМОТНОМА
    </div>
    <div style="text-align:center; font-size:18px; font-weight:bold; margin-top:16px;">
      № TK <span style="color:#3b82f6;">#${usageData?.orderNumber || ""}</span>
    </div>

    <!-- Candidate -->
    <div style="font-weight:bold; font-size:18px; margin-top:32px;">
      ${usageData?.candidate?.lastName || ""}
      ${usageData?.candidate?.firstName || ""}
      ${usageData?.candidate?.parentName || ""}
    </div>

    <!-- Table -->
    <table>
      <tr>
        <td>ЖШШИР</td>
        <td><div class="print-bg">${usageData?.candidate?.pinfl || ""}</div></td>
      </tr>
      <tr>
        <td>Паспорт / ID-карта</td>
        <td><div class="print-bg">${usageData?.candidate?.passportNumber || ""}</div></td>
      </tr>
      <tr>
        <td>Туғилган сана</td>
        <td><div class="print-bg">${usageData?.candidate?.birthDate || ""}</div></td>
      </tr>
      <tr>
        <td>Яшаш манзили</td>
        <td><div class="print-bg">${usageData?.candidate?.address || ""}</div></td>
      </tr>
      <tr>
        <td>Иш / ўқиш жойи</td>
        <td><div class="print-bg">${usageData?.candidate?.contractor?.name || usageData?.candidate?.workplace || ""}</div></td>
      </tr>
      <tr>
        <td>Тиббий кўрик санаси</td>
        <td><div class="print-bg">${usageData?.createdDate || ""}</div></td>
      </tr>
    </table>

    <hr />

    <!-- Summary -->
    <div style="text-align:center; font-size:18px;">
      Тиббий кўрик натижалари бўйича
    </div>
    <div style="text-align:center; font-size:18px; font-weight:bold; margin-top:16px;">
      ХУЛОСА
    </div>
    <div style="font-size:18px; margin-top:16px;">
      ${usageData?.summary || ""}
    </div>

    <hr />

    <!-- Expire -->
    <div style="display:flex; justify-content:space-between; margin-top:24px; font-size:18px;">
      <span style="width: 50%">Ушбу маълумотноманинг амал қилиш муддати</span>
      <span style="width: 50%; text-align: right">${usageData?.certificateExpireDate || ""} гача</span>
    </div>

    <!-- Commission -->
    <div style="display:flex; justify-content:space-between; margin-top:24px; font-size:18px;">
      <span style="width: 50%">Комиссия раиси Ф.И.О</span>
      <span style="width: 50%; text-align: right">
        ${usageData?.commissionMember?.lastName || ""}
        ${usageData?.commissionMember?.firstName || ""}
        ${usageData?.commissionMember?.parentName || ""}
      </span>
    </div>

  </div>

  <!-- ================= FOOTER ================= -->
  <div class="footer">
    <img src="${qrBase64}" style="width:150px; height:150px;" />

    <div style="font-size:40px; color:#9ca3af;">
      ${usageData?.verificationCode || ""}
    </div>

    <div style="font-size:14px; line-height:1.4; margin-left:16px;">
        QR-код сканер қилинганда, ушбу ҳужжатнинг нусхаси “ТОШКЕНТ ШАҲАР СОҒЛИҚНИ САҚЛАШ ТИББИЙ КЎРИК”
        МЧЖнинг расмий ахборот ресурсидан tshtk.uz домени орқали генерация қилинади.
        083/Х шаклидаги тиббий маълумотнома.
    </div>
  </div>

</div>
</body>
</html>
`;
};

export default { getHtml };
