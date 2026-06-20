import ExcelJS from 'exceljs';
import { formatNumberWithSpaces } from '@/utils/helper';

/**
 * Reusable Excel export helper built on top of exceljs.
 *
 * It is intentionally generic so it can be reused across report pages
 * (flat lists, grouped lists with subtotals, an optional info header, etc.).
 *
 * @typedef {Object} ExcelColumn
 * @property {string}   [key]      Field on the row (supports nested paths like `candidate.birthDate`).
 * @property {string}   title      Column header text.
 * @property {number}   [width]    Column width.
 * @property {'left'|'center'|'right'} [align]  Horizontal alignment (default: 'left', numeric/index: 'center').
 * @property {'index'}  [type]     `index` renders an auto-incrementing row number.
 * @property {(row:any,index:number)=>any} [value]  Custom cell value resolver (overrides `key`).
 * @property {boolean}  [numeric]  Treat the value as a number (thousands-formatted, summable).
 * @property {'sum'|((rows:any[])=>any)} [summary]  How to build this column's value in total rows.
 * @property {ExcelColumn[]} [children]  Leaf columns under a grouped header (renders a two-row header:
 *                                       this column's `title` spans its children, leaf columns hold the data).
 *
 * @typedef {Object} ExcelGroup
 * @property {string} label  Group title row text.
 * @property {any[]}  rows    Rows belonging to the group.
 */

const THIN = { style: 'thin', color: { argb: 'FFBFBFBF' } };
const ALL_BORDERS = { top: THIN, left: THIN, bottom: THIN, right: THIN };
const HEADER_FILL = { type: 'pattern', pattern: 'solid', fgColor: { argb: 'FFF2F2F2' } };

const resolveValue = (column, row, index) => {
  if (column.type === 'index') return index + 1;
  if (typeof column.value === 'function') return column.value(row, index);
  if (column.key?.includes('.')) {
    return column.key.split('.').reduce((acc, part) => acc?.[part], row);
  }
  return row?.[column.key];
};

const alignmentFor = column => {
  if (column.align) return column.align;
  return column.numeric || column.type === 'index' ? 'center' : 'left';
};

const writeCell = (cell, rawValue, column) => {
  if (column?.numeric) {
    const num = Number(rawValue);
    const value = Number.isFinite(num) ? num : 0;
    cell.value = value;
    // Keep decimals as-is (no rounding); integers stay clean (no trailing dot/zeros).
    cell.numFmt = Number.isInteger(value) ? '#,##0' : '#,##0.########';
  } else {
    cell.value = rawValue ?? '';
  }
  cell.border = ALL_BORDERS;
  cell.alignment = { vertical: 'middle', horizontal: alignmentFor(column) };
};

const writeDataRow = (ctx, dataRow, index) => {
  const { worksheet, columns } = ctx;
  const row = worksheet.addRow(columns.map(() => ''));
  columns.forEach((column, idx) => {
    writeCell(row.getCell(idx + 1), resolveValue(column, dataRow, index), column);
  });
};

const summaryCellValue = (column, subset, labelHolder) => {
  if (column.summary === 'sum') {
    return subset.reduce((sum, row) => sum + (Number(resolveValue(column, row, 0)) || 0), 0);
  }
  if (typeof column.summary === 'function') return column.summary(subset);
  if (!labelHolder.placed) {
    labelHolder.placed = true;
    return labelHolder.label;
  }
  return '';
};

const writeSummaryRow = (ctx, subset) => {
  const { worksheet, columns, totalLabel } = ctx;
  const labelHolder = { placed: false, label: totalLabel };
  const row = worksheet.addRow(columns.map(() => ''));
  columns.forEach((column, idx) => {
    const cell = row.getCell(idx + 1);
    const value = summaryCellValue(column, subset, labelHolder);
    if (column.summary) {
      writeCell(cell, value, column);
    } else {
      cell.value = value;
      cell.border = ALL_BORDERS;
      cell.alignment = { vertical: 'middle', horizontal: alignmentFor(column) };
    }
    cell.font = { bold: true };
  });
};

const writeHeaderBlock = (worksheet, { title, info, columnCount }) => {
  const mergeFullRow = rowNumber => worksheet.mergeCells(rowNumber, 1, rowNumber, columnCount);

  if (title) {
    const row = worksheet.addRow([title]);
    mergeFullRow(row.number);
    row.font = { bold: true, size: 14 };
    row.alignment = { horizontal: 'center', vertical: 'middle' };
    row.height = 26;
  }

  info.filter(Boolean).forEach(line => {
    const text = line.label ? `${line.label}: ${line.value ?? ''}` : `${line.value ?? ''}`;
    const row = worksheet.addRow([text]);
    mergeFullRow(row.number);
    row.font = { bold: true, size: 11 };
    row.alignment = { horizontal: 'left', vertical: 'middle' };
  });

  if (title || info.length) worksheet.addRow([]);
};

const flattenColumns = columns => columns.flatMap(column => (column.children?.length ? column.children : [column]));

const styleHeaderCell = cell => {
  cell.font = { bold: true };
  cell.fill = HEADER_FILL;
  cell.border = ALL_BORDERS;
  cell.alignment = { vertical: 'middle', horizontal: 'center', wrapText: true };
};

const writeColumnHeaders = (worksheet, columns) => {
  const hasGroups = columns.some(column => column.children?.length);

  if (!hasGroups) {
    const headerRow = worksheet.addRow(columns.map(column => column.title));
    headerRow.eachCell(cell => styleHeaderCell(cell));
    return;
  }

  const row1 = worksheet.addRow([]);
  const row2 = worksheet.addRow([]);

  const styleAndMerge = (top, left, bottom, right) => {
    for (let r = top; r <= bottom; r += 1) {
      for (let c = left; c <= right; c += 1) {
        styleHeaderCell(worksheet.getRow(r).getCell(c));
      }
    }
    worksheet.mergeCells(top, left, bottom, right);
  };

  let colIdx = 1;
  columns.forEach(column => {
    const children = column.children || [];
    if (children.length) {
      worksheet.getRow(row1.number).getCell(colIdx).value = column.title;
      styleAndMerge(row1.number, colIdx, row1.number, colIdx + children.length - 1);
      children.forEach((child, idx) => {
        const cell = worksheet.getRow(row2.number).getCell(colIdx + idx);
        cell.value = child.title;
        styleHeaderCell(cell);
      });
      colIdx += children.length;
    } else {
      worksheet.getRow(row1.number).getCell(colIdx).value = column.title;
      styleAndMerge(row1.number, colIdx, row2.number, colIdx);
      colIdx += 1;
    }
  });
};

const writeGroups = (ctx, groups) => {
  const { worksheet, columns } = ctx;
  const hasSummary = columns.some(column => column.summary);
  groups.forEach(group => {
    const groupRow = worksheet.addRow([group.label]);
    worksheet.mergeCells(groupRow.number, 1, groupRow.number, columns.length);
    groupRow.font = { bold: true };
    groupRow.alignment = { horizontal: 'left', vertical: 'middle' };
    groupRow.eachCell(cell => (cell.border = ALL_BORDERS));

    const rows = group.rows || [];
    rows.forEach((dataRow, index) => writeDataRow(ctx, dataRow, index));
    if (hasSummary && rows.length) writeSummaryRow(ctx, rows);
  });
};

const downloadBlob = (blob, fileName) => {
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = fileName.endsWith('.xlsx') ? fileName : `${fileName}.xlsx`;
  link.click();
  URL.revokeObjectURL(link.href);
};

/**
 * @param {Object} options
 * @param {string}        [options.fileName='report']
 * @param {string}        [options.sheetName='Sheet1']
 * @param {string}        [options.title]      Bold title merged across all columns.
 * @param {{label:string,value:any}[]} [options.info=[]]  Header lines (e.g. contractor name / INN).
 * @param {ExcelColumn[]} options.columns
 * @param {any[]}         [options.rows]       Flat data (use this OR `groups`).
 * @param {ExcelGroup[]}  [options.groups]     Grouped data with per-group subtotals.
 * @param {boolean}       [options.grandTotal=false]  Append a grand-total row across all rows.
 * @param {string}        [options.totalLabel='Total']  Label used in subtotal / grand-total rows.
 * @param {boolean}       [options.download=true]  Trigger a browser download.
 * @returns {Promise<Blob>} The generated workbook as a Blob.
 */
export async function exportToExcel(options) {
  const {
    fileName = 'report',
    sheetName = 'Sheet1',
    title = '',
    info = [],
    columns = [],
    rows = null,
    groups = null,
    grandTotal = false,
    totalLabel = 'Total',
    download = true
  } = options;

  const workbook = new ExcelJS.Workbook();
  const worksheet = workbook.addWorksheet(sheetName);

  const leafColumns = flattenColumns(columns);
  const ctx = { worksheet, columns: leafColumns, totalLabel };

  writeHeaderBlock(worksheet, { title, info, columnCount: leafColumns.length || 1 });
  writeColumnHeaders(worksheet, columns);

  if (Array.isArray(groups)) {
    writeGroups(ctx, groups);
    if (grandTotal) {
      const all = groups.flatMap(group => group.rows || []);
      if (all.length) writeSummaryRow(ctx, all);
    }
  } else {
    const list = rows || [];
    list.forEach((dataRow, index) => writeDataRow(ctx, dataRow, index));
    const hasSummary = leafColumns.some(column => column.summary);
    if (grandTotal && hasSummary && list.length) writeSummaryRow(ctx, list);
  }

  leafColumns.forEach((column, idx) => {
    worksheet.getColumn(idx + 1).width = column.width || 18;
  });

  const buffer = await workbook.xlsx.writeBuffer();
  const blob = new Blob([buffer], {
    type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  });

  if (download) downloadBlob(blob, fileName);

  return blob;
}

/**
 * Convenience helper to format a number for non-numeric (string) Excel cells,
 * mirroring the in-app display formatting.
 */
export const excelNumber = value => formatNumberWithSpaces(`${value ?? 0}`);
