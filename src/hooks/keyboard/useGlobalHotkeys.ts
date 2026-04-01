// src/hooks/keyboard/useGlobalHotkeys.ts
import { useEffect } from 'react';
import { useStore } from '@/store';
import { useClipboard } from '@/hooks/useClipboard';

/**
 * ✅ 修復：只處理全局熱鍵（不與導航系統衝突的按鍵）
 * - Ctrl+C/X/V (剪貼簿)
 * - Ctrl+A (全選)
 * - Delete (刪除)
 * - Escape (取消選取)
 * 
 * 導航按鍵（Arrow、Enter、Tab 等）由 action system 處理
 */
export const useGlobalHotkeys = () => {
  const editingMode = useStore(state => state.editingState.mode);
  const selectionState = useStore(state => state.selectionState);
  const focusedCell = useStore(state => state.selectionState.focus.focused);
  const acPanel = useStore(state => state.acPanel);
  const dcInverterTables = useStore(state => state.dcInverterTables);
  
  const clearSelection = useStore(state => state.clearSelection);
  const startSelection = useStore(state => state.startSelection);
  const updateSelection = useStore(state => state.updateSelection);
  const endSelection = useStore(state => state.endSelection);
  
  const { copy, cut, paste, deleteSelection } = useClipboard();

  useEffect(() => {
    const handleKeyDown = async (event: KeyboardEvent) => {
      // ✨ Fix: 如果事件目標是輸入框，則忽略全局熱鍵 (例如 Delete 鍵不應刪除表格內容)
      const target = event.target as HTMLElement;
      if (target.matches('input, textarea, select, [contenteditable="true"]')) {
        return;
      }

      const { key, ctrlKey, shiftKey, metaKey } = event;
      const cmdOrCtrl = ctrlKey || metaKey;
      const isEditing = editingMode !== 'none';
      
      // ============================================
      // Ctrl+A: 全選（僅選取模式）
      // ============================================
      if (cmdOrCtrl && key === 'a' && !isEditing && focusedCell) {
        event.preventDefault();
        event.stopPropagation();
        
        const tables = [acPanel, ...dcInverterTables].filter(Boolean);
        const currentTable = tables.find(t => t?.id === focusedCell.tableId);
        
        if (currentTable && currentTable.definition) {
          const maxCol = currentTable.definition.bodyFields.length - 1;
          const maxRow = currentTable.bodyData.length - 1;
          
          const start = {
            tableId: focusedCell.tableId,
            tableType: focusedCell.tableType,
            section: 'body' as const,
            rowIndex: 0,
            colIndex: 0
          };
          
          const end = {
            tableId: focusedCell.tableId,
            tableType: focusedCell.tableType,
            section: 'body' as const,
            rowIndex: maxRow,
            colIndex: maxCol
          };
          
          startSelection(start);
          updateSelection(end);
          endSelection();
        }
        return;
      }
      
      // ============================================
      // Ctrl+C: 複製
      // ============================================
      if (cmdOrCtrl && key === 'c' && !isEditing) {
        event.preventDefault();
        event.stopPropagation();
        await copy();
        return;
      }
      
      // ============================================
      // Ctrl+X: 剪下
      // ============================================
      if (cmdOrCtrl && key === 'x' && !isEditing) {
        event.preventDefault();
        event.stopPropagation();
        await cut();
        return;
      }
      
      // ============================================
      // Ctrl+V: 貼上
      // ============================================
      if (cmdOrCtrl && key === 'v' && !isEditing) {
        event.preventDefault();
        event.stopPropagation();
        await paste();
        return;
      }
      
      // ============================================
      // Delete: 刪除選取內容
      // ============================================
      if (key === 'Delete' && !isEditing) {
        event.preventDefault();
        event.stopPropagation();
        deleteSelection();
        return;
      }
      
      // ============================================
      // Escape: 取消選取
      // ============================================
      if (key === 'Escape' && !isEditing) {
        event.preventDefault();
        event.stopPropagation();
        clearSelection();
        return;
      }
    };

    // ✅ 修復：使用較低的優先級（capture: false）
    document.addEventListener('keydown', handleKeyDown, false);
    return () => document.removeEventListener('keydown', handleKeyDown, false);
  }, [
    editingMode, 
    selectionState,
    focusedCell,
    acPanel,
    dcInverterTables,
    copy, 
    cut, 
    paste, 
    deleteSelection, 
    clearSelection,
    startSelection,
    updateSelection,
    endSelection
  ]);
};