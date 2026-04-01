// src/store/slices/gridEngineSlice.ts
import { StateCreator } from 'zustand';
import { SelectionState, EditingState, CellCoordinate, EditMode } from '@/types/grid';
import { SelectionEngine, EditingEngine, NavigationEngine } from '@/grid/engine';

export interface GridEngineState {
  selectionEngine: SelectionEngine;
  editingEngine: EditingEngine;
  navigationEngine: NavigationEngine;
  
  // 快照狀態（為了 React 重渲染）
  selectionState: SelectionState;
  editingState: EditingState;
}

export interface GridEngineActions {
  // 選取相關
  setFocus: (coordinate: CellCoordinate) => void;
  startSelection: (coordinate: CellCoordinate) => void;
  updateSelection: (coordinate: CellCoordinate) => void;
  endSelection: () => void;
  clearSelection: () => void;
  
  // 編輯相關
  startEditing: (cell: CellCoordinate, mode: EditMode, initialValue?: string, triggerKey?: string) => void;
  updateEditingValue: (value: string, cursorPosition?: number) => void;
  stopEditing: () => { cell: CellCoordinate | null; value: string };
  cancelEditing: () => void;
}

export type GridEngineSlice = GridEngineState & GridEngineActions;

export const createGridEngineSlice: StateCreator<GridEngineSlice> = (set, get) => {
  const selectionEngine = new SelectionEngine();
  const editingEngine = new EditingEngine();
  const navigationEngine = new NavigationEngine();

  return {
    // 引擎實例
    selectionEngine,
    editingEngine,
    navigationEngine,
    
    // 狀態快照
    selectionState: selectionEngine.getState(),
    editingState: editingEngine.getState(),

    // Actions
    setFocus: (coordinate) => {
      get().selectionEngine.setFocus(coordinate);
      set({ selectionState: get().selectionEngine.getState() });
    },

    startSelection: (coordinate) => {
      get().selectionEngine.startSelection(coordinate);
      set({ selectionState: get().selectionEngine.getState() });
    },

    updateSelection: (coordinate) => {
      get().selectionEngine.updateSelection(coordinate);
      set({ selectionState: get().selectionEngine.getState() });
    },

    endSelection: () => {
      get().selectionEngine.endSelection();
      set({ selectionState: get().selectionEngine.getState() });
    },

    clearSelection: () => {
      get().selectionEngine.clearSelection();
      set({ selectionState: get().selectionEngine.getState() });
    },

    startEditing: (cell, mode, initialValue, triggerKey) => {
      get().editingEngine.startEditing(cell, mode, initialValue, triggerKey);
      set({ editingState: get().editingEngine.getState() });
    },

    updateEditingValue: (value, cursorPosition) => {
      get().editingEngine.updateValue(value, cursorPosition);
      set({ editingState: get().editingEngine.getState() });
    },

    stopEditing: () => {
      const result = get().editingEngine.stopEditing();
      set({ editingState: get().editingEngine.getState() });
      return result;
    },

    cancelEditing: () => {
      get().editingEngine.cancelEditing();
      set({ editingState: get().editingEngine.getState() });
    },
  };
};