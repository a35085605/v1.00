// src/hooks/keyboard/useActionSystem.ts

import { useEffect, useRef, useCallback } from 'react';
import { useStore } from '@/store';
import { useClipboard } from '@/hooks/useClipboard';
import { ActionDispatcher, KeyEventHandler } from '@/grid/actions/ActionDispatcher';
import { defaultKeyBindings, getAllKeyBindings } from '@/grid/actions/keyBindings';
import { ActionContext, ActionResult } from '@/types/actions';

/**
 * Action System Hook
 * 整合 Action Dispatcher 和 Key Event Handler
 */
export const useActionSystem = () => {
  const dispatcherRef = useRef<ActionDispatcher | null>(null);
  const keyHandlerRef = useRef<KeyEventHandler | null>(null);
  
  // 從 store 取得狀態
  const navigationEngine = useStore(state => state.navigationEngine);
  const focusedCell = useStore(state => state.selectionState.focus.focused);
  const isEditing = useStore(state => state.editingState.mode !== 'none');
  const hasSelection = useStore(state => state.selectionState.selection !== null);
  const rPairMode = useStore(state => state.rPairMode.enabled);
  const smartDecimalMode = useStore(state => state.smartDecimalMode.enabled);
  const enterMovesDownMode = useStore(state => state.enterMovesDownMode);
  const acPanel = useStore(state => state.acPanel);
  const dcInverterTables = useStore(state => state.dcInverterTables);
  
  // ✅ 修復：使用 ref 穩定函數引用
  const storeActionsRef = useRef({
    setFocus: useStore.getState().setFocus,
    startSelection: useStore.getState().startSelection,
    updateSelection: useStore.getState().updateSelection,
    endSelection: useStore.getState().endSelection,
    clearSelection: useStore.getState().clearSelection,
    startEditing: useStore.getState().startEditing,
    stopEditing: useStore.getState().stopEditing,
    cancelEditing: useStore.getState().cancelEditing,
    addRow: useStore.getState().addRow,
    addDcInverterTable: useStore.getState().addDcInverterTable,
    nextImage: useStore.getState().nextImage,
    prevImage: useStore.getState().prevImage,
    rotateClockwise: useStore.getState().rotateClockwise,
    rotateCounterClockwise: useStore.getState().rotateCounterClockwise
  });

  // ✅ 修復：同步更新 ref
  useEffect(() => {
    const state = useStore.getState();
    storeActionsRef.current = {
      setFocus: state.setFocus,
      startSelection: state.startSelection,
      updateSelection: state.updateSelection,
      endSelection: state.endSelection,
      clearSelection: state.clearSelection,
      startEditing: state.startEditing,
      stopEditing: state.stopEditing,
      cancelEditing: state.cancelEditing,
      addRow: state.addRow,
      addDcInverterTable: state.addDcInverterTable,
      nextImage: state.nextImage,
      prevImage: state.prevImage,
      rotateClockwise: state.rotateClockwise,
      rotateCounterClockwise: state.rotateCounterClockwise
    };
  });

  const { copy, cut, paste, deleteSelection } = useClipboard();
  
  // 初始化 Dispatcher
  useEffect(() => {
    if (!dispatcherRef.current) {
      dispatcherRef.current = new ActionDispatcher(navigationEngine);
      keyHandlerRef.current = new KeyEventHandler(
        dispatcherRef.current,
        defaultKeyBindings
      );
      
      // ✅ 修復：訂閱只設置一次
      setupActionSubscriptions(dispatcherRef.current);
    }
  }, [navigationEngine]);
  
  // 動態更新快捷鍵配置（根據模式變化）
  useEffect(() => {
    if (!keyHandlerRef.current) return;
    
    const context: ActionContext = {
      focusedCell,
      isEditing,
      hasSelection,
      rPairMode,
      smartDecimalMode,
      enterMovesDownMode,
      tables: [acPanel, ...dcInverterTables].filter(Boolean),
      currentTable: null
    };
    
    const bindings = getAllKeyBindings(context);
    keyHandlerRef.current.updateBindings(bindings);
  }, [rPairMode, smartDecimalMode, focusedCell, isEditing, hasSelection, acPanel, dcInverterTables]);
  
  // ✅ 修復：移除 useCallback，直接定義函數
  const setupActionSubscriptions = (dispatcher: ActionDispatcher) => {
    // 導航結果 → 更新焦點
    const navigationTypes = [
      'navigate.up', 'navigate.down', 'navigate.left', 'navigate.right',
      'navigate.home', 'navigate.end', 'navigate.gridStart', 'navigate.gridEnd',
      'navigate.pageUp', 'navigate.pageDown', 'navigate.columnStart', 'navigate.columnEnd', 'navigate.headerCell','navigate.enter'
    ] as const;
    
    navigationTypes.forEach(type => {
      dispatcher.subscribe(type, (result: ActionResult) => {
        if (result.success && result.data?.newPosition) {
          storeActionsRef.current.setFocus(result.data.newPosition);
        }
      });
    });
    
    // 選取結果 → 更新選區
    dispatcher.subscribe('selection.selectAll', (result: ActionResult) => {
      if (result.success && result.data?.selectionRange) {
        const range = result.data.selectionRange;
        storeActionsRef.current.startSelection(range.start);
        storeActionsRef.current.updateSelection(range.end);
        storeActionsRef.current.endSelection();
      }
    });
    
    dispatcher.subscribe('selection.clear', () => {
      storeActionsRef.current.clearSelection();
    });
    
    // 編輯結果 → 觸發編輯模式
    dispatcher.subscribe('editing.start.full', (result) => {
      const currentFocusedCell = useStore.getState().selectionState.focus.focused;
      if (result.success && currentFocusedCell) {
        storeActionsRef.current.startEditing(currentFocusedCell, 'full');
      }
    });
    
    dispatcher.subscribe('editing.start.clear', (result) => {
      const currentFocusedCell = useStore.getState().selectionState.focus.focused;
      if (result.success && currentFocusedCell) {
        storeActionsRef.current.startEditing(currentFocusedCell, 'quick', '', 'Backspace');
      }
    });
    
    dispatcher.subscribe('editing.cancel', () => {
      storeActionsRef.current.cancelEditing();
    });
    
    // 剪貼簿結果 → 執行剪貼簿操作
    dispatcher.subscribe('clipboard.copy', () => copy());
    dispatcher.subscribe('clipboard.cut', () => cut());
    dispatcher.subscribe('clipboard.paste', () => paste());
    dispatcher.subscribe('clipboard.delete', () => deleteSelection());
    
    // 表格操作結果 → 執行表格操作
    dispatcher.subscribe('table.addRow', (result) => {
      if (result.success && result.data?.tableId) {
        storeActionsRef.current.addRow(result.data.tableId);
      }
    });
    
    dispatcher.subscribe('table.addTable', () => {
      const newTableId = storeActionsRef.current.addDcInverterTable();
      setTimeout(() => {
        storeActionsRef.current.setFocus({
          tableId: newTableId,
          tableType: 'dcInverter',
          section: 'body',
          rowIndex: 0,
          colIndex: 0
        });
      }, 50);
    });
    
    // 圖片查看器操作
    dispatcher.subscribe('imageViewer.next', () => storeActionsRef.current.nextImage());
    dispatcher.subscribe('imageViewer.prev', () => storeActionsRef.current.prevImage());
    dispatcher.subscribe('imageViewer.rotateClockwise', () => storeActionsRef.current.rotateClockwise());
    dispatcher.subscribe('imageViewer.rotateCounterClockwise', () => storeActionsRef.current.rotateCounterClockwise());
  };
  
  // 處理鍵盤事件
  const handleKeyEvent = useCallback((event: KeyboardEvent) => {
    if (!keyHandlerRef.current) return;
    
    // 構建 context
    const tables = [acPanel, ...dcInverterTables].filter(Boolean);
    const currentTable = tables.find(t => t?.id === focusedCell?.tableId) || null;
    
    const context: ActionContext = {
      focusedCell,
      isEditing,
      hasSelection,
      rPairMode,
      smartDecimalMode,
      enterMovesDownMode,
      tables,
      currentTable
    };
    
    // 處理事件
    keyHandlerRef.current.handleKeyEvent(event, context);
  }, [
    focusedCell,
    isEditing,
    hasSelection,
    rPairMode,
    smartDecimalMode,
    enterMovesDownMode,
    acPanel,
    dcInverterTables
  ]);
  
  return { handleKeyEvent };
};