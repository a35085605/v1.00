// src/hooks/keyboard/useNavigationKeys.ts
import { useCallback } from 'react';
import { useGridEngine } from '@/store';
import { NavigationCommand, CellCoordinate } from '@/types/grid';

export const useNavigationKeys = () => {
  const { selectionState, editingState, setFocus } = useGridEngine();

  const handleNavigationKey = useCallback((event: KeyboardEvent): boolean => {
    const { key, shiftKey, ctrlKey, altKey } = event;
    
    // 如果正在編輯且是完整編輯模式，方向鍵用於移動游標
    if (editingState.mode === 'full' && isArrowKey(key)) {
      return false; // 讓瀏覽器處理游標移動
    }

    // 構建導航命令
    const command: NavigationCommand = {
      key,
      shiftKey,
      ctrlKey,
      altKey
    };

    // 檢查是否為導航鍵
    if (!isNavigationKey(key)) {
      return false;
    }

    // 獲取當前位置
    const currentPosition = selectionState.focus.focused;
    if (!currentPosition) {
      return false;
    }

    // TODO: 使用 NavigationEngine 處理導航
    // const result = navigationEngine.processNavigationCommand(command, currentPosition, boundary);
    // executeNavigationResult(result);

    event.preventDefault();
    return true;
  }, [editingState.mode, selectionState.focus.focused]);

  const isNavigationKey = (key: string): boolean => {
    return [
      'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
      'Enter', 'Tab',
      'PageUp', 'PageDown', 
      'Home', 'End'
    ].includes(key);
  };

  const isArrowKey = (key: string): boolean => {
    return ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(key);
  };

  return { handleNavigationKey };
};