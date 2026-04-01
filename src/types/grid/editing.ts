// src/types/grid/editing.ts
export type EditMode = 'none' | 'quick' | 'full';

export interface EditingState {
  mode: EditMode;
  cell: CellCoordinate | null;
  value: string;
  cursorPosition: number;
  isComposing: boolean; // IME 輸入法狀態
}