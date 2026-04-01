// src/grid/render/TableCell.tsx
import React, { useRef, useEffect, memo } from 'react';
import { ColumnDefinition, CellValue } from '@/types/tables';
import { CellCoordinate } from '@/types/grid';
import { useStore } from '@/store';
import { CellEditor } from './CellEditor';

interface TableCellProps {
  tableId: string;
  tableType: string;
  section: 'header' | 'body';
  rowIndex: number;
  colIndex: number;
  field: ColumnDefinition;
  value: CellValue;
  isRPairMode?: boolean;
  isCompactMode?: boolean;
}

// 使用自定義 hook 減少重複訂閱
const useCellState = (coordinate: CellCoordinate) => {
  // 訂閱完整的 selectionState，避免多次訂閱
  const selectionState = useStore(state => state.selectionState);
  const editingState = useStore(state => state.editingState);

  // 直接計算狀態
  const isFocused = 
    selectionState.focus.focused !== null &&
    selectionState.focus.focused.tableId === coordinate.tableId &&
    selectionState.focus.focused.section === coordinate.section &&
    selectionState.focus.focused.rowIndex === coordinate.rowIndex &&
    selectionState.focus.focused.colIndex === coordinate.colIndex;

  const isEditing = 
    editingState.mode !== 'none' &&
    editingState.cell !== null &&
    editingState.cell.tableId === coordinate.tableId &&
    editingState.cell.section === coordinate.section &&
    editingState.cell.rowIndex === coordinate.rowIndex &&
    editingState.cell.colIndex === coordinate.colIndex;

  // 簡化多選判斷邏輯
  const isInSelection = React.useMemo(() => {
    const { selection, multiSelection } = selectionState;
    if (!selection && multiSelection.length === 0) return false;
    
    const ranges = selection ? [selection, ...multiSelection] : multiSelection;
    
    return ranges.some(range => {
      if (range.start.tableId !== coordinate.tableId || 
          range.start.section !== coordinate.section) {
        return false;
      }
      
      const minRow = Math.min(range.start.rowIndex, range.end.rowIndex);
      const maxRow = Math.max(range.start.rowIndex, range.end.rowIndex);
      const minCol = Math.min(range.start.colIndex, range.end.colIndex);
      const maxCol = Math.max(range.start.colIndex, range.end.colIndex);
      
      return coordinate.rowIndex >= minRow && coordinate.rowIndex <= maxRow &&
             coordinate.colIndex >= minCol && coordinate.colIndex <= maxCol;
    });
  }, [selectionState.selection, selectionState.multiSelection, coordinate]);

  return { isFocused, isEditing, isInSelection };
};

export const TableCell = memo<TableCellProps>(({
  tableId,
  tableType,
  section,
  rowIndex,
  colIndex,
  field,
  value,
  isRPairMode = false,
  isCompactMode = false
}) => {
  const cellRef = useRef<HTMLTableCellElement>(null);
  
  const coordinate: CellCoordinate = React.useMemo(() => ({
    tableId,
    tableType,
    section,
    rowIndex,
    colIndex
  }), [tableId, tableType, section, rowIndex, colIndex]);

  // 使用自定義 hook
  const { isFocused, isEditing, isInSelection } = useCellState(coordinate);
  
  // ✅ Actions - 只訂閱需要的 actions
  const setFocus = useStore(state => state.setFocus);
  const startEditing = useStore(state => state.startEditing);
  const startSelection = useStore(state => state.startSelection);
  const updateSelection = useStore(state => state.updateSelection);
  const endSelection = useStore(state => state.endSelection);
  const clearSelection = useStore(state => state.clearSelection);
  const showContextMenu = useStore(state => state.showContextMenu);

  // 合併事件處理，减少 useCallback
  const handleMouseDown = React.useCallback((e: React.MouseEvent) => {
    if (e.button === 2) return;
    
    e.preventDefault();
    document.body.classList.add('selecting-mode');
    
    if (e.shiftKey) {
      const currentFocused = useStore.getState().selectionState.focus.focused;
      if (currentFocused) {
        startSelection(currentFocused);
        updateSelection(coordinate);
        endSelection();
      }
    } else if (e.ctrlKey || e.metaKey) {
      const currentRange = useStore.getState().selectionState.selection;
      if (currentRange) {
        endSelection();
      }
      startSelection(coordinate);
      updateSelection(coordinate);
      setFocus(coordinate);
    } else {
      setFocus(coordinate);
      clearSelection();
      startSelection(coordinate);
    }
  }, [coordinate, setFocus, startSelection, updateSelection, endSelection, clearSelection]);

  const handleMouseEnter = React.useCallback((e: React.MouseEvent) => {
    if (e.buttons === 1 && !isEditing) {
      updateSelection(coordinate);
    }
  }, [coordinate, isEditing, updateSelection]);

  const handleMouseUp = React.useCallback(() => {
    document.body.classList.remove('selecting-mode');
    if (useStore.getState().selectionState.isSelecting) {
      endSelection();
    }
  }, [endSelection]);

  const handleContextMenu = React.useCallback((e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    
    if (!isInSelection && !isFocused) {
      setFocus(coordinate);
      clearSelection();
    }
    
    showContextMenu(e.clientX, e.clientY, {
      tableId,
      rowIndex,
      colIndex
    });
  }, [coordinate, isInSelection, isFocused, setFocus, clearSelection, showContextMenu, tableId, rowIndex, colIndex]);

  const handleDoubleClick = React.useCallback((e: React.MouseEvent) => {
    e.stopPropagation();
    if (field.dataSource === 'input' && !isEditing) {
      startEditing(coordinate, 'full', value.formattedText);
    }
  }, [coordinate, field.dataSource, isEditing, value.formattedText, startEditing]);

  const handleKeyDown = React.useCallback((e: React.KeyboardEvent) => {
    if (isEditing) return;
    if (field.dataSource !== 'input') return;

    const { key, ctrlKey, metaKey } = e;
    const cmdOrCtrl = ctrlKey || metaKey;

    if (cmdOrCtrl) return;

    if (['a', 'd', 'w', 's', 'A', 'D', 'W', 'S'].includes(key)) {
      return;
    }

    if (key === 'F2') {
      e.preventDefault();
      startEditing(coordinate, 'full', value.formattedText);
      return;
    }

    if (key === 'Delete') {
      e.preventDefault();
      return;
    }

    if (key === 'Backspace') {
      e.preventDefault();
      startEditing(coordinate, 'quick', '', 'Backspace');
      return;
    }

    if (key.length === 1 && !cmdOrCtrl) {
      e.preventDefault();
      startEditing(coordinate, 'quick', '', key);
      return;
    }
  }, [coordinate, field.dataSource, isEditing, value.formattedText, startEditing]);

  // 使用 useLayoutEffect 同步更新焦點
  React.useLayoutEffect(() => {
    if (isFocused && cellRef.current && !isEditing) {
      cellRef.current.focus({ preventScroll: true });
      
      // 移除 rAF，直接滚動
      cellRef.current.scrollIntoView({
        block: 'nearest',
        inline: 'nearest',
        behavior: 'auto'
      });
    }
  }, [isFocused, isEditing]);

  // 全域 mouseup 事件
  useEffect(() => {
    const handleGlobalMouseUp = () => {
      document.body.classList.remove('selecting-mode');
      if (useStore.getState().selectionState.isSelecting) {
        endSelection();
      }
    };
    
    document.addEventListener('mouseup', handleGlobalMouseUp, { passive: true });
    return () => document.removeEventListener('mouseup', handleGlobalMouseUp);
  }, [endSelection]);

  // 簡化 className 計算
  const cellClassName = React.useMemo(() => {
    const classes: string[] = [
      isCompactMode ? 'header-compact-cell' : 'table-cell'
    ];

    // 焦點狀態最高優先級
    if (isFocused) {
      classes.push('table-cell-selected');
    } else if (isInSelection) {
      // 多選狀態次之
      classes.push('table-cell-in-selection');
    }

    if (isEditing) {
      classes.push('table-cell-editing');
    }

    if (isRPairMode) {
      if (field.key === 'rPlus') {
        classes.push('resistance-cell-rplus');
      } else if (field.key === 'rMinus') {
        classes.push('resistance-cell-rminus');
      }
    }

    if (field.dataSource === 'static' || field.dataSource === 'derived') {
      classes.push('bg-gray-50 text-gray-500 cursor-not-allowed');
    }

    if (value.isGhost) {
      classes.push('ghost-cell');
    }

    return classes.join(' ');
  }, [isCompactMode, isFocused, isInSelection, isEditing, isRPairMode, field.key, field.dataSource, value.isGhost]);

  const isInputField = field.dataSource === 'input';
  const CellContainer = isCompactMode ? 'div' : 'td';

  return (
    <CellContainer
      ref={cellRef as any}
      className={cellClassName}
      tabIndex={isInputField ? 0 : -1}
      onMouseDown={handleMouseDown}
      onMouseEnter={handleMouseEnter}
      onMouseUp={handleMouseUp}
      onDoubleClick={handleDoubleClick}
      onContextMenu={handleContextMenu}
      onKeyDown={handleKeyDown}
      data-cell-id={`${tableId}-${section}-${rowIndex}-${colIndex}`}
    >
      <div className="relative w-full h-full min-h-[32px]">
        {isEditing ? (
          <div className="absolute inset-0">
            <CellEditor
              coordinate={coordinate}
              field={field}
            />
          </div>
        ) : (
          <div className={`px-2 py-1 ${value.isGhost ? 'ghost-text' : ''} flex items-center min-h-[32px]`}>
            {value.formattedText || field.formatPattern || ''}
          </div>
        )}
      </div>
    </CellContainer>
  );
}, (prevProps, nextProps) => {
  // 簡化 memo 比較
  return (
    prevProps.tableId === nextProps.tableId &&
    prevProps.section === nextProps.section &&
    prevProps.rowIndex === nextProps.rowIndex &&
    prevProps.colIndex === nextProps.colIndex &&
    prevProps.field.key === nextProps.field.key &&
    prevProps.value.formattedText === nextProps.value.formattedText &&
    prevProps.value.isGhost === nextProps.value.isGhost &&
    prevProps.isRPairMode === nextProps.isRPairMode &&
    prevProps.isCompactMode === nextProps.isCompactMode
  );
});

TableCell.displayName = 'TableCell';