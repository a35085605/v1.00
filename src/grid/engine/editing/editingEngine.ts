// src/grid/engine/editing/editingEngine.ts
import { EditingState, EditMode, CellCoordinate } from '@/types/grid';

export class EditingEngine {
  private state: EditingState = {
    mode: 'none',
    cell: null,
    value: '',
    cursorPosition: 0,
    isComposing: false
  };

  getState(): EditingState {
    return { ...this.state };
  }

  startEditing(
    cell: CellCoordinate, 
    mode: EditMode, 
    initialValue: string = '',
    triggerKey?: string
  ): void {
    this.state.mode = mode;
    this.state.cell = cell;
    
    if (mode === 'quick' && triggerKey) {
      // 快速編輯模式：清空後輸入觸發字元
      if (triggerKey === 'Backspace' || triggerKey === 'Delete') {
        this.state.value = '';
      } else if (this.isPrintableCharacter(triggerKey)) {
        this.state.value = triggerKey;
      } else {
        this.state.value = initialValue;
      }
      this.state.cursorPosition = this.state.value.length;
    } else {
      // 完整編輯模式：保留原始值
      this.state.value = initialValue;
      this.state.cursorPosition = initialValue.length;
    }
  }

  updateValue(value: string, cursorPosition?: number): void {
    this.state.value = value;
    if (cursorPosition !== undefined) {
      this.state.cursorPosition = cursorPosition;
    }
  }

  stopEditing(): { cell: CellCoordinate | null; value: string } {
    const result = {
      cell: this.state.cell,
      value: this.state.value
    };
    
    this.state.mode = 'none';
    this.state.cell = null;
    this.state.value = '';
    this.state.cursorPosition = 0;
    this.state.isComposing = false;
    
    return result;
  }

  cancelEditing(): void {
    this.state.mode = 'none';
    this.state.cell = null;
    this.state.value = '';
    this.state.cursorPosition = 0;
    this.state.isComposing = false;
  }

  isEditing(): boolean {
    return this.state.mode !== 'none';
  }

  isEditingCell(coordinate: CellCoordinate): boolean {
    return this.state.cell !== null && 
           this.coordinatesEqual(this.state.cell, coordinate);
  }

  setComposing(isComposing: boolean): void {
    this.state.isComposing = isComposing;
  }

  private isPrintableCharacter(key: string): boolean {
    return key.length === 1 && !key.match(/[\x00-\x1F\x7F]/);
  }

  private coordinatesEqual(a: CellCoordinate, b: CellCoordinate): boolean {
    return a.tableId === b.tableId &&
           a.section === b.section &&
           a.rowIndex === b.rowIndex &&
           a.colIndex === b.colIndex;
  }
}