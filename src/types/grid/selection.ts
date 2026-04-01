// src/types/grid/selection.ts
export interface CellCoordinate {
  tableId: string;
  tableType: string;
  section: 'header' | 'body';
  rowIndex: number;
  colIndex: number;
}

export interface SelectionRange {
  start: CellCoordinate;
  end: CellCoordinate;
}

export interface FocusState {
  focused: CellCoordinate | null;
  lastFocusedByTable: Record<string, CellCoordinate>; // 每個表格的最後焦點
}

export interface SelectionState {
  focus: FocusState;
  selection: SelectionRange | null;
  multiSelection: SelectionRange[];
  isSelecting: boolean;
}

export interface SelectionRangeV2 {
  tableId: string;
  section: SectionType;  // 選取範圍限制在同一 Section
  start: { rowIndex: number; colIndex: number };
  end: { rowIndex: number; colIndex: number };
}