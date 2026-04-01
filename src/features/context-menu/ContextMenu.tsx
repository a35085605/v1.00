// src/features/context-menu/ContextMenu.tsx
import React, { memo, useMemo } from 'react';
import { useStore } from '@/store';
import { useClipboard } from '@/hooks/useClipboard';
import { Copy, Trash2, Plus, Minus } from 'lucide-react';

export const ContextMenu = memo(() => {
  // ✅ 所有 Hooks 必須在條件返回之前調用
  const isVisible = useStore(state => state.contextMenu.isVisible);
  const x = useStore(state => state.contextMenu.x);
  const y = useStore(state => state.contextMenu.y);
  const targetCell = useStore(state => state.contextMenu.targetCell);
  
  const hideContextMenu = useStore(state => state.hideContextMenu);
  const { copy, cut, paste, deleteSelection } = useClipboard();
  
  const editingMode = useStore(state => state.editingState.mode);
  const selectionRange = useStore(state => state.selectionState.selection);
  const multiSelections = useStore(state => state.selectionState.multiSelection);
  const acPanel = useStore(state => state.acPanel);
  const dcInverterTables = useStore(state => state.dcInverterTables);
  const addRow = useStore(state => state.addRow);
  const removeRow = useStore(state => state.removeRow);

  const isEditing = editingMode !== 'none';
  
  // ✅ useMemo 也必須在條件返回之前
  const currentTable = useMemo(() => {
    if (!targetCell) return null;
    return targetCell.tableId === acPanel?.id 
      ? acPanel 
      : dcInverterTables.find(t => t.id === targetCell.tableId);
  }, [targetCell, acPanel, dcInverterTables]);

  const canAddRow = currentTable?.definition?.rowPolicy === 'repeatable';
  const canRemoveRow = canAddRow && currentTable.bodyData.length > 1;

  const selectionInfo = useMemo(() => {
    if (!selectionRange) return null;
    
    const minRow = Math.min(selectionRange.start.rowIndex, selectionRange.end.rowIndex);
    const maxRow = Math.max(selectionRange.start.rowIndex, selectionRange.end.rowIndex);
    const minCol = Math.min(selectionRange.start.colIndex, selectionRange.end.colIndex);
    const maxCol = Math.max(selectionRange.start.colIndex, selectionRange.end.colIndex);
    
    return {
      rows: maxRow - minRow + 1,
      cols: maxCol - minCol + 1
    };
  }, [selectionRange]);

  // ✅ 條件返回移到所有 Hooks 之後
  if (!isVisible) return null;

  const handleCopy = async () => {
    await copy();
    hideContextMenu();
  };

  const handleCut = async () => {
    await cut();
    hideContextMenu();
  };

  const handlePaste = async () => {
    await paste();
    hideContextMenu();
  };

  const handleDelete = () => {
    deleteSelection();
    hideContextMenu();
  };

  const handleInsertRow = () => {
    if (targetCell && canAddRow) {
      addRow(targetCell.tableId);
    }
    hideContextMenu();
  };

  const handleDeleteRow = () => {
    if (targetCell && canRemoveRow) {
      if (window.confirm('確定要刪除此列嗎？')) {
        removeRow(targetCell.tableId, targetCell.rowIndex);
      }
    }
    hideContextMenu();
  };

  return (
    <div
      className="context-menu"
      style={{
        left: `${x}px`,
        top: `${y}px`
      }}
      onClick={(e) => e.stopPropagation()}
      onContextMenu={(e) => e.preventDefault()}
    >
      {selectionInfo && (
        <div className="px-3.5 py-2 text-xs text-gray-500 border-b border-gray-200">
          已選取 {selectionInfo.rows} 列 × {selectionInfo.cols} 欄
          {multiSelections.length > 0 && ` (+${multiSelections.length} 個選區)`}
        </div>
      )}

      <button 
        className="context-menu-item" 
        onClick={handleCopy}
        disabled={isEditing}
      >
        <Copy className="w-4 h-4 mr-2" />
        複製
        <span className="ml-auto text-xs text-gray-400">Ctrl+C</span>
      </button>

      <button 
        className="context-menu-item" 
        onClick={handleCut}
        disabled={isEditing}
      >
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14.121 14.121L19 19m-7-7l7-7m-7 7l-2.879 2.879M12 12L9.121 9.121m0 5.758a3 3 0 10-4.243 4.243 3 3 0 004.243-4.243zm0-5.758a3 3 0 10-4.243-4.243 3 3 0 004.243 4.243z" />
        </svg>
        剪下
        <span className="ml-auto text-xs text-gray-400">Ctrl+X</span>
      </button>

      <button 
        className="context-menu-item" 
        onClick={handlePaste}
        disabled={isEditing}
      >
        <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
        </svg>
        貼上
        <span className="ml-auto text-xs text-gray-400">Ctrl+V</span>
      </button>

      <div className="context-menu-separator" />

      {canAddRow && (
        <>
          <button 
            className="context-menu-item" 
            onClick={handleInsertRow}
            disabled={isEditing}
          >
            <Plus className="w-4 h-4 mr-2" />
            在末端新增列
            <span className="ml-auto text-xs text-gray-400">Ctrl+Enter</span>
          </button>

          {canRemoveRow && (
            <button 
              className="context-menu-item text-red-600 hover:bg-red-50" 
              onClick={handleDeleteRow}
              disabled={isEditing}
            >
              <Minus className="w-4 h-4 mr-2" />
              刪除此列
            </button>
          )}

          <div className="context-menu-separator" />
        </>
      )}

      <button 
        className="context-menu-item" 
        onClick={handleDelete}
        disabled={isEditing}
      >
        <Trash2 className="w-4 h-4 mr-2" />
        刪除內容
        <span className="ml-auto text-xs text-gray-400">Delete</span>
      </button>
    </div>
  );
});

ContextMenu.displayName = 'ContextMenu';