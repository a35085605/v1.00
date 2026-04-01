// src/grid/engine/selection/selectionEngine.ts
import { 
  SelectionState, 
  SelectionRange, 
  CellCoordinate, 
  FocusState 
} from '@/types/grid';

export class SelectionEngine {
  private state: SelectionState = {
    focus: {
      focused: null,
      lastFocusedByTable: {}
    },
    selection: null,
    multiSelection: [],
    isSelecting: false
  };

  getState(): SelectionState {
    return {
      focus: {
        focused: this.state.focus.focused ? { ...this.state.focus.focused } : null,
        lastFocusedByTable: { ...this.state.focus.lastFocusedByTable }
      },
      selection: this.state.selection ? {
        start: { ...this.state.selection.start },
        end: { ...this.state.selection.end }
      } : null,
      multiSelection: this.state.multiSelection.map(range => ({
        start: { ...range.start },
        end: { ...range.end }
      })),
      isSelecting: this.state.isSelecting
    };
  }

  setFocus(coordinate: CellCoordinate): void {
    this.state.focus.focused = coordinate;
    this.state.focus.lastFocusedByTable[coordinate.tableId] = coordinate;
    
    // 清除選取範圍，除非正在多選
    if (!this.state.isSelecting) {
      this.state.selection = null;
      this.state.multiSelection = [];
    }
  }

  getFocus(): CellCoordinate | null {
    return this.state.focus.focused;
  }

  getLastFocusedCell(tableId: string): CellCoordinate | null {
    return this.state.focus.lastFocusedByTable[tableId] || null;
  }

  startSelection(startCoordinate: CellCoordinate): void {
    this.state.isSelecting = true;
    this.state.selection = {
      start: startCoordinate,
      end: startCoordinate
    };
  }

  updateSelection(endCoordinate: CellCoordinate): void {
    if (this.state.selection) {
      this.state.selection = {
        start: this.state.selection.start,
        end: endCoordinate
      };
    }
  }

  endSelection(): void {
    this.state.isSelecting = false;
    if (this.state.selection) {
      this.state.multiSelection.push(this.state.selection);
    }
  }

  clearSelection(): void {
    this.state.selection = null;
    this.state.multiSelection = [];
    this.state.isSelecting = false;
  }

  getSelectedCells(): CellCoordinate[] {
    const cells: CellCoordinate[] = [];
    
    if (this.state.selection) {
      cells.push(...this.getRangeCoordinates(this.state.selection));
    }
    
    for (const range of this.state.multiSelection) {
      cells.push(...this.getRangeCoordinates(range));
    }
    
    return cells;
  }

  private getRangeCoordinates(range: SelectionRange): CellCoordinate[] {
    const coordinates: CellCoordinate[] = [];
    
    const startRow = Math.min(range.start.rowIndex, range.end.rowIndex);
    const endRow = Math.max(range.start.rowIndex, range.end.rowIndex);
    const startCol = Math.min(range.start.colIndex, range.end.colIndex);
    const endCol = Math.max(range.start.colIndex, range.end.colIndex);
    
    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol; col <= endCol; col++) {
        coordinates.push({
          tableId: range.start.tableId,
          tableType: range.start.tableType,
          section: range.start.section,
          rowIndex: row,
          colIndex: col
        });
      }
    }
    
    return coordinates;
  }

  selectAll(tableId: string, tableType: string): void {
    // 實作全選邏輯 - 需要表格數據來決定範圍
    // 這裡簡化處理
    this.clearSelection();
  }

  isInSelection(coordinate: CellCoordinate): boolean {
    return this.getSelectedCells().some(cell => 
      this.coordinatesEqual(cell, coordinate)
    );
  }

  private coordinatesEqual(a: CellCoordinate, b: CellCoordinate): boolean {
    return a.tableId === b.tableId &&
           a.section === b.section &&
           a.rowIndex === b.rowIndex &&
           a.colIndex === b.colIndex;
  }
}