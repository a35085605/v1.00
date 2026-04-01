// src/hooks/useMultiSelection.ts
import { useCallback } from 'react';
import { useStore } from '@/store';
import { CellCoordinate } from '@/types/grid';

export const useMultiSelection = () => {
  const selectionState = useStore(state => state.selectionState);
  const startSelection = useStore(state => state.startSelection);
  const updateSelection = useStore(state => state.updateSelection);
  const endSelection = useStore(state => state.endSelection);
  const clearSelection = useStore(state => state.clearSelection);

  /**
   * 處理 Shift+Click 範圍選取
   */
  const handleShiftClick = useCallback((targetCell: CellCoordinate) => {
    const { focus } = selectionState;
    
    if (!focus.focused) {
      // 無焦點時，單純設定焦點
      return;
    }

    // 檢查是否在同一表格和區域
    if (focus.focused.tableId !== targetCell.tableId || 
        focus.focused.section !== targetCell.section) {
      // 跨表格或跨區域，不支援多選
      return;
    }

    // 建立矩形選取範圍
    startSelection(focus.focused);
    updateSelection(targetCell);
    endSelection();
  }, [selectionState, startSelection, updateSelection, endSelection]);

  /**
   * 處理 Ctrl+Click 多選（新增選區）
   */
  const handleCtrlClick = useCallback((targetCell: CellCoordinate) => {
    // 將目標儲存格作為新的單一選區加入
    startSelection(targetCell);
    endSelection();
  }, [startSelection, endSelection]);

  /**
   * 處理 Shift+Arrow 鍵盤多選
   */
  const handleShiftArrow = useCallback((direction: 'up' | 'down' | 'left' | 'right') => {
    const { focus, selection } = selectionState;
    
    if (!focus.focused) return;

    // 如果還沒開始選取，以焦點為起點
    if (!selection) {
      startSelection(focus.focused);
    }

    // 計算新的終點
    const currentEnd = selection?.end || focus.focused;
    let newEnd = { ...currentEnd };

    switch (direction) {
      case 'up':
        if (newEnd.rowIndex > 0) newEnd.rowIndex--;
        break;
      case 'down':
        newEnd.rowIndex++;
        break;
      case 'left':
        if (newEnd.colIndex > 0) newEnd.colIndex--;
        break;
      case 'right':
        newEnd.colIndex++;
        break;
    }

    updateSelection(newEnd);
  }, [selectionState, startSelection, updateSelection]);

  /**
   * 全選當前表格
   */
  const selectAll = useCallback(() => {
    const { focus } = selectionState;
    
    if (!focus.focused) return;

    // TODO: 需要取得表格資料以確定範圍
    // 這裡先實作基礎邏輯
    const start: CellCoordinate = {
      ...focus.focused,
      rowIndex: 0,
      colIndex: 0
    };

    // 假設最大範圍（實際應該從表格定義取得）
    const end: CellCoordinate = {
      ...focus.focused,
      rowIndex: 999, // 將由實際邏輯限制
      colIndex: 999
    };

    startSelection(start);
    updateSelection(end);
    endSelection();
  }, [selectionState, startSelection, updateSelection, endSelection]);

  /**
   * 取得選取範圍內的所有儲存格座標
   */
  const getSelectedCells = useCallback((): CellCoordinate[] => {
    const { selection, multiSelection } = selectionState;
    const ranges = selection ? [selection, ...multiSelection] : multiSelection;
    
    const cells: CellCoordinate[] = [];

    ranges.forEach(range => {
      const minRow = Math.min(range.start.rowIndex, range.end.rowIndex);
      const maxRow = Math.max(range.start.rowIndex, range.end.rowIndex);
      const minCol = Math.min(range.start.colIndex, range.end.colIndex);
      const maxCol = Math.max(range.start.colIndex, range.end.colIndex);

      for (let row = minRow; row <= maxRow; row++) {
        for (let col = minCol; col <= maxCol; col++) {
          cells.push({
            tableId: range.start.tableId,
            tableType: range.start.tableType,
            section: range.start.section,
            rowIndex: row,
            colIndex: col
          });
        }
      }
    });

    return cells;
  }, [selectionState]);

  /**
   * 檢查某個儲存格是否在選取範圍內
   */
  const isCellSelected = useCallback((cell: CellCoordinate): boolean => {
    const { selection, multiSelection } = selectionState;
    const ranges = selection ? [selection, ...multiSelection] : multiSelection;

    return ranges.some(range => {
      if (range.start.tableId !== cell.tableId || 
          range.start.section !== cell.section) {
        return false;
      }

      const minRow = Math.min(range.start.rowIndex, range.end.rowIndex);
      const maxRow = Math.max(range.start.rowIndex, range.end.rowIndex);
      const minCol = Math.min(range.start.colIndex, range.end.colIndex);
      const maxCol = Math.max(range.start.colIndex, range.end.colIndex);

      return cell.rowIndex >= minRow && cell.rowIndex <= maxRow &&
             cell.colIndex >= minCol && cell.colIndex <= maxCol;
    });
  }, [selectionState]);

  return {
    handleShiftClick,
    handleCtrlClick,
    handleShiftArrow,
    selectAll,
    getSelectedCells,
    isCellSelected,
    clearSelection
  };
};