<template>
  <div class="intro-ygrid grid-cols-12 gap-6">
    <div class="col-span-12 overflow-auto lg:overflow-visible box p-2 z-40">
      <dx-data-grid id="id" :data-source="computedItemList" keyExpr="id" :allow-column-reordering="true"
        :allow-column-resizing="true" :column-auto-width="true" :show-borders="true" :show-row-lines="true"
        @exporting="onExporting" ref="dataGridRefKey" :noDataText="$t('actions.no-data')">
        <dx-filter-row :visible="true" />
        <dx-group-panel :visible="false" />
        <dx-grouping :autoExpandAll="true" />
        <dx-paging :pageSize="10" />
        <dx-export :enabled="true" :allow-export-selected-data="true" />
        <dx-selection :select-all-mode="allMode" :show-check-boxes-mode="'always'" mode="multiple" />
        <dx-column :caption="$t('item')">
          <!-- <dx-column dataField="sku" :caption="$t('itemController.sku')" :allowSorting="true"
						:allowFiltering="true" :allowGrouping="false" :allowReordering:="false"
					 /> -->
          <dx-column dataField="name" :caption="$t('name')" :allowSorting="true" :allowFiltering="true"
            :allowGrouping="false" :allowReordering:="false" />
          <dx-column dataField="itemUnit.name" :caption="$t('itemUnit')" :allowSorting="true" :allowFiltering="true"
            :allowGrouping="false" :allowReordering:="false" />
          <!-- <dx-column  dataField="barcodes" :caption="$t('barcode')"
						:calculateCellValue="(data) =>
							data.barcodes.map((barcode) => barcode.barcode).join(', ')
							" /> -->
          <!-- <dx-column  dataField="itemModels" :calculateCellValue="(data) =>
						data.itemModels.map((item) => item.genericValue).join(', ')
						" :caption="$t('wdIncome.additionalInfo')" cell-template="diff-cell-template" alignment="center"
						:allowFiltering="true" :allowSorting="true" /> -->

          <dx-column v-if="activeTab === 'department'" :caption="$t('count')" dataField="remaining" alignment="center"
            :calculate-cell-value="(data) => formatNumberWithSpaces(`${data}`)" />
          <dx-column v-if="activeTab === 'income-price'" :caption="$t('incomePrice')" dataField="incomePrice"
            alignment="center" :calculate-cell-value="(data) => formatNumberWithSpaces(`${data}`)" />
          <dx-column v-if="activeTab === 'price-sale'" :caption="$t('priceSale')" dataField="priceSale"
            alignment="center" :calculate-cell-value="(data) => formatNumberWithSpaces(`${data}`)" />
        </dx-column>
        <template #diff-cell-template="{ data }">
          <table class="w-full">
            <thead>
              <tr class="border-b-2 whitespace-nowrap px-2 py-1 text-center">
                <th v-for="(el, index) in data.data.itemModels" class="whitespace-nowrap px-3 py-2 text-center">
                  {{ getSelectLabel(el, "itemFieldName", true) }}<br />
                </th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td class="whitespace-nowrap px-2 py-1 text-center" v-for="(item, index) in data.data.itemModels">
                  {{ item.genericValue }}
                </td>
              </tr>
            </tbody>
          </table>
        </template>
        <template v-for="el in depIds">
          <dx-column :caption="getCaptionDepWithId(el)?.name">
            <dx-column :calculate-cell-value="(data) => calculateCellValue(data, el)" :caption="$t('count')"
              alignment="center" />
          </dx-column>
        </template>
      </dx-data-grid>
    </div>
  </div>
</template>
<script setup>
import {
  DxDataGrid,
  DxGroupPanel,
  DxGrouping,
  DxPaging,
  DxSelection,
  DxFilterRow,
  DxColumn,
  DxExport,
} from "devextreme-vue/data-grid";
import { locale as localeGrid, loadMessages } from "devextreme/localization";
import { defineProps, ref, onMounted, unref, watch, computed } from "vue";
import ruMessages from "devextreme/localization/messages/ru.json";
import enMessages from "devextreme/localization/messages/en.json";
import { exportDataGrid } from "devextreme/excel_exporter";
import { formatNumberWithSpaces, setTodaysDate } from "@/utils/helper";
import { saveAs } from "file-saver-es";
import uzMessages from "./uz.json";
import { Workbook } from "exceljs";
import { useI18n } from "vue-i18n";

const { locale, t } = useI18n();
const searchQuery = ref("");

const props = defineProps({
  data: {
    type: Array,
    default: [],
  },
  loading: {
    type: Boolean,
    default: false,
  },
  depIds: {
    type: Array,
    default: [],
  },
  computedDepList: {
    type: Array,
    default: [],
  },
  activeTab: {
    type: Number,
    default: 0,
  },
});

const calculateCellValue = (data, id) => {
  let obj = data.depsWithRemaining.find((el) => el.depId === id);
  return formatNumberWithSpaces(obj?.depRemaining);
};

const getCaptionDepWithId = (id) => props.computedDepList?.deepFind('children', el => el.id === id);

const dataGridRefKey = ref(null);

const dataGrid = computed(() => dataGridRefKey.value.instance);

let computedItemList = computed(() => props.data);

loadMessages(ruMessages);
loadMessages(enMessages);
loadMessages(uzMessages);
localeGrid(locale.value);

const filteredDataSource = computed(() => {
  if (!searchQuery.value) {
    return props.data; // Search qiymati bo'lmasa, barcha ro'yxatni qaytaradi
  }
  return props.data.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.value.toLowerCase())
  );
});

// DataGrid elementini olish

watch(
  () => props.data,
  () => {
    // Ro'yxat o'zgarganda avtomatik yangilash
    if (dataGridRefKey.value) {
      dataGridRefKey.value.instance.refresh();
    }
  }
);

watch(
  () => locale.value,
  (newValue) => {
    localeGrid(newValue);
    window.location.reload();
  }
);

watch(
  () => props.loading,
  (newValue) => {
    if (newValue) {
      dataGrid.value.beginCustomLoading();
    } else {
      dataGrid.value.endCustomLoading();
    }
  }
);
const onExporting = (e) => {
  const workbook = new Workbook();
  const worksheet = workbook.addWorksheet(setTodaysDate());

  exportDataGrid({
    component: e.component,
    worksheet,
    autoFilterEnabled: true,
    customizeCell: (options) => {
      const { gridCell, excelCell } = options;
      if (gridCell?.rowType === "data") {
        // itemCategoryName uchun
        if (gridCell.column?.caption === t("itemCategoriesController.title")) {
          excelCell.value = gridCell.data.itemCategoryNameUz
            ? getSelectLabel(gridCell.data, "itemCategoryName", true)
            : "";
        }

        // itemUnitName uchun
        if (gridCell.column?.caption === t("itemController.unitType")) {
          excelCell.value = gridCell.data.itemUnitNameUz
            ? getSelectLabel(gridCell.data, "itemUnitName", true)
            : "";
        }
      } else {
        excelCell.value = gridCell.column.caption;
      }
    },
  }).then(() => {
    workbook.xlsx.writeBuffer().then((buffer) => {
      saveAs(
        new Blob([buffer], { type: "application/octet-stream" }),
        `${props.depIds
          .map((id) => getCaptionDepWithId(id)?.name)
          .join(" ")} ${setTodaysDate()}.xlsx`
      );
    });
  });

  e.cancel = true; // Standart eksportni to'xtatish
};

onMounted(() => {
  //   changeLang();
});
</script>
<style>
.dark .dx-item {
  color: rgb(148 163 184) !important;
  background: rgb(var(--color-darkmode-500));
}
</style>
