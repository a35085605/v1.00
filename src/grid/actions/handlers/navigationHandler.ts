// src/grid/actions/handlers/navigationHandler.ts

import { NavigationEngine } from '@/grid/engine/navigation';
import { ActionContext, NavigationPayload, ActionResult } from '@/types/actions';
import { CellCoordinate } from '@/types/grid';

export class NavigationHandler {
  private navigationEngine: NavigationEngine;
  
  constructor(navigationEngine: NavigationEngine) {
    this.navigationEngine = navigationEngine;
  }
  
  private navigate(
    direction: 'up' | 'down' | 'left' | 'right',
    context: ActionContext,
    payload: NavigationPayload = {}
  ): ActionResult {
    if (!context.focusedCell) {
      return { success: false, error: 'No focused cell' };
    }
    
    const key = `Arrow${direction.charAt(0).toUpperCase() + direction.slice(1)}`;
    
    const newPosition = this.navigationEngine.navigate(
      { key, shiftKey: false, ctrlKey: false, altKey: false },
      context.focusedCell,
      {
        tables: context.tables,
        currentTable: context.currentTable,
        focusState: { 
          focused: context.focusedCell,
          lastFocusedByTable: {}
        },
        rPairMode: context.rPairMode
      }
    );
    
    if (newPosition && (newPosition as any)._needsNewRow) {
      const { _needsNewRow, ...cleanPosition } = newPosition as any;
      
      return {
        success: true,
        data: {
          newPosition: cleanPosition,
          needsAddRow: true,
          tableId: cleanPosition.tableId
        }
      };
    }
    
    return { success: true, data: { newPosition } };
  }
  
  up(context: ActionContext, payload: NavigationPayload = {}): ActionResult {
    return this.navigate('up', context, payload);
  }
  
  down(context: ActionContext, payload: NavigationPayload = {}): ActionResult {
    return this.navigate('down', context, payload);
  }
  
  left(context: ActionContext, payload: NavigationPayload = {}): ActionResult {
    return this.navigate('left', context, payload);
  }
  
  right(context: ActionContext, payload: NavigationPayload = {}): ActionResult {
    return this.navigate('right', context, payload);
  }
  
  enter(context: ActionContext, payload: NavigationPayload = {}): ActionResult {
    if (!context.focusedCell) {
      return { success: false, error: 'No focused cell' };
    }

    const shiftKey = payload.shift === true;

    const newPosition = this.navigationEngine.navigate(
      { 
        key: 'Enter', 
        shiftKey: shiftKey, 
        ctrlKey: false, 
        altKey: false 
      },
      context.focusedCell,
      {
        tables: context.tables,
        currentTable: context.currentTable,
        focusState: { 
          focused: context.focusedCell,
          lastFocusedByTable: {}
        },
        rPairMode: context.rPairMode
      }
    );

    // 處理自動新增行 (如果引擎回傳了特殊標記)
    if (newPosition && (newPosition as any)._needsNewRow) {
      const { _needsNewRow, ...cleanPosition } = newPosition as any;
      return {
        success: true,
        data: {
          newPosition: cleanPosition,
          needsAddRow: true,
          tableId: cleanPosition.tableId
        }
      };
    }

    return { success: true, data: { newPosition } };
  }


  home(context: ActionContext): ActionResult {
    if (!context.focusedCell) {
      return { success: false, error: 'No focused cell' };
    }
    
    const newPosition: CellCoordinate = {
      ...context.focusedCell,
      colIndex: 0
    };
    
    return { success: true, data: { newPosition } };
  }
  
  end(context: ActionContext): ActionResult {
    if (!context.focusedCell || !context.currentTable) {
      return { success: false, error: 'No focused cell or table' };
    }
    
    const fields = context.focusedCell.section === 'header'
      ? context.currentTable.definition.headerFields
      : context.currentTable.definition.bodyFields;
    
    const maxCol = (fields?.length || 1) - 1;
    
    const newPosition: CellCoordinate = {
      ...context.focusedCell,
      colIndex: maxCol
    };
    
    return { success: true, data: { newPosition } };
  }
  
  // ✅ 新增：Ctrl+ArrowUp - 跳至欄首
  columnStart(context: ActionContext): ActionResult {
    if (!context.focusedCell) {
      return { success: false, error: 'No focused cell' };
    }
    
    const newPosition: CellCoordinate = {
      ...context.focusedCell,
      section: 'body',
      rowIndex: 0
    };
    
    return { success: true, data: { newPosition } };
  }
  
  // ✅ 新增：Ctrl+ArrowDown - 跳至欄尾
  columnEnd(context: ActionContext): ActionResult {
    if (!context.focusedCell || !context.currentTable) {
      return { success: false, error: 'No focused cell or table' };
    }
    
    const maxRow = context.currentTable.bodyData.length - 1;
    
    const newPosition: CellCoordinate = {
      ...context.focusedCell,
      section: 'body',
      rowIndex: maxRow
    };
    
    return { success: true, data: { newPosition } };
  }
  
  gridStart(context: ActionContext): ActionResult {
    if (!context.focusedCell) {
      return { success: false, error: 'No focused cell' };
    }
    
    const newPosition: CellCoordinate = {
      ...context.focusedCell,
      section: 'body',
      rowIndex: 0,
      colIndex: 0
    };
    
    return { success: true, data: { newPosition } };
  }
  
  gridEnd(context: ActionContext): ActionResult {
    if (!context.focusedCell || !context.currentTable) {
      return { success: false, error: 'No focused cell or table' };
    }
    
    const maxRow = context.currentTable.bodyData.length - 1;
    const maxCol = context.currentTable.definition.bodyFields.length - 1;
    
    const newPosition: CellCoordinate = {
      ...context.focusedCell,
      section: 'body',
      rowIndex: maxRow,
      colIndex: maxCol
    };
    
    return { success: true, data: { newPosition } };
  }
  
  pageUp(context: ActionContext): ActionResult {
    const currentIndex = context.tables.findIndex(
      t => t.id === context.focusedCell?.tableId
    );
    
    if (currentIndex <= 0) {
      return { success: false, error: 'Already at first table' };
    }
    
    const prevTable = context.tables[currentIndex - 1];
    const prevMaxRow = prevTable.bodyData.length - 1;
    const currentCol = context.focusedCell?.colIndex || 0;
    const prevMaxCol = prevTable.definition.bodyFields.length - 1;
    
    const newPosition: CellCoordinate = {
      tableId: prevTable.id,
      tableType: prevTable.tableType,
      section: 'body',
      rowIndex: prevMaxRow,
      colIndex: Math.min(currentCol, prevMaxCol)
    };
    
    return { success: true, data: { newPosition } };
  }
  
  pageDown(context: ActionContext): ActionResult {
    const currentIndex = context.tables.findIndex(
      t => t.id === context.focusedCell?.tableId
    );
    
    if (currentIndex >= context.tables.length - 1) {
      return { success: false, error: 'Already at last table' };
    }
    
    const nextTable = context.tables[currentIndex + 1];
    const currentCol = context.focusedCell?.colIndex || 0;
    const nextMaxCol = nextTable.definition.bodyFields.length - 1;
    
    const newPosition: CellCoordinate = {
      tableId: nextTable.id,
      tableType: nextTable.tableType,
      section: 'body',
      rowIndex: 0,
      colIndex: Math.min(currentCol, nextMaxCol)
    };
    
    return { success: true, data: { newPosition } };
  }

  // ✅ 新增：跳至第 N 個 Header Cell (Ctrl+Number)
  headerCell(context: ActionContext, payload: NavigationPayload = {}): ActionResult {
    if (!context.focusedCell || !context.currentTable) {
      return { success: false, error: 'No focused cell or table' };
    }

    const headerCellIndex = payload.headerCellIndex;
    if (headerCellIndex === undefined) {
      return { success: false, error: 'Header cell index not specified' };
    }

    const headerFields = context.currentTable.definition.headerFields;
    if (!headerFields || headerFields.length === 0) {
      return { success: false, error: 'No header fields in table' };
    }

    // 檢查索引是否有效
    if (headerCellIndex < 0 || headerCellIndex >= headerFields.length) {
      return { success: false, error: 'Invalid header cell index' };
    }

    const newPosition: CellCoordinate = {
      tableId: context.focusedCell.tableId,
      tableType: context.focusedCell.tableType,
      section: 'header',
      rowIndex: 0,
      colIndex: headerCellIndex
    };

    return { success: true, data: { newPosition } };
  }
}

// ============================================
// Selection Handler（保持不變）
// ============================================

export class SelectionHandler {
  extendUp(context: ActionContext): ActionResult {
    return { success: true };
  }
  
  extendDown(context: ActionContext): ActionResult {
    return { success: true };
  }
  
  selectAll(context: ActionContext): ActionResult {
    if (!context.focusedCell || !context.currentTable) {
      return { success: false, error: 'No focused cell or table' };
    }
    
    const maxRow = context.currentTable.bodyData.length - 1;
    const maxCol = context.currentTable.definition.bodyFields.length - 1;
    
    return {
      success: true,
      data: {
        selectionRange: {
          start: {
            ...context.focusedCell,
            rowIndex: 0,
            colIndex: 0
          },
          end: {
            ...context.focusedCell,
            rowIndex: maxRow,
            colIndex: maxCol
          }
        }
      }
    };
  }
}

// ============================================
// Table Operation Handler（保持不變）
// ============================================

export class TableOperationHandler {
  addRow(context: ActionContext): ActionResult {
    if (!context.focusedCell) {
      return { success: false, error: 'No focused cell' };
    }
    
    return {
      success: true,
      data: {
        operation: 'addRow',
        tableId: context.focusedCell.tableId
      }
    };
  }
  
  deleteRow(context: ActionContext): ActionResult {
    if (!context.focusedCell) {
      return { success: false, error: 'No focused cell' };
    }
    
    return {
      success: true,
      data: {
        operation: 'deleteRow',
        tableId: context.focusedCell.tableId,
        rowIndex: context.focusedCell.rowIndex
      }
    };
  }
  
  addTable(context: ActionContext): ActionResult {
    return {
      success: true,
      data: {
        operation: 'addTable'
      }
    };
  }
}