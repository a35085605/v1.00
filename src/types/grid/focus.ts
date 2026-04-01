// src/types/grid/focus.ts  
export interface TableFocusState {
  tableId: string;
  isActive: boolean;
  lastFocusedCell: CellCoordinate | null;
}