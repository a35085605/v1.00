// src/hooks/useClipboard.ts
import { useCallback } from 'react';
import { useStore } from '@/store';
import { ClipboardEngine } from '@/grid/engine';
import { NumberParser, TimeParser } from '@/domain/parsing';
import { CellValue, ColumnDefinition } from '@/types/tables';

interface ClipboardOptions {
  includeUnits?: boolean;
}

export const useClipboard = () => {
  const selectionState = useStore(state => state.selectionState);
  const acPanel = useStore(state => state.acPanel);
  const dcInverterTables = useStore(state => state.dcInverterTables);
  const dcSamplingTable = useStore(state => state.dcSamplingTable);
  const raSamplingTable = useStore(state => state.raSamplingTable);
  const viTables = useStore(state => state.viTables);
  const vrTables = useStore(state => state.vrTables);
  const updateCellValue = useStore(state => state.updateCellValue);
  const addRow = useStore(state => state.addRow);

  const getAllTables = useCallback(() => {
    return [
      acPanel,
      ...dcInverterTables,
      dcSamplingTable,
      raSamplingTable,
      ...viTables,
      ...vrTables
    ].filter(Boolean);
  }, [acPanel, dcInverterTables, dcSamplingTable, raSamplingTable, viTables, vrTables]);

  const getCellValue = useCallback((coord: any): CellValue => {
    const allTables = getAllTables();
    const table = allTables.find(t => t?.id === coord.tableId);

    if (!table) return { rawValue: null, formattedText: '', isGhost: true };

    const data = coord.section === 'header'
      ? table.headerData
      : table.bodyData[coord.rowIndex];

    const field = table.definition?.[
      coord.section === 'header' ? 'headerFields' : 'bodyFields'
    ]?.[coord.colIndex];

    if (!data || !field) return { rawValue: null, formattedText: '', isGhost: true };

    return data[field.key] || { rawValue: null, formattedText: '', isGhost: true };
  }, [getAllTables]);

  const extractCellsFromRanges = useCallback((ranges: any[]): CellValue[][] => {
    if (ranges.length === 0) return [];

    // 使用第一個範圍（主選區）決定矩形複製範圍
    const mainRange = ranges[0];
    const minRow = Math.min(mainRange.start.rowIndex, mainRange.end.rowIndex);
    const maxRow = Math.max(mainRange.start.rowIndex, mainRange.end.rowIndex);
    const minCol = Math.min(mainRange.start.colIndex, mainRange.end.colIndex);
    const maxCol = Math.max(mainRange.start.colIndex, mainRange.end.colIndex);

    const result: CellValue[][] = [];

    for (let row = minRow; row <= maxRow; row++) {
      const rowData: CellValue[] = [];
      for (let col = minCol; col <= maxCol; col++) {
        const coord = {
          tableId: mainRange.start.tableId,
          section: mainRange.start.section,
          rowIndex: row,
          colIndex: col
        };
        const cellValue = getCellValue(coord);
        rowData.push({
          rawValue: cellValue.formattedText,
          formattedText: cellValue.formattedText,
          isGhost: cellValue.isGhost
        });
      }
      result.push(rowData);
    }

    return result;
  }, [getCellValue]);

  const clearCell = useCallback((coord: any) => {
    const allTables = getAllTables();
    const table = allTables.find(t => t?.id === coord.tableId);

    if (!table) return;

    const field = table.definition?.[
      coord.section === 'header' ? 'headerFields' : 'bodyFields'
    ]?.[coord.colIndex];

    if (!field || field.dataSource !== 'input') return;

    updateCellValue(coord.tableId, coord.section, coord.rowIndex, field.key, null);
  }, [getAllTables, updateCellValue]);

  const clearCellsInRanges = useCallback((ranges: any[]) => {
    ranges.forEach(range => {
      const minRow = Math.min(range.start.rowIndex, range.end.rowIndex);
      const maxRow = Math.max(range.start.rowIndex, range.end.rowIndex);
      const minCol = Math.min(range.start.colIndex, range.end.colIndex);
      const maxCol = Math.max(range.start.colIndex, range.end.colIndex);

      for (let row = minRow; row <= maxRow; row++) {
        for (let col = minCol; col <= maxCol; col++) {
          clearCell({
            tableId: range.start.tableId,
            section: range.start.section,
            rowIndex: row,
            colIndex: col
          });
        }
      }
    });
  }, [clearCell]);

  const pasteData = useCallback(async (startCoord: any, data: CellValue[][]) => {
    const allTables = getAllTables();
    const table = allTables.find(t => t?.id === startCoord.tableId);

    if (!table || !table.definition) return;

    const fields = startCoord.section === 'header'
      ? table.definition.headerFields
      : table.definition.bodyFields;

    if (!fields) return;

    // 自動補足行數（僅 body + repeatable）
    const requiredRows = startCoord.rowIndex + data.length;
    const currentRows = startCoord.section === 'header' ? 1 : table.bodyData.length;

    if (
      startCoord.section === 'body' &&
      table.definition.rowPolicy === 'repeatable' &&
      requiredRows > currentRows
    ) {
      const rowsToAdd = requiredRows - currentRows;
      for (let i = 0; i < rowsToAdd; i++) {
        addRow(table.id);
      }
    }

    for (let r = 0; r < data.length; r++) {
      const targetRow = startCoord.rowIndex + r;

      if (startCoord.section === 'body' && targetRow >= table.bodyData.length) break;

      for (let c = 0; c < data[r].length; c++) {
        const targetCol = startCoord.colIndex + c;

        if (targetCol >= fields.length) break;

        const field = fields[targetCol];

        if (field.dataSource !== 'input') continue;

        const cellData = data[r][c];
        let parsedValue: any = null;

        if (cellData.rawValue !== null && cellData.formattedText !== '') {
          const inputText = cellData.formattedText || String(cellData.rawValue);

          if (field.dataType === 'number') {
            const result = NumberParser.parse(inputText, {
              precision: field.precision,
              smartDecimalMode: false
            });
            if (result.isValid) parsedValue = result.rawValue;
          } else if (field.dataType === 'time') {
            const result = TimeParser.parse(inputText);
            if (result.isValid) parsedValue = result.rawValue;
          } else {
            parsedValue = inputText;
          }
        }

        updateCellValue(table.id, startCoord.section, targetRow, field.key, parsedValue);
      }
    }
  }, [getAllTables, addRow, updateCellValue]);

  const copy = useCallback(async () => {
    const { focus, selection, multiSelection } = selectionState;

    let cellsToCopy: CellValue[][] = [];

    if (multiSelection.length > 0 || selection) {
      const ranges = selection ? [selection, ...multiSelection] : multiSelection;
      cellsToCopy = extractCellsFromRanges(ranges);
    } else if (focus.focused) {
      const cell = getCellValue(focus.focused);
      cellsToCopy = [[cell]];
    }

    if (cellsToCopy.length === 0) return;

    try {
      await ClipboardEngine.copyToClipboard(cellsToCopy);
      console.log(`已複製 ${cellsToCopy.length} 列 × ${cellsToCopy[0]?.length || 0} 欄`);
    } catch (error) {
      console.error('複製失敗:', error);
    }
  }, [selectionState, extractCellsFromRanges, getCellValue]);

  const cut = useCallback(async () => {
    await copy();

    const { focus, selection, multiSelection } = selectionState;

    if (multiSelection.length > 0 || selection) {
      const ranges = selection ? [selection, ...multiSelection] : multiSelection;
      clearCellsInRanges(ranges);
    } else if (focus.focused) {
      clearCell(focus.focused);
    }
  }, [copy, selectionState, clearCellsInRanges, clearCell]);

  const paste = useCallback(async () => {
    const { focus, selection } = selectionState;

    let pasteStart = focus.focused;

    if (selection) {
      pasteStart = {
        ...selection.start,
        rowIndex: Math.min(selection.start.rowIndex, selection.end.rowIndex),
        colIndex: Math.min(selection.start.colIndex, selection.end.colIndex)
      };
    }

    if (!pasteStart) return;

    try {
      const clipboardData = await ClipboardEngine.pasteFromClipboard();
      if (clipboardData.length === 0) return;

      await pasteData(pasteStart, clipboardData);
      console.log(`已貼上 ${clipboardData.length} 列 × ${clipboardData[0]?.length || 0} 欄`);
    } catch (error) {
      console.error('貼上失敗:', error);
    }
  }, [selectionState, pasteData]);

  const deleteSelection = useCallback(() => {
    const { focus, selection, multiSelection } = selectionState;

    if (multiSelection.length > 0 || selection) {
      const ranges = selection ? [selection, ...multiSelection] : multiSelection;
      clearCellsInRanges(ranges);
      console.log('已清空選取範圍');
    } else if (focus.focused) {
      clearCell(focus.focused);
      console.log('已清空焦點儲存格');
    }
  }, [selectionState, clearCellsInRanges, clearCell]);

  const copyTable = useCallback(async (tableId: string, options?: ClipboardOptions) => {
    const allTables = getAllTables();
    const table = allTables.find(t => t?.id === tableId);
    const includeUnits = options?.includeUnits ?? false;

    if (!table || !table.definition) {
      console.error('找不到表格:', tableId);
      return false;
    }

    const cellsToCopy: CellValue[][] = [];

    const getCopyText = (cellValue: CellValue | undefined, field: ColumnDefinition): string => {
      const text = (cellValue?.formattedText || '').trim();
      if (!includeUnits || !field.unit || text === '') return text;

      if (text.endsWith(field.unit) || text.endsWith(` ${field.unit}`)) {
        return text;
      }

      return `${text} ${field.unit}`;
    };

    if (table.definition.headerFields && table.headerData) {
      const headerRow = table.definition.headerFields.map(field => {
        const cellValue = table.headerData![field.key];
        const text = getCopyText(cellValue, field);
        return {
          rawValue: text,
          formattedText: text,
          isGhost: cellValue?.isGhost ?? true
        };
      });
      cellsToCopy.push(headerRow);
    }

    table.bodyData.forEach(rowData => {
      const bodyRow = table.definition.bodyFields.map(field => {
        const cellValue = rowData[field.key];
        const text = getCopyText(cellValue, field);
        return {
          rawValue: text,
          formattedText: text,
          isGhost: cellValue?.isGhost ?? true
        };
      });
      cellsToCopy.push(bodyRow);
    });

    try {
      await ClipboardEngine.copyToClipboard(cellsToCopy);
      console.log(`已複製表格 ${table.definition.label}: ${cellsToCopy.length} 列`);
      return true;
    } catch (error) {
      console.error('複製表格失敗:', error);
      return false;
    }
  }, [getAllTables]);

  return {
    copy,
    cut,
    paste,
    deleteSelection,
    copyTable
  };
};
