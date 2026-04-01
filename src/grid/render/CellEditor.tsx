// src/grid/render/CellEditor.tsx
import React, { useRef, useEffect, useState } from 'react';
import { ColumnDefinition } from '@/types/tables';
import { CellCoordinate } from '@/types/grid';
import { useStore } from '@/store';
import { NumberParser, TimeParser } from '@/domain/parsing';
import { NumberFormatter } from '@/domain/formatting';
import { TableInstance } from '@/types/tables';

interface CellEditorProps {
  coordinate: CellCoordinate;
  field: ColumnDefinition
}

export const CellEditor: React.FC<CellEditorProps> = ({
  coordinate,
  field
}) => {
  const inputRef = useRef<HTMLInputElement>(null);
  
  const editingState = useStore(state => state.editingState);
  const { mode: editingMode, value: editingValue } = editingState;
  const smartDecimalEnabled = useStore(state => state.smartDecimalMode.enabled);
  const smartDecimalPreviewMode = useStore(state => state.smartDecimalMode.previewMode);
  
  const updateEditingValue = useStore(state => state.updateEditingValue);
  const stopEditing = useStore(state => state.stopEditing);
  const cancelEditing = useStore(state => state.cancelEditing);
  const updateCellValue = useStore(state => state.updateCellValue);
  const setFocus = useStore(state => state.setFocus);
  const [previewValue, setPreviewValue] = useState<string>('');
  const [previewPosition, setPreviewPosition] = useState<{ x: number; y: number } | null>(null);
  const isInitialRenderRef = useRef(true);
  const [isComposing, setIsComposing] = useState(false);

  // 初始化焦點與選取
  useEffect(() => {
    if (!inputRef.current) return;
    
    inputRef.current.focus();
    
    if (editingMode === 'full' && isInitialRenderRef.current) {
      // 完整編輯模式：僅在首次渲染時全選文字，避免干擾後續游標移動。
      inputRef.current.select();
      isInitialRenderRef.current = false;
    } else if (editingMode === 'quick') {
      // 快速編輯模式：保持游標在輸入內容的末端。
      const length = inputRef.current.value.length;
      inputRef.current.setSelectionRange(length, length);
    }
  }, [editingMode, editingValue]);

  // Smart Decimal 預覽
  useEffect(() => {
    if (!smartDecimalEnabled || 
        smartDecimalPreviewMode === 'off' ||
        field.dataType !== 'number' || 
        field.precision === undefined) {
      setPreviewValue('');
      setPreviewPosition(null);
      return;
    }

    const integerSequence = editingValue.replace(/[^\d]/g, '');
    
    if (integerSequence.length === 0) {
      setPreviewValue('');
      setPreviewPosition(null);
      return;
    }

    const preview = NumberFormatter.formatSmartDecimalPreview(integerSequence, field.precision);
    setPreviewValue(preview);

    if (smartDecimalPreviewMode === 'hud' && inputRef.current) {
      const rect = inputRef.current.getBoundingClientRect();
      setPreviewPosition({
        x: rect.left,
        y: rect.top - 30
      });
    }
  }, [editingValue, smartDecimalEnabled, smartDecimalPreviewMode, field]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = e.target.value;
    updateEditingValue(newValue, e.target.selectionStart || 0);
  };

  const handleCompositionStart = () => {
    setIsComposing(true);
  };

  const handleCompositionEnd = (e: React.CompositionEvent<HTMLInputElement>) => {
    setIsComposing(false);
    // compositionend 時確保值已更新
    const newValue = (e.target as HTMLInputElement).value;
    updateEditingValue(newValue, (e.target as HTMLInputElement).selectionStart || 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (isComposing) return; // IME 輸入中不處理快捷鍵

    const { key, ctrlKey, metaKey, shiftKey } = e;
    const cmdOrCtrl = ctrlKey || metaKey;

    // Enter: 提交並導航
    if (key === 'Enter' && !cmdOrCtrl) {
      e.preventDefault();
      handleSubmit(shiftKey, 'Enter');
      return;
    }

    // Tab: 提交並導航
    if (key === 'Tab') {
      e.preventDefault();
      handleSubmit(shiftKey, 'Tab');
      return;
    }

    // Escape: 取消編輯
    if (key === 'Escape') {
      e.preventDefault();
      cancelEditing();
      // 確保焦點回到儲存格
      setFocus(coordinate);
      return;
    }

    // 完整編輯模式下，方向鍵用於移動游標
    if (editingMode === 'full') {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Home', 'End'].includes(key)) {
        // 允許預設行為（游標移動）
        return;
      }
    }

    // 快速編輯模式下，方向鍵結束編輯並導航
    if (editingMode === 'quick') {
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(key)) {
        e.preventDefault();
        handleSubmit(false, key);
        return;
      }
    }
  };

  const handleBlur = () => {
    // 延遲處理，避免與 click 事件衝突
    setTimeout(() => {
      // 檢查是否仍在編輯模式 (可能已被 Enter 等按鍵結束)
      if (useStore.getState().editingState.mode !== 'none') {
        handleSubmit(false);
      }
    }, 100);
  };

  const handleSubmit = (shiftKey: boolean = false, navigationKey?: string) => {
    // 1. 停止編輯並獲取值
    const result = stopEditing();
    if (!result || !result.cell) return;

    const valueToSubmit = result.value;
    let parsedValue: any = null;

    // 2. 解析輸入值
    if (field.dataType === 'number') {
      const parseResult = NumberParser.parse(valueToSubmit, {
        precision: field.precision,
        smartDecimalMode: smartDecimalEnabled
      });
      if (parseResult.isValid) {
        parsedValue = parseResult.rawValue;
      }
    } else if (field.dataType === 'time') {
      const parseResult = TimeParser.parse(valueToSubmit);
      if (parseResult.isValid) {
        parsedValue = parseResult.rawValue;
      }
    } else {
      parsedValue = valueToSubmit.trim() || null;
    }

    // 3. 更新儲存格值
    updateCellValue(
      coordinate.tableId,
      coordinate.section,
      coordinate.rowIndex,
      field.key,
      parsedValue
    );

    // 4. 執行導航 (如果有的話)
    // ✅ 修復：直接使用 Store 中的 NavigationEngine 進行導航，而不是派發 DOM 事件
    if (navigationKey) {
      const state = useStore.getState();
      const { navigationEngine, acPanel, dcInverterTables, rPairMode, enterMovesDownMode, selectionState } = state;

      // 準備導航上下文
      const tables = [acPanel, ...dcInverterTables].filter((t): t is TableInstance => !!t);
      const currentTable = tables.find(t => t.id === coordinate.tableId);

      if (currentTable) {
        // 決定有效的按鍵 (模擬 keyBindings.ts 的邏輯)
        let effectiveKey = navigationKey;

        // 優先權 1: R-Pair 模式 (維持 Enter/Tab 原樣，由 Engine 內部處理跳轉)
        if (rPairMode.enabled) {
           // no change
        }
        // 優先權 2: Enter Moves Down 模式 (將 Enter 轉換為 ArrowUp/Down)
        else if (enterMovesDownMode && navigationKey === 'Enter') {
           effectiveKey = shiftKey ? 'ArrowUp' : 'ArrowDown';
        }

        // 執行導航計算
        const newPos = navigationEngine.navigate(
          { 
            key: effectiveKey, 
            shiftKey, 
            ctrlKey: false, 
            altKey: false 
          },
          coordinate,
          {
            tables,
            currentTable,
            focusState: selectionState.focus,
            rPairMode: rPairMode.enabled
          }
        );

        // 應用導航結果
        if (newPos) {
          // 檢查是否有特殊標記需要新增行 (NavigationHandler logic)
          if ((newPos as any)._needsNewRow) {
            const { _needsNewRow, ...cleanPos } = newPos as any;
            state.addRow(cleanPos.tableId);
            state.setFocus(cleanPos);
          } else {
            state.setFocus(newPos);
          }
        }
      }
    }
  };

  return (
    <>
      <input
        ref={inputRef}
        type="text"
        value={editingValue}
        onChange={handleChange}
        onCompositionStart={handleCompositionStart}
        onCompositionEnd={handleCompositionEnd}
        onKeyDown={handleKeyDown}
        onBlur={handleBlur}
        className="w-full h-full px-2 py-1 border-0 focus:ring-0 focus:outline-none bg-white"
        style={{ 
          fontSize: 'inherit',
          fontFamily: 'inherit',
          boxSizing: 'border-box'
        }}
      />

      {/* Smart Decimal HUD 預覽 */}
      {previewValue && previewPosition && smartDecimalPreviewMode === 'hud' && (
        <div
          className="fixed z-50 px-2 py-1 text-xs font-mono bg-white border border-gray-300 rounded shadow-lg"
          style={{
            left: `${previewPosition.x}px`,
            top: `${previewPosition.y}px`,
            pointerEvents: 'none'
          }}
        >
          {previewValue}
        </div>
      )}

      {/* Smart Decimal Enhanced 預覽 */}
      {previewValue && smartDecimalPreviewMode === 'enhanced' && (
        <div 
          className="absolute right-2 top-1/2 transform -translate-y-1/2 text-xs text-blue-600 font-mono pointer-events-none"
        >
          → {previewValue}
        </div>
      )}
    </>
  );
};