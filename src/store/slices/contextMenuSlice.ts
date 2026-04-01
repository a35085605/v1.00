// src/store/slices/contextMenuSlice.ts
import { StateCreator } from 'zustand';

interface ContextMenuState {
  isVisible: boolean;
  x: number;
  y: number;
  targetCell?: {
    tableId: string;
    rowIndex: number;
    colIndex: number;
  };
}

export interface ContextMenuSlice {
  contextMenu: ContextMenuState;
  showContextMenu: (x: number, y: number, targetCell?: any) => void;
  hideContextMenu: () => void;
}

export const createContextMenuSlice: StateCreator<ContextMenuSlice> = (set, get) => ({
  contextMenu: {
    isVisible: false,
    x: 0,
    y: 0,
    targetCell: undefined
  },

  showContextMenu: (x, y, targetCell) => {
    console.log('showContextMenu called', { x, y, targetCell });
    set({
      contextMenu: {
        isVisible: true,
        x,
        y,
        targetCell
      }
    });
  },

  hideContextMenu: () => {
    // ✨ 優化：只在實際顯示時才更新狀態
    const currentState = get();
    if (!currentState.contextMenu.isVisible) {
      return; // 已經隱藏，不需要更新
    }
    
    console.log('hideContextMenu called');
    set({
      contextMenu: {
        isVisible: false,
        x: 0,
        y: 0,
        targetCell: undefined
      }
    });
  }
});